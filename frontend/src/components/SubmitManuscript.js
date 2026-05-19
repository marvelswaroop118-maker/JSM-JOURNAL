import React, { useState, useEffect } from "react";
import {
    User,
    Mail,
    Building,
    FileText,
    UploadCloud,
    Download,
    Send,
    CheckCircle,
    Copy,
    PlusCircle,
    Trash2
} from "lucide-react";
import "../styles/SubmitManuscript.css";

// --- CRITICAL CONNECTION POINT ---
const API_BASE_URL = "http://localhost:5001/api";

export default function SubmitManuscript() {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        institution: "",
        title: "",
        abstract: "",
        keywords: "",
        manuscript: null,
        authorInfo: null,
        declaration: null,
        photograph: null,
    });

    const [coAuthors, setCoAuthors] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successTrackingId, setSuccessTrackingId] = useState(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e, field) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prev) => ({ ...prev, [field]: file }));
        }
    };

    const addCoAuthor = () => {
        setCoAuthors([...coAuthors, { fullName: "", email: "", institution: "" }]);
    };

    const handleCoAuthorChange = (index, field, value) => {
        const updatedAuthors = [...coAuthors];
        updatedAuthors[index][field] = value;
        setCoAuthors(updatedAuthors);
    };

    const removeCoAuthor = (index) => {
        setCoAuthors(coAuthors.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const submitData = new FormData();
        submitData.append("fullName", formData.fullName);
        submitData.append("email", formData.email);
        submitData.append("institution", formData.institution);
        submitData.append("title", formData.title);
        submitData.append("abstract", formData.abstract);
        submitData.append("keywords", formData.keywords);
        submitData.append("coAuthors", JSON.stringify(coAuthors));

        if (formData.manuscript) submitData.append("manuscript", formData.manuscript);
        if (formData.authorInfo) submitData.append("authorInfo", formData.authorInfo);
        if (formData.declaration) submitData.append("declaration", formData.declaration);
        if (formData.photograph) submitData.append("photograph", formData.photograph);

        try {
            const response = await fetch(`${API_BASE_URL}/submit`, {
                method: "POST",
                body: submitData,
            });

            if (!response.ok) {
                const text = await response.text();
                throw new Error(`Server returned ${response.status}: ${text}`);
            }

            const result = await response.json();

            if (result.success) {
                setSuccessTrackingId(result.trackingId);
                window.scrollTo(0, 0);
            } else {
                alert("Server Error: " + (result.error || "Unknown error occurred"));
            }
        } catch (err) {
            console.error("Connection Error:", err);
            alert(`❌ Cannot connect to server at ${API_BASE_URL}. Ensure your backend terminal is running node server.js on Port 5001.\n\nDetails: ${err.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (successTrackingId) {
        return (
            <div className="submit-wrapper jsm-dynamic-theme" style={{ display: 'flex', alignItems: 'center', minHeight: '100vh' }}>
                <div className="form-card glass-panel" style={{ maxWidth: '650px', margin: '0 auto', textAlign: 'center', padding: '60px 40px' }}>
                    <CheckCircle size={72} color="var(--accent-red)" style={{ margin: '0 auto 25px' }} />
                    <h2 style={{ fontFamily: 'Playfair Display', fontSize: '2.8rem', marginBottom: '15px', color: 'var(--text-main)' }}>Submission Successful!</h2>
                    <p style={{ fontSize: '1.15rem', color: 'var(--text-sub)', marginBottom: '40px', lineHeight: '1.6' }}>
                        Thank you for submitting your work to the <strong>JSM Journal of Law and Applied Sciences</strong>.
                    </p>

                    <div style={{ background: 'rgba(211, 47, 47, 0.05)', padding: '30px', borderRadius: '12px', border: '1px dashed var(--accent-red)' }}>
                        <p style={{ margin: '0 0 10px 0', fontSize: '0.95rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-sub)' }}>Your Tracking ID</p>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
                            <h3 style={{ margin: 0, fontSize: '3rem', fontFamily: 'Inter, monospace', fontWeight: '900', color: 'var(--accent-red)', letterSpacing: '2px' }}>
                                {successTrackingId}
                            </h3>
                            <button
                                onClick={() => { navigator.clipboard.writeText(successTrackingId); alert("Tracking ID Copied!"); }}
                                style={{ background: 'var(--bg-main)', border: '1px solid var(--glass-border)', borderRadius: '8px', cursor: 'pointer', padding: '10px', color: 'var(--text-main)', transition: '0.2s' }}
                                title="Copy Tracking ID"
                            >
                                <Copy size={24} />
                            </button>
                        </div>
                    </div>
                    <p style={{ marginTop: '35px', fontSize: '1.05rem', color: 'var(--text-sub)' }}>
                        You can use this ID on the <strong>Track Status</strong> page for live updates on your manuscript's progress.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="submit-wrapper jsm-dynamic-theme">
            <header className="submit-header">
                <h1>Submit Manuscript</h1>
                <p className="submit-subtitle">Join our interdisciplinary community of legal scholars and technologists.</p>
            </header>

            <div className="submit-container">
                <form onSubmit={handleSubmit} className="submission-form">

                    {/* AUTHOR CARD */}
                    <div className="form-card glass-panel">
                        <div className="card-header">
                            <div className="header-title">
                                <User size={24} className="header-icon" />
                                <h3>Corresponding Author</h3>
                            </div>
                            <button type="button" onClick={addCoAuthor} className="outline-btn">
                                <PlusCircle size={16} /> Add Co-Author
                            </button>
                        </div>

                        <div className="form-grid">
                            <div className="input-group">
                                <label>Full Name</label>
                                <div className="input-wrapper">
                                    <User size={18} className="input-icon" />
                                    <input name="fullName" value={formData.fullName} required placeholder="Dr. Jane Doe" onChange={handleInputChange} />
                                </div>
                            </div>
                            <div className="input-group">
                                <label>Email Address</label>
                                <div className="input-wrapper">
                                    <Mail size={18} className="input-icon" />
                                    <input type="email" name="email" value={formData.email} required placeholder="author@institution.edu" onChange={handleInputChange} />
                                </div>
                            </div>
                            <div className="input-group full-width">
                                <label>Institution / Organization</label>
                                <div className="input-wrapper">
                                    <Building size={18} className="input-icon" />
                                    <input name="institution" value={formData.institution} required placeholder="University or Firm Name" onChange={handleInputChange} />
                                </div>
                            </div>
                        </div>

                        {coAuthors.map((author, index) => (
                            <div key={index} className="co-author-box">
                                <div className="co-author-header">
                                    <h4>Co-Author {index + 1}</h4>
                                    <button type="button" onClick={() => removeCoAuthor(index)} className="remove-author-btn">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                <div className="form-grid">
                                    <div className="input-group">
                                        <input className="clean-input" value={author.fullName} required placeholder="Full Name" onChange={(e) => handleCoAuthorChange(index, "fullName", e.target.value)} />
                                    </div>
                                    <div className="input-group">
                                        <input className="clean-input" type="email" value={author.email} required placeholder="Email Address" onChange={(e) => handleCoAuthorChange(index, "email", e.target.value)} />
                                    </div>
                                    <div className="input-group full-width">
                                        <input className="clean-input" value={author.institution} required placeholder="Institution" onChange={(e) => handleCoAuthorChange(index, "institution", e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* MANUSCRIPT CARD */}
                    <div className="form-card glass-panel">
                        <div className="card-header">
                            <div className="header-title">
                                <FileText size={24} className="header-icon" />
                                <h3>Manuscript Details</h3>
                            </div>
                        </div>
                        <div className="form-grid">
                            <div className="input-group full-width">
                                <label>Manuscript Title</label>
                                <input name="title" value={formData.title} required placeholder="Enter the full title of your paper..." onChange={handleInputChange} className="clean-input" />
                            </div>
                            <div className="input-group full-width">
                                <label>Abstract</label>
                                <textarea name="abstract" value={formData.abstract} required placeholder="Enter your abstract (max 250 words)..." onChange={handleInputChange} className="clean-textarea" />
                            </div>
                            <div className="input-group full-width">
                                <label>Keywords</label>
                                <input name="keywords" value={formData.keywords} required placeholder="e.g., Cyber Law, Ethics, Artificial Intelligence..." onChange={handleInputChange} className="clean-input" />
                            </div>
                        </div>
                    </div>

                    {/* UPLOADS CARD */}
                    <div className="form-card glass-panel">
                        <div className="card-header">
                            <div className="header-title">
                                <UploadCloud size={24} className="header-icon" />
                                <h3>Document Uploads</h3>
                            </div>
                        </div>
                        <div className="upload-grid">
                            <div className="upload-box">
                                <label>Anonymized Manuscript</label>
                                <span className="upload-hint">.docx format only</span>
                                <input type="file" accept=".docx" required onChange={(e) => handleFileChange(e, "manuscript")} />
                            </div>
                            <div className="upload-box">
                                <label>Cover Letter / Author Info</label>
                                <span className="upload-hint">Contains author details (.docx, .pdf)</span>
                                <input type="file" accept=".docx,.pdf" required onChange={(e) => handleFileChange(e, "authorInfo")} />
                            </div>
                            <div className="upload-box">
                                <div className="declaration-header">
                                    <label>Signed Declaration</label>
                                    <button type="button" className="download-link"><Download size={14} /> Template</button>
                                </div>
                                <span className="upload-hint">Originality & copyright (.pdf)</span>
                                <input type="file" accept=".docx,.pdf" required onChange={(e) => handleFileChange(e, "declaration")} />
                            </div>
                            <div className="upload-box">
                                <label>Primary Author Photo</label>
                                <span className="upload-hint">For publication profile (.jpg, .png)</span>
                                <input type="file" accept=".jpg,.png" required onChange={(e) => handleFileChange(e, "photograph")} />
                            </div>
                        </div>
                    </div>

                    <div className="submit-actions">
                        <button type="submit" className="submit-btn-large primary-btn" disabled={isSubmitting}>
                            {isSubmitting ? "Uploading Manuscript..." : "Submit Manuscript"} <Send size={20} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}