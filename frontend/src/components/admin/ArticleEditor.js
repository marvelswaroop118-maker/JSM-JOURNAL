import React, { useState, useMemo, useRef, useEffect } from "react";
import ReactQuill, { Quill } from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { Save, ArrowLeft, User, AlignLeft, Send, Paperclip, Trash2, AlertTriangle } from "lucide-react";
import "../../styles/admin/ArticleEditor.css";

// --- STRICT ACADEMIC QUILL SETUP ---
const setupQuill = () => {
    try {
        if (!Quill.imports["attributors/style/size"]) {
            const Size = Quill.import("attributors/style/size");
            Size.whitelist = ["12.5pt", "13pt", "14pt"];
            Quill.register(Size, true);
        }

        const indentLevels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
        const IndentClass = Quill.import('attributors/class/indent');
        IndentClass.whitelist = indentLevels;
        Quill.register(IndentClass, true);

        const IndentFormat = Quill.import('formats/indent');
        if (IndentFormat) {
            IndentFormat.whitelist = indentLevels;
            Quill.register(IndentFormat, true);
        }

    } catch (e) {
        console.warn("Quill setup skipped.", e);
    }
};
setupQuill();

export default function ArticleEditor({ submission, onBack }) {
    // --- STATE MANAGEMENT ---
    const [abstract, setAbstract] = useState(submission?.abstract || "");
    const [content, setContent] = useState(submission?.content || "");
    const [status, setStatus] = useState(submission?.status || "Screening");

    // Metadata & Placement State
    const [publishCategory, setPublishCategory] = useState(submission?.publishCategory || "Current");
    const [volume, setVolume] = useState(submission?.volume || "01");
    const [issue, setIssue] = useState(submission?.issue || "01");
    const [issn, setIssn] = useState("XXXX-XXXX");

    const [feedback, setFeedback] = useState("");
    const [reviewedFile, setReviewedFile] = useState(null);

    const quillRef = useRef(null);
    const [rulerValue, setRulerValue] = useState(0);
    const [activeSelection, setActiveSelection] = useState(null);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    // CRITICAL FIX: Safe Fallback ID for old test files
    const targetId = submission?.id || submission?._id;

    // --- AUTO-FETCH INTELLIGENT NUMBERING ---
    useEffect(() => {
        if (!submission?.volume || submission.volume === "01") {
            fetch("http://localhost:5001/api/settings/journal")
                .then(res => res.json())
                .then(data => {
                    if (data) {
                        setVolume(data.currentVolume || "01");
                        setIssue(data.currentIssue || "01");
                    }
                })
                .catch(err => console.error("Failed to fetch journal settings", err));
        }
    }, [submission]);

    const mainModules = useMemo(() => ({
        toolbar: [
            [{ 'size': ["12.5pt", "13pt", "14pt"] }],
            ['bold', 'italic', 'underline'],
            [{ 'script': 'sub' }, { 'script': 'super' }],
            [{ 'align': [] }],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            [{ 'indent': '-1' }, { 'indent': '+1' }],
            ['link', 'blockquote', 'clean']
        ],
    }), []);

    const abstractModules = useMemo(() => ({
        toolbar: [
            ['bold', 'italic', 'underline'],
            [{ 'script': 'sub' }, { 'script': 'super' }],
            [{ 'align': [] }],
            ['clean']
        ],
    }), []);

    // --- API SAVE WITH OPTIONAL STATUS EMAIL ---
    const handleSave = async () => {

        let finalCategory = publishCategory;
        if (status === "Published" && (!publishCategory || publishCategory === "")) {
            finalCategory = "Current";
        }

        setIsProcessing(true);
        try {
            const response = await fetch(`http://localhost:5001/api/submissions/${targetId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ abstract, content, status, volume, issue, publishCategory: finalCategory }),
            });

            if (response.ok) {
                setPublishCategory(finalCategory);

                if (status !== submission?.status) {
                    const sendMail = window.confirm(
                        `✅ Manuscript Saved!\n\nThe status was changed to "${status}".\nWould you like to send an automated status update email to the author (${submission?.email || 'No email on file'})?`
                    );

                    if (sendMail && submission?.email) {
                        const mailRes = await fetch(`http://localhost:5001/api/settings/status-email`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                to: submission.email,
                                name: submission?.fullName,
                                title: submission?.title,
                                trackingId: targetId,
                                newStatus: status
                            })
                        });

                        if (mailRes.ok) {
                            alert(`📧 Status update email dispatched to ${submission.email}.`);
                        } else {
                            alert("❌ Manuscript saved, but failed to dispatch the email (SMTP Error).");
                        }
                    }
                } else {
                    alert("✅ Manuscript Saved and Synced Successfully!");
                }
            } else {
                const errText = await response.text();
                alert(`❌ Backend Error: ${errText}`);
            }
        } catch (error) {
            console.error("Save failed:", error);
            alert("❌ Network Error: Could not reach the backend.");
        } finally {
            setIsProcessing(false);
        }
    };

    // --- SAFE DELETE / REJECT HANDLER ---
    const executeDelete = async () => {
        setIsProcessing(true);
        try {
            const response = await fetch(`http://localhost:5001/api/submissions/${targetId}`, {
                method: "DELETE",
            });

            if (response.ok) {
                alert("✅ Processing Complete! Page will now refresh.");
                window.location.reload();
            } else {
                alert("❌ Failed to process the rejection. (Not found)");
                setIsProcessing(false);
                setShowDeleteModal(false);
            }
        } catch (error) {
            console.error("Delete failed:", error);
            alert("❌ Network Error: Could not reach the backend.");
            setIsProcessing(false);
            setShowDeleteModal(false);
        }
    };

    // --- REVISION SYSTEM ---
    const handleSendRevision = async () => {
        if (!feedback && !reviewedFile) return alert("Please write a message or attach a reviewed file first.");

        setIsProcessing(true);
        const formData = new FormData();
        formData.append("feedback", feedback);
        if (reviewedFile) formData.append("reviewedFile", reviewedFile);

        try {
            const res = await fetch(`http://localhost:5001/api/submissions/${targetId}/review`, {
                method: "POST",
                body: formData
            });

            if (res.ok) {
                alert(`✅ Update sent to ${submission?.email}! Status changed to 'Revisions Required'.`);
                setStatus("Revisions Required");
            } else {
                alert("❌ Failed to send update.");
            }
        } catch (err) {
            alert("❌ Network error while sending update.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleRulerDrag = (e) => {
        const indentLevel = parseInt(e.target.value, 10);
        setRulerValue(indentLevel);

        if (quillRef.current) {
            const editor = quillRef.current.getEditor();
            const range = editor.getSelection() || activeSelection;

            if (range) {
                if (indentLevel === 0) {
                    editor.formatLine(range.index, range.length, 'indent', false);
                } else {
                    editor.formatLine(range.index, range.length, 'indent', indentLevel);
                }
                setTimeout(() => editor.setSelection(range.index, range.length), 0);
            }
        }
    };

    return (
        <div className="editor-wrapper jsm-dynamic-theme">

            {/* --- CUSTOM DELETE / REJECT MODAL --- */}
            {showDeleteModal && (
                <div className="custom-delete-overlay">
                    <div className="custom-delete-box">
                        <AlertTriangle size={56} color="var(--accent-red)" style={{ marginBottom: '20px' }} />
                        <h2>Reject & Request Resubmission?</h2>
                        <p>This will change the manuscript's status to <strong>"Rejected"</strong> so the author sees it in their Tracking Portal. It will also automatically email them stating the file was <strong>not submitted according to the guidelines</strong> and ask them to resubmit.</p>
                        <div className="delete-actions">
                            <button onClick={() => setShowDeleteModal(false)} disabled={isProcessing} className="btn-cancel-del">Cancel</button>
                            <button onClick={executeDelete} disabled={isProcessing} className="btn-confirm-del">
                                {isProcessing ? "Processing..." : "Yes, Reject & Notify Author"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="editor-top-bar">
                <div className="top-bar-left">
                    <button onClick={onBack} className="back-btn-minimal" title="Back to Dashboard">
                        <ArrowLeft size={20} />
                    </button>
                    <div className="breadcrumb">
                        <span>Dashboard</span> / <span className="active">Manuscript Editor</span>
                    </div>
                </div>

                <div className="editor-controls">
                    <div className="status-badge-wrapper">
                        <label>Workflow Status</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className={`status-pill-select ${status.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                            <option value="Screening">Screening</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Revisions Required">Revisions Required</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Awaiting Payment">Awaiting Payment</option>
                            <option value="Published">Published</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>

                    <div className="action-buttons-group">
                        <button onClick={() => setShowDeleteModal(true)} className="delete-paper-btn" title="Reject & Request Resubmission">
                            <Trash2 size={18} /> Reject
                        </button>
                        <button onClick={handleSave} disabled={isProcessing} className="premium-save-btn">
                            <Save size={18} /> {isProcessing ? "Processing..." : "Save & Sync"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="paper-workspace">
                <div className="paper-watermark"></div>

                <div className="header-split-layout">
                    <div className="author-panel-40">
                        <div className="author-portrait-frame">
                            {submission?.photographFile ? (
                                <img src={`http://localhost:5001/${submission.photographFile}`} alt="Author" />
                            ) : (
                                <div className="photo-empty"><User size={50} color="var(--accent-red)" /></div>
                            )}
                        </div>
                        <h2 className="author-name-styled">{submission?.fullName || "Author Name"}</h2>
                        <p className="author-affiliation">{submission?.institution || "Independent Researcher"}</p>
                        <p className="author-email-styled">{submission?.email}</p>
                    </div>

                    <div className="title-panel-60">
                        <div className="tracking-id">REF: {targetId}</div>
                        <h1 className="paper-title-display">{submission?.title || "Manuscript Title"}</h1>
                    </div>
                </div>

                <div className="journal-branding-editable">
                    <span className="journal-name">JSM Journal of Law and Applied Sciences</span>

                    <div className="journal-meta-inputs">
                        <select
                            value={publishCategory}
                            onChange={(e) => setPublishCategory(e.target.value)}
                            className="category-select"
                        >
                            <option value="Current">Current Issue</option>
                            <option value="Archive">Archive</option>
                        </select>
                        <span className="divider-pipe">|</span>
                        Volume <input type="text" value={volume} onChange={(e) => setVolume(e.target.value)} /> |
                        Issue <input type="text" value={issue} onChange={(e) => setIssue(e.target.value)} /> |
                        ISSN: <input type="text" value={issn} onChange={(e) => setIssn(e.target.value)} />
                    </div>
                </div>

                <div className="edit-block abstract-block">
                    <label className="section-label"><AlignLeft size={16} /> Abstract</label>
                    <div className="quill-premium-wrapper abstract-quill">
                        <ReactQuill
                            theme="snow"
                            value={abstract}
                            onChange={setAbstract}
                            modules={abstractModules}
                            placeholder="Write or paste abstract here..."
                        />
                    </div>
                </div>

                <div className="edit-block body-block">
                    <label className="section-label">Manuscript Body</label>

                    <div className="quill-premium-wrapper body-quill-container">
                        <div className="interactive-ruler-container">
                            <input
                                type="range"
                                min="0"
                                max="16"
                                step="1"
                                value={rulerValue}
                                onChange={handleRulerDrag}
                                className="draggable-ruler-slider"
                                title="Drag to indent selected text paragraph"
                            />
                        </div>

                        <ReactQuill
                            ref={quillRef}
                            theme="snow"
                            value={content}
                            onChange={setContent}
                            onChangeSelection={(selection) => {
                                if (selection) {
                                    setActiveSelection(selection);
                                    if (quillRef.current) {
                                        const editor = quillRef.current.getEditor();
                                        const format = editor.getFormat(selection);
                                        setRulerValue(parseInt(format.indent, 10) || 0);
                                    }
                                }
                            }}
                            modules={mainModules}
                        />
                    </div>
                </div>
            </div>

            <div className="revision-workspace">
                <div className="revision-header">
                    <h3><Send size={20} /> Editorial Feedback & Revisions</h3>
                    <p>Send review comments or a marked-up document back to the author.</p>
                </div>

                <div className="revision-body">
                    <label>Message to Author:</label>
                    <textarea
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Please revise section 3 regarding..."
                    />

                    <div className="file-upload-row">
                        <label className="attach-btn">
                            <Paperclip size={18} /> Attach Reviewed File (.docx)
                            <input
                                type="file"
                                accept=".docx,.pdf"
                                onChange={(e) => setReviewedFile(e.target.files[0])}
                                style={{ display: 'none' }}
                            />
                        </label>
                        <span className="file-name">{reviewedFile ? reviewedFile.name : "No file selected"}</span>
                    </div>

                    <button className="send-revision-btn" onClick={handleSendRevision} disabled={isProcessing}>
                        {isProcessing ? "Sending..." : "Send Update to Author"}
                    </button>
                </div>
            </div>
        </div>
    );
}