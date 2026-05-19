import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FileText, ShieldCheck, HelpCircle, Send, BookOpen, Clock, AlertCircle, Mail } from "lucide-react";
import "../styles/Submissionguidline.css";

const guidelineCards = [
    {
        number: '01',
        title: "Originality & Plagiarism",
        brief: "Strict 15% Similarity Limit",
        icon: <ShieldCheck size={24} strokeWidth={1.5} />,
        bullets: [
            "Zero-tolerance policy for deliberate plagiarism.",
            "All submissions screened via AI-assisted Turnitin.",
            "Exceeding the 15% similarity threshold results in immediate desk rejection.",
        ]
    },
    {
        number: '02',
        title: "Formatting & Citations",
        brief: "Bluebook (Law) · IEEE / APA",
        icon: <FileText size={24} strokeWidth={1.5} />,
        bullets: [
            "Body text: 12pt font, 1.5 line spacing.",
            "Footnotes: 10pt font, single spacing.",
            "Strict 1-inch margins on all four sides.",
            "Mandatory file format: .docx only.",
        ]
    },
    {
        number: '03',
        title: "Word Count Limits",
        brief: "Strict adherence required",
        icon: <HelpCircle size={24} strokeWidth={1.5} />,
        bullets: [
            "Long Articles: 5,000 – 8,000 words.",
            "Short Articles: 3,000 – 5,000 words.",
            "Essays & Technical Notes: 2,000 – 3,000 words.",
            "Abstract: 250 words maximum.",
        ]
    },
    {
        number: '04',
        title: "Anonymised Submission",
        brief: "Double-Blind Peer Review",
        icon: <Send size={24} strokeWidth={1.5} />,
        bullets: [
            "Remove all author identification from the manuscript file.",
            "Submit a separate cover letter containing full author details.",
            "Failure to anonymise is grounds for desk rejection.",
        ]
    }
];

const timelineData = [
    { stage: "Desk Triage", time: "48 Hours" },
    { stage: "Reviewer Assignment", time: "3 Days" },
    { stage: "Peer Review Process", time: "4–6 Weeks" },
    { stage: "Editorial Decision", time: "1 Week" },
    { stage: "Final Publication", time: "2 Weeks" },
];

export default function SubmissionGuidelinesPage() {
    useEffect(() => {
        document.body.style.overflowY = "auto";
        document.body.style.height = "auto";
        document.documentElement.style.overflowY = "auto";
        window.scrollTo(0, 0);
        return () => {
            document.body.style.overflowY = "";
            document.body.style.height = "";
            document.documentElement.style.overflowY = "";
        };
    }, []);

    return (
        <div className="sg-wrapper">

            <header className="sg-header">
                <div className="sg-eyebrow">For Authors</div>
                <h1>Submission <em>Guidelines</em></h1>
                <p className="sg-subtitle">
                    Essential standards for publishing with JSM Journal of Law and Applied Sciences.
                </p>
                <div className="sg-header-rule" />
            </header>

            <div className="sg-container">
                <div className="sg-main">

                    {/* EDITORIAL STANDARDS */}
                    <section className="sg-section">
                        <div className="sg-section-label">
                            <BookOpen size={14} strokeWidth={1.5} />
                            Editorial Standards
                        </div>
                        <div className="sg-prose-panel">
                            <h2>What We Seek</h2>
                            <p>
                                JSM Journal of Law and Applied Sciences is committed to rigorous interdisciplinary scholarship. We seek original, unpublished manuscripts that bridge theoretical legal frameworks with scientific inquiry and technological application. Authors are expected to uphold the highest standards of academic integrity, ethical research practice, and citation accuracy.
                            </p>
                            <p>
                                Submissions that do not demonstrate clear interdisciplinary merit — engaging substantively with both legal and applied science dimensions — will be desk rejected without peer review.
                            </p>
                        </div>
                    </section>

                    <div className="sg-divider" />

                    {/* CORE REQUIREMENTS */}
                    <section className="sg-section">
                        <div className="sg-section-label">
                            <AlertCircle size={14} strokeWidth={1.5} />
                            Core Requirements
                        </div>
                        <div className="sg-cards-grid">
                            {guidelineCards.map((card, index) => (
                                <div key={index} className="sg-req-card">
                                    <div className="sgc-number">{card.number}</div>
                                    <div className="sgc-icon">{card.icon}</div>
                                    <h4>{card.title}</h4>
                                    <p className="sgc-brief">{card.brief}</p>
                                    <ul className="sgc-bullets">
                                        {card.bullets.map((b, i) => (
                                            <li key={i}>{b}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>

                    <div className="sg-divider" />

                    {/* TIMELINE */}
                    <section className="sg-section">
                        <div className="sg-section-label">
                            <Clock size={14} strokeWidth={1.5} />
                            Review Timeline
                        </div>
                        <div className="sg-timeline-table">
                            <div className="sg-table-head">
                                <span>Review Stage</span>
                                <span>Expected Duration</span>
                            </div>
                            {timelineData.map((row, i) => (
                                <div key={i} className="sg-table-row">
                                    <span>{row.stage}</span>
                                    <span className="sg-table-time">{row.time}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                </div>

                {/* SIDEBAR */}
                <aside className="sg-sidebar">
                    <div className="sg-sidebar-box">
                        <h3>Ready to Publish?</h3>
                        <Link to="/submit" className="sg-sidebar-btn sg-btn-primary">
                            <Send size={15} strokeWidth={2} /> Submit Manuscript
                        </Link>
                        <Link to="/current-issue" className="sg-sidebar-btn sg-btn-secondary">
                            <BookOpen size={15} strokeWidth={1.75} /> View Current Issue
                        </Link>
                    </div>

                    <div className="sg-sidebar-box sg-contact-box">
                        <h3>Need Assistance?</h3>
                        <p>For questions about eligibility, formatting, or the submission portal, contact our editorial desk directly.</p>
                        <a href="mailto:submissions@jsmlas.com" className="sg-contact-link">
                            <Mail size={14} strokeWidth={1.75} />
                            submissions@jsmlas.com
                        </a>
                    </div>
                </aside>

            </div>
        </div>
    );
}