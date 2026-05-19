const express = require("express");
const multer = require("multer");
const mammoth = require("mammoth"); // Extracts text from .docx
const path = require("path");
const fs = require("fs");

const router = express.Router();

// --- MULTER STORAGE SETUP ---
// Tells the server exactly where to save the files and what to name them
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let dest = "uploads/";
        if (file.fieldname === "photograph") dest += "photographs/";
        else dest += "manuscripts/";

        // Create folder if it doesn't exist
        fs.mkdirSync(dest, { recursive: true });
        cb(null, dest);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, '-'));
    }
});

const upload = multer({ storage: storage });

// Temporary Database (Until we connect MongoDB)
let database = [];

// --- UPLOAD ROUTE ---
// Expects specific files from the frontend
router.post("/submit", upload.fields([
    { name: 'manuscript', maxCount: 1 },
    { name: 'photograph', maxCount: 1 },
    { name: 'authorInfo', maxCount: 1 },
    { name: 'declaration', maxCount: 1 }
]), async (req, res) => {
    try {
        const { fullName, email, institution, title, abstract, keywords } = req.body;
        const files = req.files;

        const trackingId = "MLS-" + Math.floor(100000 + Math.random() * 900000);
        let extractedContent = "<p>No manuscript uploaded or unsupported format.</p>";

        // If a .docx manuscript was uploaded, extract its text instantly!
        if (files.manuscript && files.manuscript[0].mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
            const result = await mammoth.convertToHtml({ path: files.manuscript[0].path });
            extractedContent = result.value;
        }

        const newSubmission = {
            id: trackingId,
            fullName,
            email,
            institution,
            title,
            abstract,
            keywords,
            status: "Screening",
            submittedAt: new Date().toISOString(),
            content: extractedContent, // The actual text from the .docx!
            photographUrl: files.photograph ? `/uploads/photographs/${files.photograph[0].filename}` : null
        };

        database.push(newSubmission);

        res.json({ success: true, trackingId, message: "Submission successful!" });
    } catch (error) {
        console.error("Submission Error:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
});

// --- GET ALL ROUTE (For Admin Panel) ---
router.get("/submissions", (req, res) => {
    res.json(database);
});

module.exports = router;