import React, { useState, useEffect } from "react";
import { Mail, Save, Server, ShieldCheck, Send, ChevronDown, Loader } from "lucide-react";
import "../../styles/admin/AdminMailingSystem.css";

const API_BASE_URL = "http://localhost:5001/api";

export default function AdminMailingSystem() {
    const [selectedTemplate, setSelectedTemplate] = useState("submission_success");
    const [emailSubject, setEmailSubject] = useState("");
    const [emailBody, setEmailBody] = useState("");

    // Loading states to prevent blank textboxes
    const [isFetching, setIsFetching] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isTesting, setIsTesting] = useState(false);

    // Simulated SMTP Settings State (Updated for JSM)
    const [smtpSettings] = useState({
        host: "smtp.gmail.com",
        port: "465",
        user: "admin@jsmjournal.com",
        password: "••••••••••••••••"
    });

    // ⚡ CRITICAL FIX: Robust fetching logic
    useEffect(() => {
        setIsFetching(true);
        fetch(`${API_BASE_URL}/settings/email-template/${selectedTemplate}`)
            .then(res => {
                if (!res.ok) throw new Error("Failed to fetch");
                return res.json();
            })
            .then(data => {
                if (data) {
                    setEmailSubject(data.subject || "");
                    setEmailBody(data.body || "");
                }
            })
            .catch(err => {
                console.error("Error fetching template:", err);
                setEmailSubject("Error loading subject");
                setEmailBody("Error loading body. Please check your backend connection.");
            })
            .finally(() => {
                setIsFetching(false);
            });
    }, [selectedTemplate]);

    const handleSaveEmail = async () => {
        setIsSaving(true);
        try {
            await fetch(`${API_BASE_URL}/settings/email-template/${selectedTemplate}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ subject: emailSubject, body: emailBody })
            });
            alert("✅ Automated Email Template Saved Successfully!");
        } catch (err) {
            alert("❌ Failed to save template.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleTestEmail = async () => {
        setIsTesting(true);
        const testEmail = window.prompt("Enter an email address to send the test to:", "your-email@gmail.com");

        if (!testEmail) {
            setIsTesting(false);
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/settings/test-email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    to: testEmail,
                    subject: `[TEST] ${emailSubject}`,
                    body: emailBody
                })
            });

            if (res.ok) {
                alert(`✅ Test email successfully dispatched to ${testEmail}! Check your inbox.`);
            } else {
                alert("❌ SMTP Configuration Error. Check backend logs.");
            }
        } catch (err) {
            alert("❌ Network error while trying to send test email.");
        } finally {
            setIsTesting(false);
        }
    };

    const getDynamicTags = () => {
        let tags = ["{{name}}", "{{title}}", "{{trackingId}}"];
        if (selectedTemplate === "status_update") tags.push("{{newStatus}}");
        if (selectedTemplate === "revisions_required") tags.push("{{feedback}}");
        return tags;
    };

    return (
        <div className="admin-mailing-wrapper">
            <header className="dash-header">
                <div>
                    <h1>Mailing & Automations</h1>
                    <p>Configure automated email templates and SMTP dispatch settings.</p>
                </div>
            </header>

            <div className="mailing-card">
                <div className="mailing-card-header">
                    <Server size={24} className="brand-icon" />
                    <h3>SMTP Server Configuration</h3>
                </div>

                <div className="smtp-grid">
                    <div className="smtp-field">
                        <label>SMTP Host</label>
                        <input type="text" className="mailing-input" value={smtpSettings.host} readOnly />
                    </div>
                    <div className="smtp-field">
                        <label>SMTP Port</label>
                        <input type="text" className="mailing-input" value={smtpSettings.port} readOnly />
                    </div>
                    <div className="smtp-field">
                        <label>Email Address (User)</label>
                        <input type="text" className="mailing-input" value={smtpSettings.user} readOnly />
                    </div>
                    <div className="smtp-field">
                        <label>App Password</label>
                        <input type="password" className="mailing-input" value={smtpSettings.password} readOnly />
                    </div>
                </div>

                <div className="secure-badge">
                    <ShieldCheck size={16} /> Server configuration is locked and verified securely via backend environment variables.
                </div>
            </div>

            <div className="mailing-card">
                <div className="mailing-card-header">
                    <Mail size={24} className="brand-icon" />
                    <h3>Automated Email Templates</h3>
                </div>
                <p className="mailing-subtitle">
                    Select a trigger event from the dropdown below to edit the exact email content that will be sent to authors.
                </p>

                <div className="template-editor">

                    <label className="editor-label">1. Select Trigger Event</label>
                    <div style={{ position: 'relative', marginBottom: '30px' }}>
                        <select
                            className="mailing-input"
                            style={{ fontWeight: '700', color: 'var(--admin-accent)', cursor: 'pointer', appearance: 'none' }}
                            value={selectedTemplate}
                            onChange={(e) => setSelectedTemplate(e.target.value)}
                        >
                            <option value="submission_success">New Manuscript Submitted</option>
                            <option value="status_update">Generic Status Update</option>
                            <option value="revisions_required">Revisions Required (with Feedback)</option>
                            <option value="awaiting_payment">Awaiting Payment (Acceptance)</option>
                            <option value="published">Manuscript Published</option>
                            <option value="rejected">Manuscript Rejected / Formatting Issue</option>
                        </select>
                        <ChevronDown size={20} style={{ position: 'absolute', right: '15px', top: '15px', color: 'var(--admin-text-sub)', pointerEvents: 'none' }} />
                    </div>

                    <label className="editor-label">2. Email Subject Line</label>
                    <input
                        type="text"
                        className="mailing-input"
                        value={isFetching ? "Loading..." : emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        style={{ marginBottom: '25px' }}
                        disabled={isFetching}
                    />

                    <label className="editor-label">3. Email Body</label>
                    <p className="hint-text">
                        Dynamic Tags available for this template:
                        {getDynamicTags().map(tag => <code key={tag}>{tag}</code>)}
                    </p>

                    <textarea
                        className="mailing-textarea"
                        value={isFetching ? "Loading template data..." : emailBody}
                        onChange={(e) => setEmailBody(e.target.value)}
                        disabled={isFetching}
                    />

                    <div className="mailing-actions">
                        <button className="mailing-test-btn" onClick={handleTestEmail} disabled={isTesting || isFetching}>
                            <Send size={16} /> {isTesting ? "Sending..." : "Send Test Email"}
                        </button>
                        <button className="mailing-save-btn admin-primary-btn" onClick={handleSaveEmail} disabled={isSaving || isFetching}>
                            {isFetching ? <Loader size={16} className="spin-icon" /> : <Save size={16} />}
                            {isSaving ? "Saving..." : "Update Template"}
                        </button>
                    </div>
                </div>
            </div>
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } } .spin-icon { animation: spin 1s linear infinite; }`}</style>
        </div>
    );
}