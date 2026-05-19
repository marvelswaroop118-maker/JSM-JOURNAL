const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const mammoth = require("mammoth");
const EmailTemplate = require("./models/EmailTemplate");
const sendEmail = require("./utils/mailer");

const Manuscript = require("./models/Manuscript");

const app = express();

// =======================
// BULLETPROOF CORS POLICY
// =======================
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    credentials: true
}));

// =======================
// AGGRESSIVE PAYLOAD LIMITS
// =======================
app.use(bodyParser.json({ limit: "200mb" }));
app.use(bodyParser.urlencoded({ limit: "200mb", extended: true, parameterLimit: 1000000 }));
app.use(express.json({ limit: "200mb" }));
app.use(express.urlencoded({ limit: "200mb", extended: true }));

// =======================
// Static File Serving
// =======================
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// =======================
// Directory Setup
// =======================
const uploadDirs = [
    "uploads",
    "uploads/manuscripts",
    "uploads/authorInfo",
    "uploads/declarations",
    "uploads/photographs",
    "uploads/reviewed",
];

uploadDirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// =======================
// MongoDB Connection
// =======================
const MONGO_URI = "mongodb://127.0.0.1:27017/manuscriptDB";

mongoose
    .connect(MONGO_URI)
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err) => console.error("❌ MongoDB error:", err));

// =======================
// Multer Configuration
// =======================
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.fieldname === "manuscript") cb(null, "uploads/manuscripts");
        else if (file.fieldname === "authorInfo") cb(null, "uploads/authorInfo");
        else if (file.fieldname === "declaration") cb(null, "uploads/declarations");
        else if (file.fieldname === "photograph") cb(null, "uploads/photographs");
        else if (file.fieldname === "reviewedFile") cb(null, "uploads/reviewed");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, '-'));
    },
});

const upload = multer({ storage });

// --- HELPER FUNCTION: Handle Old Test Files vs New Files ---
const getManuscriptQuery = (idParam) => {
    return mongoose.isValidObjectId(idParam)
        ? { $or: [{ id: idParam }, { _id: idParam }] }
        : { id: idParam };
};

// ==========================================
// DYNAMIC MAILING SYSTEM (TEMPLATE DICTIONARY)
// ==========================================
// JSM BRANDING UPDATE APPLIED BELOW
const defaultTemplates = {
    submission_success: {
        subject: "Submission Received: JSM Journal",
        body: "Dear {{name}},\n\nThank you for submitting your manuscript titled '{{title}}' to the JSM Journal of Law and Applied Sciences.\n\nYour Tracking ID is: {{trackingId}}\n\nYou can track the live status of your paper on our official portal.\n\nRegards,\nEditorial Board\nJSM Journal"
    },
    status_update: {
        subject: "Status Update: Manuscript {{trackingId}}",
        body: "Dear {{name}},\n\nThe editorial board has updated the status of your manuscript titled \"{{title}}\".\n\nNew Status: {{newStatus}}\n\nYou can view further details on the JSM Journal tracking portal.\n\nRegards,\nEditorial Board\nJSM Journal"
    },
    revisions_required: {
        subject: "Revision Required: Manuscript {{trackingId}}",
        body: "Dear {{name}},\n\nThe Editorial Board of JSM Journal has reviewed your manuscript \"{{title}}\" and requested revisions.\n\nEditorial Feedback:\n{{feedback}}\n\nPlease log in to the \"Track Status\" portal using your Tracking ID ({{trackingId}}) to download the reviewed file and upload your corrected manuscript.\n\nBest Regards,\nThe Editorial Board\nJSM Journal"
    },
    awaiting_payment: {
        subject: "Action Required: Payment for Manuscript {{trackingId}}",
        body: "Dear {{name}},\n\nYour manuscript \"{{title}}\" has been approved for publication in JSM Journal! To proceed, please complete the publication fee payment.\n\nPAYMENT DETAILS:\nBank Name: [Your Bank Name]\nAccount Name: JSM Journal of Law and Applied Sciences\nAccount No: [Your Account Number]\nIFSC Code: [Your IFSC Code]\n\nOnce paid, please reply to this email with your transaction receipt.\n\nRegards,\nEditorial Board"
    },
    published: {
        subject: "Congratulations! Manuscript {{trackingId}} is Published",
        body: "Dear {{name}},\n\nWe are thrilled to inform you that your manuscript \"{{title}}\" has been officially published in the JSM Journal of Law and Applied Sciences!\n\nThank you for contributing your research to our journal.\n\nRegards,\nEditorial Board\nJSM Journal"
    },
    rejected: {
        subject: "Resubmission Required: Formatting Guidelines - {{trackingId}}",
        body: "Dear {{name}},\n\nThank you for submitting your manuscript titled \"{{title}}\" to the JSM Journal.\n\nUnfortunately, we had to reject your current submission because the file was not formatted according to our official JSM submission guidelines.\n\nKindly review the author guidelines on our website, format your manuscript accordingly, and submit it again as a new paper.\n\nRegards,\nEditorial Board\nJSM Journal"
    }
};

