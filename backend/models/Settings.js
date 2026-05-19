const express = require('express');
const router = express.Router();
// Import it as sendEmail to match your mailer.js file!
const sendEmail = require('../utils/mailer');

// --- In-Memory Template Storage ---
let emailTemplate = {
    subject: "Submission Received: MLS Law Journal",
    body: "Dear {{name}},\n\nThank you for submitting your manuscript titled '{{title}}'.\n\nYour Tracking ID is: {{trackingId}}\n\nYou can track the live status of your paper on our portal.\n\nRegards,\nEditorial Board\nMLS Law Journal"
};

// 1. GET CURRENT EMAIL TEMPLATE
router.get('/email-template', (req, res) => {
    res.json(emailTemplate);
});

// 2. UPDATE EMAIL TEMPLATE
router.put('/email-template', (req, res) => {
    const { subject, body } = req.body;
    if (subject) emailTemplate.subject = subject;
    if (body) emailTemplate.body = body;
    res.json({ message: "Template updated successfully", template: emailTemplate });
});

// 3. SEND TEST EMAIL (From Admin Panel)
router.post('/test-email', async (req, res) => {
    const { to, subject, body } = req.body;

    try {
        const testBody = body
            .replace(/{{name}}/g, "Test Author")
            .replace(/{{title}}/g, "The Evolution of Digital Jurisprudence")
            .replace(/{{trackingId}}/g, "MLS-999999");

        // Use sendEmail here!
        await sendEmail(to, subject, testBody);
        res.status(200).json({ message: "Test email sent successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Failed to send test email.", error: error.message });
    }
});

// 4. SEND STATUS UPDATE EMAIL (From Article Editor)
router.post('/status-email', async (req, res) => {
    const { to, name, title, trackingId, newStatus } = req.body;

    try {
        const subject = `Update on your manuscript: ${trackingId}`;
        const body = `Dear ${name},\n\nThe editorial board has updated the status of your manuscript titled "${title}".\n\nNew Status: ${newStatus}\n\nYou can view further details on the MLS Law Journal tracking portal.\n\nRegards,\nEditorial Board`;

        // Use sendEmail here!
        await sendEmail(to, subject, body);
        res.status(200).json({ message: "Status update email sent!" });
    } catch (error) {
        res.status(500).json({ message: "Failed to send status email.", error: error.message });
    }
});

module.exports = router;