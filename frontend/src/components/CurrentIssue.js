import React, { useState, useMemo, useEffect } from "react";
import { Search, Filter, Calendar, User, Download, ArrowRight, BookOpen, Loader2, Quote, Share2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/CurrentIssue.css";

// Safely strips HTML tags and decodes &nbsp; for the short card preview
const cleanHTML = (htmlStr) => {
    if (!htmlStr) return "No abstract provided.";
    return htmlStr
        .replace(/<[^>]*>?/gm, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '\"')
        .replace(/&#39;/g, "'")
        .trim();
};

export default function CurrentIssue() {
    const navigate = useNavigate();
    const [publications, setPublications] = useState([]);
    const [journalSettings, setJournalSettings] = useState({ currentVolume: "01", currentIssue: "01" });
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    // MODAL STATE: Controls the sleek popup for Abstracts and Citations
    const [modalContent, setModalContent] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);

        const fetchCurrentIssueData = async () => {
            setIsLoading(true);
            try {
                const settingsRes = await fetch("http://localhost:5001/api/settings/journal");
                if (settingsRes.ok) {
                    const settingsData = await settingsRes.json();
                    setJournalSettings(settingsData);
                }

                const subRes = await fetch("http://localhost:5001/api/submissions");
                if (!subRes.ok) throw new Error("Failed to fetch submissions");
                const allSubmissions = await subRes.json();

                const liveArticles = allSubmissions.filter(sub =>
                    sub.status === "Published" &&
                    (sub.publishCategory === "Current" || !sub.publishCategory)
                );

                const formattedArticles = liveArticles.map(sub => ({
                    id: sub.id,
                    title: sub.title,
                    authors: [sub.fullName],
                    date: sub.submittedAt || new Date().toISOString(),
                    category: sub.keywords ? sub.keywords.split(',')[0].trim() : "Legal Research",
                    abstractRaw: sub.abstract, // Keep raw HTML for the modal
                    abstractClean: cleanHTML(sub.abstract), // Clean text for the card
                    downloads: Math.floor(Math.random() * 300) + 12,
                }));

                setPublications(formattedArticles);
            } catch (error) {
                console.error("Failed to fetch published articles:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchCurrentIssueData();
    }, []);

    const categories = useMemo(() => ["All", ...new Set(publications.map((p) => p.category))], [publications]);

    const filteredPublications = useMemo(() => {
        return publications.filter((pub) => {
            const matchesSearch = pub.title.toLowerCase().includes(searchTerm.toLowerCase()) || pub.abstractClean.toLowerCase().includes(searchTerm.toLowerCase()) || pub.authors.some((a) => a.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesCategory = selectedCategory === "All" || pub.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });
    }, [searchTerm, selectedCategory, publications]);

    // ACTION BUTTON HANDLERS
    const handleShare = (id) => {
        const link = `${window.location.origin}/article/${id}`;
        navigator.clipboard.writeText(link);
        alert("🔗 Archival Link copied to clipboard!");
    };

    const handleCite = (pub) => {
        const year = new Date(pub.date).getFullYear();
        const citation = `${pub.authors[0]}. (${year}). ${pub.title}. JSM Journal of Law and Applied Sciences, ${journalSettings.currentVolume}(${journalSettings.currentIssue}).`;
        setModalContent({ title: "Cite this Article (APA)", text: citation, isHtml: false });
    };

    const handleViewAbstract = (pub) => {
        setModalContent({ title: "Abstract", text: pub.abstractRaw, isHtml: true });
    };

    return (
        <div className="current-issue-wrapper">

            {/* SLEEK CUSTOM MODAL OVERLAY */}
            {modalContent && (
                <div className="public-modal-overlay" onClick={() => setModalContent(null)}>
                    <div className="public-modal-box" onClick={e => e.stopPropagation()}>
                        <h2>{modalContent.title}</h2>
                        <div className="modal-text-content">
                            {modalContent.isHtml ? (
                                <div dangerouslySetInnerHTML={{ __html: modalContent.text }} />
                            ) : (
                                <p style={{ fontFamily: 'monospace', fontSize: '1.1rem', background: 'rgba(6, 6, 8, 0.5)', padding: '20px', borderRadius: '4px', border: '1px solid var(--glass-border)' }}>{modalContent.text}</p>
                            )}
                        </div>
                        <button className="close-modal-btn" onClick={() => setModalContent(null)}>Close</button>
                    </div>
                </div>
            )}

            <header className="issue-header">
                <h1>Current Issue</h1>
                <p className="issue-subtitle">
                    Volume {journalSettings.currentVolume}, Issue {journalSettings.currentIssue} • JSM Journal of Law and Applied Sciences
                </p>
            </header>

            <div className="issue-container">
                <div className="controls-bar glass-panel">
                    <div className="search-wrapper">
                        <Search className="search-icon" size={22} strokeWidth={1.5} />
                        <input type="text" placeholder="Search manuscripts, authors, or keywords..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>
                    <div className="filter-wrapper">
                        <Filter size={20} strokeWidth={1.5} className="filter-icon" />
                        <div className="category-scroll">
                            {categories.map((cat) => (
                                <button key={cat} onClick={() => setSelectedCategory(cat)} className={`filter-pill ${selectedCategory === cat ? "active" : ""}`}>
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="results-count">
                    Showing <strong>{filteredPublications.length}</strong> {filteredPublications.length === 1 ? 'manuscript' : 'manuscripts'}
                </div>

                {isLoading ? (
                    <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-sub)' }}>
                        <Loader2 size={56} className="spin" strokeWidth={1.5} style={{ animation: 'spin 2s linear infinite', margin: '0 auto 25px', color: 'var(--jsm-gold)' }} />
                        <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.8rem', color: 'var(--text-main)' }}>Loading Current Issue...</h3>
                    </div>
                ) : filteredPublications.length > 0 ? (
                    <div className="pub-grid">
                        {filteredPublications.map((pub) => (
                            <article key={pub.id} className="pub-card glass-panel">
                                <div className="card-top">
                                    <span className="category-badge">{pub.category}</span>
                                    <div className="download-badge"><Download size={16} strokeWidth={1.5} /> {pub.downloads}</div>
                                </div>

                                <h3 className="pub-title">{pub.title}</h3>

                                <div className="pub-meta">
                                    <span className="author"><User size={16} strokeWidth={1.5} color="var(--jsm-crimson)" /> {pub.authors.join(", ")}</span>
                                    <span className="date"><Calendar size={16} strokeWidth={1.5} color="var(--jsm-crimson)" /> {new Date(pub.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                </div>

                                <p className="pub-abstract">
                                    {pub.abstractClean.length > 180 ? pub.abstractClean.substring(0, 180) + "..." : pub.abstractClean}
                                </p>

                                {/* ENHANCED GRID ACTION BUTTONS */}
                                <div className="card-footer-actions">
                                    <button onClick={() => navigate(`/article/${pub.id}`)} className="action-btn primary-read">
                                        Read <ArrowRight size={16} strokeWidth={1.5} />
                                    </button>

                                    <button onClick={() => handleViewAbstract(pub)} className="action-btn">
                                        <BookOpen size={16} strokeWidth={1.5} /> Abstract
                                    </button>

                                    <button onClick={() => handleCite(pub)} className="action-btn">
                                        <Quote size={16} strokeWidth={1.5} /> Cite
                                    </button>

                                    <button onClick={() => handleShare(pub.id)} className="action-btn">
                                        <Share2 size={16} strokeWidth={1.5} /> Share
                                    </button>

                                    {/* FIX: Redirects to the ArticleView page where the customized PDF can be properly generated */}
                                    <button onClick={() => navigate(`/article/${pub.id}`)} className="action-btn download-link">
                                        <Download size={16} strokeWidth={1.5} /> PDF
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="no-results glass-panel">
                        <Search size={56} style={{ color: 'var(--jsm-gold)', marginBottom: '25px', opacity: 0.8 }} strokeWidth={1.5} />
                        <h3>No Manuscripts Found</h3>
                        <p>We are currently compiling the next issue, or your search parameters yielded no results.</p>
                    </div>
                )}
            </div>
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );
}