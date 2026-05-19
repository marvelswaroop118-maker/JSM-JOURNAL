import React, { useState, useEffect } from "react";
import { Search, CheckCircle, Clock, XCircle, AlertCircle, Loader2 } from "lucide-react";
import "../styles/TrackManuscript.css";

const API_BASE_URL = "http://localhost:5001/api";

export default function TrackManuscript() {

    // --- SCROLL FIX ---
    useEffect(() => { window.scrollTo(0, 0); }, []);

    const [trackId, setTrackId] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // --- FETCH FROM REAL BACKEND DATABASE ---
    const handleTrack = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setResult(null);

        const cleanId = trackId.trim();

        if (!cleanId) {
            setError("Please enter a Tracking ID.");
            setLoading(false);
            return;
        }

        try {
            // Hits your real Express.js backend!
            const response = await fetch(`${API_BASE_URL}/submissions/${cleanId}`);

            if (!response.ok) {
                // If the backend returns a 404 Not Found
                throw new Error("Manuscript not found.");
            }

            const data = await response.json();
            setResult(data);

        } catch (err) {
            setError("Invalid Tracking ID or Manuscript not found. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        if (!status) return "#64748b"; // Default grey
        const s = status.toLowerCase();
        if (s.includes("published") || s.includes("accepted")) return "#10b981"; // Emerald Green
        if (s.includes("rejected")) return "#ef4444";  // Red
        return "#D32F2F"; // JSM Crimson Red (Under Review, Processing, etc.)
    };

    const getStatusIcon = (status) => {
        if (!status) return <Clock />;
        const s = status.toLowerCase();
        if (s.includes("published") || s.includes("accepted")) return <CheckCircle size={32} strokeWidth={1.5} />;
        if (s.includes("rejected")) return <XCircle size={32} strokeWidth={1.5} />;
        return <Clock size={32} strokeWidth={1.5} />;
    };

    return (
        <div className="track-wrapper jsm-dynamic-theme">
            <div className="track-container">
                <h1>Track Your Manuscript</h1>
                <p className="track-subtitle">Enter the Tracking ID (e.g., JSM-123456) sent to your email.</p>

                <form onSubmit={handleTrack} className="track-form glass-panel">
                    <input
                        type="text"
                        placeholder="Enter Tracking ID..."
                        value={trackId}
                        onChange={(e) => setTrackId(e.target.value)}
                        required
                    />
                    <button type="submit" className="primary-btn" disabled={loading}>
                        {loading ? <Loader2 size={18} className="spin-anim" /> : <><Search size={18} /> Track</>}
                    </button>
                </form>

                {error && (
                    <div className="error-msg">
                        <AlertCircle size={18} /> {error}
                    </div>
                )}

                {result && (
                    <div className="status-card glass-panel">
                        <div className="status-header" style={{ borderLeftColor: getStatusColor(result.status) }}>
                            <div className="status-icon" style={{ color: getStatusColor(result.status) }}>
                                {getStatusIcon(result.status)}
                            </div>
                            <div>
                                <h3 style={{ color: getStatusColor(result.status) }}>{result.status || "Under Review"}</h3>
                                <span className="last-updated">ID: {result.id}</span>
                            </div>
                        </div>

                        <div className="status-details">
                            <div className="detail-row">
                                <strong>Title</strong>
                                <span>{result.title}</span>
                            </div>
                            <div className="detail-row">
                                <strong>Author</strong>
                                <span>{result.fullName}</span>
                            </div>
                            <div className="detail-row">
                                <strong>Date Submitted</strong>
                                <span>{new Date(result.submittedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}