// Helper: Fetch from DB or use default dictionary
const getEmailTemplate = async (type) => {
    let template = await EmailTemplate.findOne({ type });
    if (!template) {
        template = { subject: defaultTemplates[type].subject, body: defaultTemplates[type].body };
    }
    return template;
};

// Helper: Parse dynamic {{tags}}
const parseTemplate = (text, data) => {
    if (!text) return "";
    return text
        .replace(/{{name}}/g, data.name || "Author")
        .replace(/{{title}}/g, data.title || "Manuscript")
        .replace(/{{trackingId}}/g, data.trackingId || "N/A")
        .replace(/{{newStatus}}/g, data.newStatus || "N/A")
        .replace(/{{feedback}}/g, data.feedback || "Please check your portal for details.");
};

// =======================
// 1. SUBMIT MANUSCRIPT API
// =======================
app.post(
    "/api/submit",
    upload.fields([
        { name: "manuscript", maxCount: 1 },
        { name: "authorInfo", maxCount: 1 },
        { name: "declaration", maxCount: 1 },
        { name: "photograph", maxCount: 1 },
    ]),
    async (req, res) => {
        try {
            const { fullName, email, institution, title, abstract, keywords, coAuthors } = req.body;
            // UPDATED PREFIX TO JSM
            const trackingId = "JSM-" + Math.floor(100000 + Math.random() * 900000);

            let extractedContent = "<p>No manuscript uploaded or unsupported format.</p>";
            if (req.files.manuscript && req.files.manuscript[0].mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
                const result = await mammoth.convertToHtml({ path: req.files.manuscript[0].path });
                extractedContent = result.value;
            }

            const manuscript = new Manuscript({
                id: trackingId, fullName, email, institution, coAuthors, title, abstract, keywords,
                status: "Screening", content: extractedContent, submittedAt: new Date(),
                manuscriptFile: req.files.manuscript ? req.files.manuscript[0].path.replace(/\\/g, '/') : null,
                authorInfoFile: req.files.authorInfo ? req.files.authorInfo[0].path.replace(/\\/g, '/') : null,
                declarationFile: req.files.declaration ? req.files.declaration[0].path.replace(/\\/g, '/') : null,
                photographFile: req.files.photograph ? req.files.photograph[0].path.replace(/\\/g, '/') : null,
            });

            await manuscript.save();
            console.log("✅ Saved to DB:", manuscript.id);

            try {
                const template = await getEmailTemplate("submission_success");
                const mailData = { name: fullName, title, trackingId };
                await sendEmail(email, parseTemplate(template.subject, mailData), parseTemplate(template.body, mailData));
            } catch (mailErr) {
                console.error("Warning: Failed to process automated email", mailErr);
            }

            res.status(201).json({ success: true, message: "Manuscript submitted successfully", trackingId: manuscript.id });
        } catch (error) {
            console.error("❌ Submission error:", error.message);
            res.status(500).json({ success: false, error: error.message || "Submission failed" });
        }
    }
);

// =======================
// 2. GET ALL SUBMISSIONS 
// =======================
app.get("/api/submissions", async (req, res) => {
    try {
        const submissions = await Manuscript.find().sort({ submittedAt: -1 });
        res.json(submissions);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch submissions" });
    }
});

// =======================
// 3. GET SINGLE SUBMISSION 
// =======================
app.get("/api/submissions/:id", async (req, res) => {
    try {
        const submission = await Manuscript.findOne(getManuscriptQuery(req.params.id));
        if (!submission) return res.status(404).json({ error: "Not found" });
        res.json(submission);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch tracking data" });
    }
});

