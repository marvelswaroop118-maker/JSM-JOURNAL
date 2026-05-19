import React, { useState, useEffect, useRef } from "react";
import { FileText, Users, BookOpen, Settings, LogOut, Mail, Scale, Lock, Eye, EyeOff, ShieldAlert } from "lucide-react";

import AdminLogin from "./AdminLogin";
import ArticleEditor from "./ArticleEditor";
import AdminEditorialBoard from "./AdminEditorialBoard";
import AdminMailingSystem from "./AdminMailingSystem";
import { SubmissionsHub, IssueManager, AnnouncementsManager } from "./AdminTabs";

import "../../styles/admin/AdminPortal.css";

// ─── Smart Host Switcher (API URL) ────────────────────────────────────────────
// Forces the app to ONLY look for the backend on your local machine.
const API_BASE_URL = "http://127.0.0.1:5001/api";

const ADMIN_HASH = "8d41a25b5f3cbc26a26de949f6f8b4b06e3ed7dfc59e7f9a0b5dc7b8d4e8f3a2";
const INACTIVITY_LIMIT_MS = 20 * 60 * 1000;
const SESSION_KEY = "jsm_admin_session";

async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

const getSession = () => {
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        const s = JSON.parse(raw);
        if (Date.now() - s.ts > INACTIVITY_LIMIT_MS) {
            sessionStorage.removeItem(SESSION_KEY);
            return null;
        }
        return s;
    } catch { return null; }
};

const setSession = () => sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ts: Date.now() }));
const clearSession = () => sessionStorage.removeItem(SESSION_KEY);
const refreshSession = () => {
    if (getSession()) setSession();
};

