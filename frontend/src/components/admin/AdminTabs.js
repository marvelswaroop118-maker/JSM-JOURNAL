import React, { useState, useEffect } from "react";
import {
    Edit3, Clock, FileText, User, RefreshCw,
    Search, Filter, BookOpen, Users, Settings, AlertCircle
} from "lucide-react";

const API_BASE_URL = "http://localhost:5001/api";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (num) => (parseInt(num, 10) < 10 ? `0${parseInt(num, 10)}` : `${parseInt(num, 10)}`);

// ==========================================
// 1. SUBMISSIONS HUB
// ==========================================
export const SubmissionsHub = ({ onEdit }) => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterCategory, setFilterCategory] = useState("All");

    const [journalSettings, setJournalSettings] = useState({ currentVolume: "01", currentIssue: "01" });
    const [showRolloverModal, setShowRolloverModal] = useState(false);
    const [nextIssueOption, setNextIssueOption] = useState("issue");
    const [manualVol, setManualVol] = useState("");
    const [manualIss, setManualIss] = useState("");
    const [isRollingOver, setIsRollingOver] = useState(false);
    const [fetchError, setFetchError] = useState(false);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [subRes, setRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/submissions`),
                    fetch(`${API_BASE_URL}/settings/journal`),
                ]);
                if (subRes.ok) setSubmissions(await subRes.json());
                if (setRes.ok) {
                    const s = await setRes.json();
                    setJournalSettings(s);
                    setManualVol(s.currentVolume);
                    setManualIss(s.currentIssue);
                }
            } catch {
                setFetchError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    const handleStatusChange = async (submissionId, newStatus) => {
        setUpdatingId(submissionId);
        try {
            const res = await fetch(`${API_BASE_URL}/submissions/${submissionId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.ok) {
                setSubmissions((prev) =>
                    prev.map((sub) => sub.id === submissionId ? { ...sub, status: newStatus } : sub)
                );
            }
        } catch {
            alert("Network error. Could not update status.");
        } finally {
            setUpdatingId(null);
        }
    };

    const handleRolloverSubmit = async () => {
        setIsRollingOver(true);
        const currentVolInt = parseInt(journalSettings.currentVolume, 10) || 1;
        const currentIssInt = parseInt(journalSettings.currentIssue, 10) || 1;
        const optionNextIssue = { vol: fmt(currentVolInt), iss: fmt(currentIssInt + 1) };
        const optionNextVolume = { vol: fmt(currentVolInt + 1), iss: "01" };

        if (nextIssueOption === "manual") {
            try {
                const res = await fetch(`${API_BASE_URL}/settings/journal`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ currentVolume: manualVol, currentIssue: manualIss }),
                });
                if (res.ok) {
                    setJournalSettings({ currentVolume: manualVol, currentIssue: manualIss });
                    setShowRolloverModal(false);
                } else {
                    alert("Backend failed to save new numbers.");
                }
            } catch {
                alert("Network error.");
            }
        } else {
            const target = nextIssueOption === "issue" ? optionNextIssue : optionNextVolume;
            try {
                const res = await fetch(`${API_BASE_URL}/settings/rollover`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ newVolume: target.vol, newIssue: target.iss }),
                });
                if (res.ok) {
                    window.location.reload();
                } else {
                    alert("Backend failed to complete rollover.");
                }
            } catch {
                alert("Network error.");
            }
        }
        setIsRollingOver(false);
    };

    const currentVolInt = parseInt(journalSettings.currentVolume, 10) || 1;
    const currentIssInt = parseInt(journalSettings.currentIssue, 10) || 1;
    const optionNextIssue = { vol: fmt(currentVolInt), iss: fmt(currentIssInt + 1) };
    const optionNextVolume = { vol: fmt(currentVolInt + 1), iss: "01" };

    const filteredSubmissions = submissions.filter((sub) => {
        const q = searchTerm.toLowerCase();
        const matchesSearch =
            sub.title?.toLowerCase().includes(q) ||
            sub.fullName?.toLowerCase().includes(q) ||
            sub.id?.toLowerCase().includes(q);
        const matchesCat =
            filterCategory === "All" ||
            sub.publishCategory === filterCategory;
        return matchesSearch && matchesCat;
    });

    if (loading) return (
        <div className="tab-loading-state">
            <div className="tab-spinner" />
            <p>Connecting to database…</p>
        </div>
    );

    if (fetchError) return (
        <div className="tab-error-state">
            <AlertCircle size={40} />
            <p>Could not reach the backend. Ensure the server is running on Port 5001.</p>
        </div>
    );

    return (
        <div className="admin-tab-content">

            {/* Issue placement banner */}
            <div className="issue-banner glass-card">
                <div>
                    <h3 className="issue-banner-title">Current Global Placement</h3>
                    <p className="issue-banner-sub">
                        Volume <strong>{journalSettings.currentVolume}</strong> &nbsp;·&nbsp;
                        Issue <strong>{journalSettings.currentIssue}</strong>
                    </p>
                </div>
                <button onClick={() => setShowRolloverModal(true)} className="admin-primary-btn">
                    <RefreshCw size={15} /> Archive & Start New Issue
                </button>
            </div>

            {/* Rollover modal */}
            {showRolloverModal && (
                <div className="custom-modal-overlay">
                    <div className="custom-modal-box">
                        <h2 className="modal-title">Issue Management</h2>

                        <div className="rollover-options">
                            {[
                                {
                                    id: "issue", label: "Auto: Next Issue in Same Volume",
                                    sub: `Archives current papers → Vol ${optionNextIssue.vol}, Issue ${optionNextIssue.iss}`
                                },
                                {
                                    id: "volume", label: "Auto: Start New Volume",
                                    sub: `Archives current papers → Vol ${optionNextVolume.vol}, Issue ${optionNextVolume.iss}`
                                },
                                {
                                    id: "manual", label: "Manual Override",
                                    sub: "Force placement numbers without archiving."
                                },
                            ].map((opt) => (
                                <label key={opt.id} className={`rollover-option ${nextIssueOption === opt.id ? "selected" : ""}`}>
                                    <input
                                        type="radio"
                                        checked={nextIssueOption === opt.id}
                                        onChange={() => setNextIssueOption(opt.id)}
                                    />
                                    <div>
                                        <strong>{opt.label}</strong>
                                        <span>{opt.sub}</span>
                                    </div>
                                </label>
                            ))}
                        </div>

                        {nextIssueOption === "manual" && (
                            <div className="manual-inputs">
                                <div className="form-group">
                                    <label>Volume</label>
                                    <input type="text" value={manualVol} onChange={(e) => setManualVol(e.target.value)} className="admin-input" />
                                </div>
                                <div className="form-group">
                                    <label>Issue</label>
                                    <input type="text" value={manualIss} onChange={(e) => setManualIss(e.target.value)} className="admin-input" />
                                </div>
                            </div>
                        )}

                        <div className="modal-actions">
                            <button onClick={() => setShowRolloverModal(false)} className="cancel-btn">Cancel</button>
                            <button onClick={handleRolloverSubmit} disabled={isRollingOver} className="admin-primary-btn confirm-btn">
                                {isRollingOver ? "Processing…" : "Confirm"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <header className="dash-header">
                <div>
                    <h1>Manuscript Submissions</h1>
                    <p>Live tracking and editorial review management.</p>
                </div>
                <div className="stats-box">
                    <div className="stat"><span>Total</span><strong>{submissions.length}</strong></div>
                    <div className="stat"><span>Published</span><strong className="stat-accent">{submissions.filter((s) => s.status?.includes("Published")).length}</strong></div>
                    <div className="stat"><span>Under Review</span><strong>{submissions.filter((s) => s.status === "Under Review").length}</strong></div>
                </div>
            </header>

            {/* Search & filter */}
            <div className="submissions-filters">
                <div className="search-field">
                    <Search size={17} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search by ID, title, or author…"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="admin-input"
                    />
                </div>
                <div className="filter-select-wrap">
                    <Filter size={16} className="filter-icon" />
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="filter-select"
                    >
                        <option value="All">All Papers</option>
                        <option value="Current">Current Issue</option>
                        <option value="Archive">Archived</option>
                    </select>
                </div>
            </div>

            {/* Submissions grid */}
            <div className="submissions-grid">
                {filteredSubmissions.length === 0 ? (
                    <div className="empty-state">
                        <FileText size={48} />
                        <h3>No Results Found</h3>
                        <p>No papers match your search or filter criteria.</p>
                    </div>
                ) : (
                    filteredSubmissions.map((sub) => (
                        <div key={sub.id} className="submission-card">
                            <div className="sub-card-header">
                                <span className="id-badge">{sub.id}</span>
                                <span className="sub-date"><Clock size={13} /> {new Date(sub.submittedAt).toLocaleDateString()}</span>
                            </div>
                            <div className="sub-card-body">
                                <h3 className="sub-title" title={sub.title}>{sub.title}</h3>
                                <p className="sub-author"><User size={14} /> {sub.fullName}</p>
                                {sub.status === "Published" && (
                                    <span className={`publish-tag ${sub.publishCategory === "Archive" ? "tag-archive" : "tag-current"}`}>
                                        {sub.publishCategory === "Archive" ? `Archive · Vol ${sub.volume}` : "Current Issue"}
                                    </span>
                                )}
                            </div>
                            <div className="sub-card-footer">
                                <div className="quick-status-update">
                                    <label>Status</label>
                                    <select
                                        value={sub.status || "Screening"}
                                        onChange={(e) => handleStatusChange(sub.id, e.target.value)}
                                        disabled={updatingId === sub.id}
                                        className="inline-status-drop"
                                    >
                                        <option value="Screening">Screening</option>
                                        <option value="Under Review">Under Review</option>
                                        <option value="Revisions Required">Revisions Required</option>
                                        <option value="Accepted">Accepted</option>
                                        <option value="Published">Published</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </div>
                                <button onClick={() => onEdit(sub)} className="review-btn">
                                    <Edit3 size={14} /> Open
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

// ==========================================
// 2. ISSUE MANAGER (stub)
// ==========================================
export function IssueManager() {
    return (
        <div className="stub-panel">
            <BookOpen size={44} />
            <h2>Issues & Archive Manager</h2>
            <p>This module — for manually managing volumes and historic issues — will be available in the next release.</p>
        </div>
    );
}

// ==========================================
// 3. ANNOUNCEMENTS MANAGER (stub)
// ==========================================
export function AnnouncementsManager() {
    return (
        <div className="stub-panel">
            <Settings size={44} />
            <h2>Site Content & Announcements</h2>
            <p>This module — for updating homepage text and announcements — will be available in the next release.</p>
        </div>
    );
}