// =======================
// 4. UPDATE SUBMISSION (Admin Save)
// =======================
app.put("/api/submissions/:id", async (req, res) => {
    try {
        const updates = req.body;
        const existingManuscript = await Manuscript.findOne(getManuscriptQuery(req.params.id));
        if (!existingManuscript) return res.status(404).json({ error: "Not found" });

        const updated = await Manuscript.findOneAndUpdate(
            { _id: existingManuscript._id },
            { $set: updates },
            { new: true }
        );

        res.json({ success: true, data: updated });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update manuscript" });
    }
});

// =======================
// 5. REVISION SYSTEM API
// =======================
app.post("/api/submissions/:id/review", upload.single("reviewedFile"), async (req, res) => {
    try {
        const { feedback } = req.body;
        const reviewedFile = req.file ? req.file.path.replace(/\\/g, '/') : null;

        const existingManuscript = await Manuscript.findOne(getManuscriptQuery(req.params.id));
        if (!existingManuscript) return res.status(404).json({ error: "Not found" });

        const updates = { status: "Revisions Required" };
        if (feedback) updates.feedback = feedback;
        if (reviewedFile) updates.reviewedFile = reviewedFile;

        const updated = await Manuscript.findOneAndUpdate(
            { _id: existingManuscript._id },
            { $set: updates },
            { new: true }
        );

        try {
            if (updated.email) {
                const template = await getEmailTemplate("revisions_required");
                const mailData = { name: updated.fullName, title: updated.title, trackingId: updated.id || updated._id, feedback };
                await sendEmail(updated.email, parseTemplate(template.subject, mailData), parseTemplate(template.body, mailData));
            }
        } catch (mailErr) {
            console.error("❌ Failed to send revision email:", mailErr);
        }

        res.json({ success: true, data: updated });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to submit review" });
    }
});

// =======================
// 6. DELETE SUBMISSION API (Smart Delete)
// =======================
app.delete("/api/submissions/:id", async (req, res) => {
    try {
        const existingManuscript = await Manuscript.findOne(getManuscriptQuery(req.params.id));
        if (!existingManuscript) return res.status(404).json({ error: "Not found" });

        if (!existingManuscript.email || existingManuscript.email.trim() === "") {
            await Manuscript.findOneAndDelete({ _id: existingManuscript._id });
            console.log(`🗑️ Permanently deleted test manuscript: ${req.params.id}`);
            return res.json({ success: true, message: "Test manuscript permanently deleted." });
        }

        const updatedManuscript = await Manuscript.findOneAndUpdate(
            { _id: existingManuscript._id },
            { $set: { status: "Rejected (Resubmission Requested)" } },
            { new: true }
        );

        try {
            if (typeof sendEmail === 'function') {
                const template = await getEmailTemplate("rejected");
                const mailData = { name: updatedManuscript.fullName, title: updatedManuscript.title, trackingId: updatedManuscript.id || updatedManuscript._id };
                await sendEmail(updatedManuscript.email, parseTemplate(template.subject, mailData), parseTemplate(template.body, mailData));
            }
        } catch (mailErr) {
            console.log("Email skipped or not configured.");
        }

        res.json({ success: true, message: "Manuscript marked as rejected successfully." });
    } catch (err) {
        console.error("❌ Delete Error:", err);
        res.status(500).json({ error: "Failed to process rejection/deletion" });
    }
});

// ==========================================
// 7. INTELLIGENT ISSUE ROLLOVER SYSTEM
// ==========================================
const journalSettingsSchema = new mongoose.Schema({
    type: { type: String, default: "journal_settings" },
    currentVolume: { type: String, default: "01" },
    currentIssue: { type: String, default: "01" }
});
const Settings = mongoose.models.Settings || mongoose.model("Settings", journalSettingsSchema);

app.get("/api/settings/journal", async (req, res) => {
    try {
        let settings = await Settings.findOne({ type: "journal_settings" });
        if (!settings) settings = await Settings.create({});
        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch settings" });
    }
});

app.put("/api/settings/journal", async (req, res) => {
    try {
        const { currentVolume, currentIssue } = req.body;
        let settings = await Settings.findOne({ type: "journal_settings" });
        if (!settings) settings = await Settings.create({});

        settings.currentVolume = currentVolume;
        settings.currentIssue = currentIssue;
        await settings.save();

        res.json({ success: true, settings });
    } catch (err) {
        res.status(500).json({ error: "Failed to manually update settings" });
    }
});

