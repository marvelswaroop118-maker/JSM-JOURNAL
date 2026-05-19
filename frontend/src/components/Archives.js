import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, FileText, ChevronDown, User, Calendar, Loader2, Archive } from "lucide-react";
import "../styles/Archives.css";

const API_BASE_URL = "http://localhost:5001/api";

export default function Archives() {
    const [groupedArchives, setGroupedArchives] = useState({});
    const [expandedVolumes, setExpandedVolumes] = useState({});
    const [selectedVolume, setSelectedVolume] = useState(null);
    const [selectedIssue, setSelectedIssue] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        window.scrollTo(0, 0);

        const fetchArchives = async () => {
            setIsLoading(true);
            try {
                // Fetch directly from the real backend
                const res = await fetch(`${API_BASE_URL}/submissions`);
                if (!res.ok) throw new Error("Failed to fetch archives from server.");
                const allSubmissions = await res.json();

                // Filter for published papers
                const published = allSubmissions.filter(sub =>
                    sub.status && sub.status.toLowerCase().includes("published")
                );

                // Group by Volume and then by Issue
                const groups = {};
                published.forEach(paper => {
                    const vol = paper.volume || "01";
                    const iss = paper.issue || "01";

                    if (!groups[vol]) {
                        groups[vol] = {};
                    }
                    if (!groups[vol][iss]) {
                        groups[vol][iss] = [];
                    }
                    groups[vol][iss].push(paper);
                });

                setGroupedArchives(groups);

                // Automatically open the most recent volume/issue if available
                const volumes = Object.keys(groups).sort((a, b) => b - a);
                if (volumes.length > 0) {
                    const latestVol = volumes[0];
                    const issues = Object.keys(groups[latestVol]).sort((a, b) => b - a);

                    setExpandedVolumes({ [latestVol]: true });
                    setSelectedVolume(latestVol);
                    setSelectedIssue(issues[0]);
                }
            } catch (error) {
                console.error("Failed to load archives:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchArchives();
    }, []);

    const toggleVolume = (vol) => {
        setExpandedVolumes(prev => ({ ...prev, [vol]: !prev[vol] }));
    };

    const handleIssueSelect = (vol, iss) => {
        setSelectedVolume(vol);
        setSelectedIssue(iss);
    };

    const currentPapers = (selectedVolume && selectedIssue && groupedArchives[selectedVolume])
        ? groupedArchives[selectedVolume][selectedIssue]
        : [];

    return (
        <div className="archives-wrapper">
            <div className="archives-container">

                <header className="archives-header">
                    <h1>Volume Archive</h1>
                    <p>Explore past published volumes of the JSM Journal of Law and Applied Sciences.</p>
                </header>

                {isLoading ? (
                    <div className="archives-loading glass-panel">
                        <Loader2 size={48} className="spin-anim" style={{ color: 'var(--jsm-gold)', margin: '0 auto 20px' }} />
                        <p>Accessing archival records...</p>
                    </div>
                ) : Object.keys(groupedArchives).length === 0 ? (
                    <div className="no-papers-msg glass-panel">
                        <Archive size={48} style={{ color: 'var(--jsm-gold)', margin: '0 auto 20px', opacity: 0.8 }} />
                        <h3>No Archives Found</h3>
                        <p>No archived papers are available yet. Papers marked as "Current Issue" may not appear here.</p>
                    </div>
                ) : (
                    <div className="archives-layout">

                        {/* SIDEBAR NAVIGATION */}
                        <aside className="archives-sidebar glass-panel">
                            {Object.keys(groupedArchives).sort((a, b) => b - a).map(vol => (
                                <div key={vol} className="volume-group">
                                    <button
                                        className={`volume-btn ${expandedVolumes[vol] ? 'active' : ''}`}
                                        onClick={() => toggleVolume(vol)}
                                    >
                                        {expandedVolumes[vol] ? <ChevronDown size={18} strokeWidth={1.5} /> : <ChevronRight size={18} strokeWidth={1.5} />}
                                        Volume {vol}
                                    </button>

                                    {expandedVolumes[vol] && (
                                        <div className="issue-list">
                                            {Object.keys(groupedArchives[vol]).sort((a, b) => b - a).map(iss => (
                                                <button
                                                    key={iss}
                                                    className={`issue-btn ${selectedVolume === vol && selectedIssue === iss ? 'active' : ''}`}
                                                    onClick={() => handleIssueSelect(vol, iss)}
                                                >
                                                    Issue {iss}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </aside>

                        {/* MAIN CONTENT AREA */}
                        <main className="archives-main">
                            {selectedVolume && selectedIssue ? (
                                <>
                                    <div className="current-selection-header">
                                        <h2>Volume {selectedVolume}, Issue {selectedIssue}</h2>
                                        <span className="paper-count">{currentPapers.length} {currentPapers.length === 1 ? 'Paper' : 'Papers'}</span>
                                    </div>

                                    <div className="papers-grid">
                                        {currentPapers.map(paper => {
                                            const category = paper.keywords ? paper.keywords.split(',')[0] : "Multidisciplinary";
                                            return (
                                                <div key={paper.id} className="published-paper-card glass-panel">
                                                    <div className="paper-info">
                                                        <div className="paper-keywords">
                                                            <span className="keyword-tag">{category}</span>
                                                        </div>
                                                        <h3 className="paper-title">{paper.title}</h3>
                                                        <div className="paper-authors">
                                                            <User size={16} color="var(--jsm-crimson)" strokeWidth={1.5} />
                                                            {paper.fullName}
                                                        </div>
                                                        <div className="paper-institution">
                                                            <Calendar size={16} color="var(--jsm-crimson)" strokeWidth={1.5} style={{ marginRight: '8px' }} />
                                                            Published: {new Date(paper.submittedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                                        </div>
                                                    </div>
                                                    <Link to={`/article/${paper.id}`} className="read-btn">
                                                        <FileText size={18} strokeWidth={1.5} /> Read Paper
                                                    </Link>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </>
                            ) : (
                                <div className="select-prompt glass-panel">
                                    <p>Please select a Volume and Issue from the index to view published manuscripts.</p>
                                </div>
                            )}
                        </main>

                    </div>
                )}
            </div>
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } } .spin-anim { animation: spin 2s linear infinite; }`}</style>
        </div>
    );
}