import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Calendar, User, Download, Share2, Quote, ChevronLeft, Clock, AlertCircle, Loader2 } from "lucide-react";
import html2pdf from "html2pdf.js";
import "../styles/ArticleView.css";

const cleanContent = (htmlStr) => {
    if (!htmlStr) return "";
    return htmlStr
        .replace(/<\/?a[^>]*>/g, "")
        .replace(/style="[^"]*"/gi, "")
        .replace(/class="[^"]*"/gi, "")
        .replace(/&nbsp;/g, " ")
        .replace(/\s{2,}/g, " ")
        .replace(/<p>\s*<\/p>/gi, "");
};

export default function ArticleView() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [article, setArticle] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDownloading, setIsDownloading] = useState(false);
    const [error, setError] = useState("");
    const [scrollProgress, setScrollProgress] = useState(0);

    useEffect(() => {
        window.scrollTo(0, 0);

        const fetchArticle = async () => {
            setIsLoading(true);
            const cleanId = id.trim();

            try {
                const res = await fetch(`http://localhost:5001/api/submissions/${cleanId}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.id === cleanId && data.status.includes("Published")) {
                        setArticle(data);
                        setIsLoading(false);
                        return;
                    }
                }
                throw new Error("Direct route failed, triggering fallback...");
            } catch (err) {
                try {
                    const allRes = await fetch(`http://localhost:5001/api/submissions`);
                    const allData = await allRes.json();
                    const foundArticle = allData.find(sub => sub.id === cleanId && sub.status.includes("Published"));

                    if (foundArticle) setArticle(foundArticle);
                    else setError("This manuscript is not currently published or available.");
                } catch (fallbackErr) {
                    setError("Manuscript not found. Please verify the archival URL.");
                } finally {
                    setIsLoading(false);
                }
            }
        };

        fetchArticle();
    }, [id]);

    useEffect(() => {
        const handleScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (totalHeight > 0) setScrollProgress((window.scrollY / totalHeight) * 100);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        alert("🔗 Archival link copied to clipboard.");
    };

    const handleCite = () => {
        const year = new Date(article.submittedAt).getFullYear();
        alert(`CITATION (APA):\n${article.fullName}. (${year}). ${article.title}. JSM Journal of Law and Applied Sciences, ${article.volume || "01"}(${article.issue || "01"}).`);
    };

    // --- THE PERFECT PDF GENERATOR (MEMORY SAFE VERSION) ---
    const handleDownloadPDF = () => {
        setIsDownloading(true);
        const element = document.getElementById('pdf-export-template');
        const watermarkImg = document.getElementById('watermark-source');

        const opt = {
            margin: [25, 20, 25, 20],
            filename: `${article.id}_JSM_Journal_Article.pdf`,
            image: { type: 'jpeg', quality: 1 },
            html2canvas: { scale: 2, useCORS: true, scrollY: 0, letterRendering: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };

        html2pdf().set(opt).from(element).toPdf().get('pdf').then((pdf) => {
            const totalPages = pdf.internal.getNumberOfPages();

            for (let i = 1; i <= totalPages; i++) {
                pdf.setPage(i);

                // 1. DRAW WATERMARK ON EVERY PAGE (Centered A4, 10% Opacity)
                if (watermarkImg) {
                    pdf.setGState(new pdf.GState({ opacity: 0.10 }));
                    pdf.addImage(watermarkImg, 'PNG', 45, 88.5, 120, 120);
                    pdf.setGState(new pdf.GState({ opacity: 1.0 }));
                }

                // 2. DRAW HEADER ON EVERY PAGE
                pdf.setFont('times', 'bold');
                pdf.setFontSize(10);
                pdf.setTextColor(0, 0, 0);
                pdf.text('JSM Journal of Law and Applied Sciences', 20, 15);
                pdf.text(`Vol ${article.volume || "01"} • Issue ${article.issue || "01"}`, 190, 15, { align: 'right' });

                pdf.setLineWidth(0.5);
                pdf.setDrawColor(176, 28, 28); // Exactly JSM Crimson Red (#B01C1C)
                pdf.line(20, 18, 190, 18);

                // 3. DRAW FOOTER ON EVERY PAGE
                pdf.setLineWidth(0.5);
                pdf.setDrawColor(200, 200, 200);
                pdf.line(20, 282, 190, 282);

                pdf.setFont('times', 'normal');
                pdf.setFontSize(9);
                pdf.setTextColor(100, 100, 100);
                pdf.text(`© ${new Date().getFullYear()} JSM Journal. All Rights Reserved. | Ref: ${article.id}`, 20, 287);
                pdf.text(`Page ${i} of ${totalPages}`, 190, 287, { align: 'right' });
            }
        }).save().then(() => {
            setIsDownloading(false);
        });
    };

    if (isLoading) {
        return (
            <div className="article-view-wrapper" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', flexDirection: 'column', gap: '20px' }}>
                <Loader2 size={48} className="spin-anim" strokeWidth={1.5} style={{ color: 'var(--jsm-gold)' }} />
                <h2 style={{ fontFamily: 'Cormorant Garamond', color: 'var(--text-main)', letterSpacing: '1px' }}>Accessing Manuscript...</h2>
            </div>
        );
    }

    if (error || !article) {
        return (
            <div className="article-view-wrapper" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <div className="error-box glass-panel">
                    <AlertCircle size={56} strokeWidth={1.5} color="var(--jsm-crimson)" style={{ margin: '0 auto 20px' }} />
                    <h2>{error || "Manuscript not found."}</h2>
                    <button onClick={() => navigate('/current-issue')} className="primary-btn"><ChevronLeft size={18} strokeWidth={1.5} /> Return to Index</button>
                </div>
            </div>
        );
    }

    const category = article.keywords ? article.keywords.split(',')[0].trim() : "Legal Research";
    const publishDate = article.submittedAt ? new Date(article.submittedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : "Recently Published";
    const wordCount = article.content ? article.content.split(/\s+/).length : 0;
    const estimatedReadTime = Math.max(1, Math.ceil(wordCount / 200)) + " min read";

    return (
        <div className="article-view-wrapper">
            <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${scrollProgress}%` }}></div>
            </div>

            <div className="article-container">
                <div className="article-nav">
                    <button className="back-nav-btn" onClick={() => navigate(-1)}>
                        <ChevronLeft size={18} strokeWidth={1.5} /> Back to Issue
                    </button>
                    <span className="category-tag">{category}</span>
                </div>

                <header className="article-header">
                    <h1 className="article-title">{article.title}</h1>
                    <div className="article-meta">
                        <div className="meta-left">
                            <div className="author-identity-block">
                                {article.photographFile ? (
                                    <img src={`http://localhost:5001/${article.photographFile}`} alt="Author" className="author-avatar-img" />
                                ) : (
                                    <div className="author-avatar-placeholder"><User size={24} strokeWidth={1.5} color="var(--jsm-gold)" /></div>
                                )}
                                <div className="author-name-text">
                                    <strong>{article.fullName}</strong>
                                    <span>{article.institution || "Independent Researcher"}</span>
                                </div>
                            </div>
                            <span className="meta-separator">|</span>
                            <span className="publish-date"><Calendar size={18} strokeWidth={1.5} color="var(--jsm-gold)" /> {publishDate}</span>
                            <span className="meta-separator">|</span>
                            <span className="read-time"><Clock size={18} strokeWidth={1.5} color="var(--jsm-gold)" /> {estimatedReadTime}</span>
                        </div>
                    </div>
                </header>

                <div className="article-layout">
                    <aside className="article-sidebar">
                        <div className="tool-group">
                            <button onClick={handleDownloadPDF} disabled={isDownloading} className="tool-btn" title="Download Official PDF">
                                {isDownloading ? <Loader2 size={22} strokeWidth={1.5} className="spin-anim" /> : <Download size={22} strokeWidth={1.5} />}
                            </button>
                            <button className="tool-btn" title="Cite Article" onClick={handleCite}><Quote size={22} strokeWidth={1.5} /></button>
                            <button className="tool-btn" title="Share" onClick={handleShare}><Share2 size={22} strokeWidth={1.5} /></button>
                        </div>
                    </aside>

                    <main className="article-content glass-panel">
                        {article.abstract && (
                            <div className="abstract-box">
                                <h3>Abstract</h3>
                                <div dangerouslySetInnerHTML={{ __html: cleanContent(article.abstract) }} />
                            </div>
                        )}
                        <div className="body-text" dangerouslySetInnerHTML={{ __html: cleanContent(article.content || "<p>No content provided.</p>") }} />
                    </main>
                </div>
            </div>

            {/* INVISIBLE IMAGE FOR WATERMARK SOURCE */}
            <img id="watermark-source" src="/logo.png" alt="Watermark" style={{ display: 'none' }} />

            {/* ==============================================================
                HIDDEN PDF TEMPLATE (Strictly Times New Roman & A4 Academic Formatting)
                ============================================================== */}
            <div className="pdf-hidden-wrapper">
                <div id="pdf-export-template" className="pdf-document">

                    <div className="pdf-content-layer">

                        {/* AUTHOR SECTION */}
                        <div className="pdf-author-header">
                            {article.photographFile ? (
                                <img src={`http://localhost:5001/${article.photographFile}`} alt="Author" className="pdf-author-photo" crossOrigin="anonymous" />
                            ) : (
                                <div className="pdf-photo-placeholder"></div>
                            )}
                            <div className="pdf-author-details">
                                <h2>{article.fullName}</h2>
                                <p>{article.institution || "Independent Researcher"}</p>
                                <p>{article.email}</p>
                            </div>
                        </div>

                        <h1 className="pdf-doc-title">{article.title}</h1>

                        <hr className="pdf-divider" />

                        {article.abstract && (
                            <div className="pdf-doc-abstract">
                                <h4>ABSTRACT</h4>
                                <div dangerouslySetInnerHTML={{ __html: cleanContent(article.abstract) }} />
                            </div>
                        )}
                        <div className="pdf-doc-body" dangerouslySetInnerHTML={{ __html: cleanContent(article.content || "<p>No content provided.</p>") }} />
                    </div>
                </div>
            </div>

        </div>
    );
}