function InactivityLock({ onUnlock }) {
    const [pin, setPin] = useState("");
    const [err, setErr] = useState("");
    const [show, setShow] = useState(false);

    const handleUnlock = async (e) => {
        e.preventDefault();
        const hash = await sha256(pin);
        if (hash === ADMIN_HASH) {
            setSession();
            onUnlock();
        } else {
            setErr("Incorrect password.");
            setPin("");
        }
    };

    return (
        <div className="admin-lock-overlay">
            <div className="lock-box">
                <div className="lock-icon-ring"><Lock size={32} /></div>
                <h2>Session Locked</h2>
                <p>Your session was locked due to inactivity. Re-enter your password to continue.</p>
                <form onSubmit={handleUnlock}>
                    <div className="lock-input-group">
                        <Lock size={18} className="key-icon" />
                        <input
                            type={show ? "text" : "password"}
                            value={pin}
                            onChange={(e) => { setPin(e.target.value); setErr(""); }}
                            placeholder="Admin Password"
                            autoFocus
                        />
                        <button type="button" className="lock-eye-toggle" onClick={() => setShow(s => !s)}>
                            {show ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    {err && <p className="lock-error">{err}</p>}
                    <button type="submit" className="unlock-btn">Unlock Portal</button>
                </form>
            </div>
        </div>
    );
}

export default function AdminPortal() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [activeTab, setActiveTab] = useState("submissions");
    const [isEditing, setIsEditing] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [isLocalEnv, setIsLocalEnv] = useState(true);
    const inactivityTimer = useRef(null);

    useEffect(() => {
        window.scrollTo(0, 0);

        // ─── LOCALHOST GUARD ───────────────────────────────────────────────
        // Immediately checks if the app is running on a live domain.
        // If not localhost or 127.0.0.1, it locks down the entire portal.
        const hostname = window.location.hostname;
        if (hostname !== "localhost" && hostname !== "127.0.0.1") {
            setIsLocalEnv(false);
            return; // Stop execution
        }

        if (getSession()) {
            setIsAuthenticated(true);
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated || !isLocalEnv) return;

        const resetTimer = () => {
            refreshSession();
            clearTimeout(inactivityTimer.current);
            inactivityTimer.current = setTimeout(() => {
                setIsLocked(true);
            }, INACTIVITY_LIMIT_MS);
        };

        const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];
        events.forEach((e) => window.addEventListener(e, resetTimer));
        resetTimer();

        return () => {
            events.forEach((e) => window.removeEventListener(e, resetTimer));
            clearTimeout(inactivityTimer.current);
        };
    }, [isAuthenticated, isLocalEnv]);

    const handleLogin = () => {
        setSession();
        setIsAuthenticated(true);
        setIsLocked(false);
    };

    const handleLogout = () => {
        clearSession();
        setIsAuthenticated(false);
        setIsLocked(false);
        setActiveTab("submissions");
        setIsEditing(false);
        setSelectedSubmission(null);
    };

    const handleSaveManuscript = async (id, updatedData) => {
        try {
            const response = await fetch(`${API_BASE_URL}/submissions/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updatedData),
            });
            const result = await response.json();
            if (result.success) {
                setIsEditing(false);
                setSelectedSubmission(null);
            } else {
                alert("Failed to save: " + result.error);
            }
        } catch (err) {
            console.error("Save Error:", err);
            alert("Server connection lost. Ensure your backend is running.");
        }
    };

    // ─── 🛑 RENDER BLOCKS ───────────────────────────────────────────────

    // 1. If accessed from the public internet, show the Hard Block
    if (!isLocalEnv) {
        return (
            <div className="admin-lock-overlay">
                <div className="lock-box">
                    <div className="lock-icon-ring" style={{ color: "#B01C1C", borderColor: "#B01C1C" }}>
                        <ShieldAlert size={32} />
                    </div>
                    <h2>Access Restricted</h2>
                    <p>The JSM Editorial Portal is strictly configured for local development and secure intranet access only. Remote connections are refused.</p>
                </div>
            </div>
        );
    }

    // 2. If local but not logged in, show Login
    if (!isAuthenticated) return <AdminLogin onLogin={handleLogin} />;

    // 3. If editing a document
    if (isEditing && selectedSubmission) {
        return (
            <>
                {isLocked && <InactivityLock onUnlock={() => setIsLocked(false)} />}
                <ArticleEditor
                    submission={selectedSubmission}
                    onBack={() => { setIsEditing(false); setSelectedSubmission(null); }}
                    onSave={handleSaveManuscript}
                />
            </>
        );
    }

    // ─── MAIN PORTAL RENDER ─────────────────────────────────────────────
    const tabConfig = [
        { id: "submissions", label: "Manuscripts", icon: <FileText size={18} /> },
        { id: "issues", label: "Issues & Archive", icon: <BookOpen size={18} /> },
        { id: "board", label: "Editorial Board", icon: <Users size={18} /> },
        { id: "mailing", label: "Mailing System", icon: <Mail size={18} /> },
        { id: "settings", label: "Site Content", icon: <Settings size={18} /> },
    ];

    const tabTitles = {
        submissions: "Manuscript Submissions",
        issues: "Issues & Archive Manager",
        board: "Editorial Board",
        mailing: "Mailing & Automations",
        settings: "Site Content & Announcements",
    };

    return (
        <div className="admin-layout">
            {isLocked && <InactivityLock onUnlock={() => setIsLocked(false)} />}

            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <Scale size={28} className="admin-brand-icon" strokeWidth={1.5} />
                    <h3>JSM Journal</h3>
                    <span className="admin-badge">Editorial Portal</span>
                </div>

                <nav className="admin-nav">
                    {tabConfig.map((t) => (
                        <button
                            key={t.id}
                            className={activeTab === t.id ? "active" : ""}
                            onClick={() => setActiveTab(t.id)}
                        >
                            {t.icon} {t.label}
                        </button>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">
                    <button className="logout-btn" onClick={handleLogout}>
                        <LogOut size={18} /> Secure Logout
                    </button>
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-topbar">
                    <h2>{tabTitles[activeTab]}</h2>
                    <div className="admin-profile">
                        <span className="admin-role">Editor-in-Chief</span>
                        <div className="admin-avatar">E</div>
                    </div>
                </header>

                <div className="admin-content-area">
                    {activeTab === "submissions" && (
                        <SubmissionsHub onEdit={(sub) => { setSelectedSubmission(sub); setIsEditing(true); }} />
                    )}
                    {activeTab === "issues" && <IssueManager />}
                    {activeTab === "board" && <AdminEditorialBoard />}
                    {activeTab === "mailing" && <AdminMailingSystem />}
                    {activeTab === "settings" && <AnnouncementsManager />}
                </div>
            </main>
        </div>
    );
}