app.post("/api/settings/rollover", async (req, res) => {
    try {
        const { newVolume, newIssue } = req.body;

        await Manuscript.updateMany(
            { status: "Published", publishCategory: "Current" },
            { $set: { publishCategory: "Archive" } }
        );

        let settings = await Settings.findOne({ type: "journal_settings" });
        if (!settings) settings = await Settings.create({});

        settings.currentVolume = newVolume;
        settings.currentIssue = newIssue;
        await settings.save();

        res.json({ success: true, message: "Previous issue archived. New issue started!", settings });
    } catch (err) {
        console.error("Rollover Error:", err);
        res.status(500).json({ error: "Failed to rollover issue" });
    }
});

// =======================
// PDF DOWNLOAD API
// =======================
app.get("/api/pdf/declaration", (req, res) => {
    const filePath = path.join(__dirname, "files", "Declaration.pdf");
    res.download(filePath, "Declaration.pdf", (err) => {
        if (err) {
            console.error("❌ Error sending PDF:", err);
            res.status(500).send("Unable to download declaration");
        }
    });
});

// =======================
// ADMIN SETTINGS: MAILING ENDPOINTS
// =======================

app.get("/api/settings/email-template/:type", async (req, res) => {
    try {
        const template = await getEmailTemplate(req.params.type);
        res.json(template);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch template" });
    }
});

app.put("/api/settings/email-template/:type", async (req, res) => {
    try {
        const updated = await EmailTemplate.findOneAndUpdate(
            { type: req.params.type },
            { subject: req.body.subject, body: req.body.body },
            { new: true, upsert: true }
        );
        res.json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ error: "Failed to save template" });
    }
});

app.post("/api/settings/test-email", async (req, res) => {
    const { to, subject, body } = req.body;
    try {
        const testData = { name: "Test Author", title: "Evolution of Law", trackingId: "JSM-999999", newStatus: "Under Review", feedback: "Please fix citations on page 4." };
        await sendEmail(to, parseTemplate(subject, testData), parseTemplate(body, testData));
        res.status(200).json({ message: "Test email sent successfully!" });
    } catch (error) {
        console.error("Test email failed:", error);
        res.status(500).json({ message: "Failed to send test email.", error: error.message });
    }
});

app.post("/api/settings/status-email", async (req, res) => {
    const { to, name, title, trackingId, newStatus } = req.body;

    try {
        let templateType = "status_update";
        if (newStatus === "Awaiting Payment") templateType = "awaiting_payment";
        if (newStatus === "Published") templateType = "published";

        const template = await getEmailTemplate(templateType);
        const mailData = { name, title, trackingId, newStatus };

        await sendEmail(to, parseTemplate(template.subject, mailData), parseTemplate(template.body, mailData));
        res.status(200).json({ message: "Status update email sent!" });
    } catch (error) {
        res.status(500).json({ message: "Failed to send status email.", error: error.message });
    }
});

// ==========================================
// ☢️ THE NUCLEAR OPTION: WIPE CORRUPTED FILES
// ==========================================
app.get("/api/wipe-corrupt", async (req, res) => {
    try {
        const result = await Manuscript.deleteMany({
            $or: [
                { email: { $exists: false } },
                { email: "" },
                { email: null },
                { id: { $exists: false } },
                { id: null }
            ]
        });

        res.send(`
      <div style="font-family: sans-serif; text-align: center; margin-top: 50px; background: #050505; color: #fff; height: 100vh; padding: 50px;">
        <h1 style="color: #D32F2F;">🧹 Database Cleaned Successfully!</h1>
        <p style="font-size: 1.2rem;">Wiped <strong>${result.deletedCount}</strong> corrupted/test files from the JSM Journal system.</p>
        <p>You can now close this tab and refresh your Admin Dashboard.</p>
      </div>
    `);
    } catch (err) {
        res.status(500).send("Error wiping database: " + err.message);
    }
});

// =======================
// FIXED PORT LISTENER
// =======================
app.listen(5001, () => {
    console.log("🚀 JSM Server running on http://127.0.0.1:5001");
});