import React, { useEffect } from "react";
import {
    Scale,
    FileSignature,
    Users,
    Eye,
    Gavel,
    Lock,
    AlertTriangle,
    Cpu,
    ScrollText
} from "lucide-react";
import "../styles/EthicsStatement.css";

const ethicsCommitments = [
    {
        icon: <FileSignature size={36} strokeWidth={1.2} />,
        title: "Originality & Integrity",
        content: "Submissions must be original and unpublished. Plagiarism, self-plagiarism, data fabrication, or manipulation of citations is strictly prohibited. All manuscripts undergo rigorous AI-assisted and editorial screening.",
    },
    {
        icon: <ScrollText size={36} strokeWidth={1.2} />,
        title: "Exclusive Submission",
        content: "Manuscripts must be submitted exclusively to the JSM Journal. Simultaneous submission to other journals is not permitted until a formal rejection decision has been communicated.",
    },
    {
        icon: <Users size={36} strokeWidth={1.2} />,
        title: "Authorship & Contribution",
        content: "Authorship is limited to those who made substantial scholarly contributions. Honorary or ghost authorship is strictly forbidden. All funding sources and contributors must be acknowledged.",
    },
    {
        icon: <Eye size={36} strokeWidth={1.2} />,
        title: "Transparency & Disclosure",
        content: "Authors, editors, and reviewers must disclose any financial, professional, or personal conflicts of interest that could influence the research outcomes or editorial judgment.",
    },
    {
        icon: <Scale size={36} strokeWidth={1.2} />,
        title: "Fair & Independent Review",
        content: "We follow a hybrid double-anonymous review system. Decisions are based solely on academic merit, reasoning, and relevance, without bias regarding the author's identity, background, or affiliation.",
    },
    {
        icon: <Lock size={36} strokeWidth={1.2} />,
        title: "Confidentiality",
        content: "All submissions, reviewer identities, and editorial correspondence are strictly confidential. Privileged information obtained during review cannot be used for personal advantage.",
    },
    {
        icon: <AlertTriangle size={36} strokeWidth={1.2} />,
        title: "Retractions & Corrections",
        content: "If ethical misconduct is confirmed, we will issue corrections, expressions of concern, or retractions. Authors are obligated to cooperate fully with any ethical investigations.",
    },
    {
        icon: <Cpu size={36} strokeWidth={1.2} />,
        title: "AI Usage Policy",
        content: "The use of AI tools for drafting or editing must be clearly disclosed. AI cannot be listed as an author, and using AI to generate fake citations or data constitutes academic fraud.",
    },
];

export default function EthicsStatement() {

    // --- SCROLL FIX ---
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="ethics-wrapper">

            {/* 1. HERO HEADER */}
            <header className="ethics-header">
                <h1>Publication Ethics & Malpractice Statement</h1>
                <p className="ethics-subtitle">
                    Upholding the highest standards of integrity in legal and scientific scholarship
                </p>
            </header>

            <div className="ethics-container">

                {/* 2. INTRO BOX */}
                <section className="ethics-intro-box glass-panel">
                    <div className="intro-icon"><Gavel size={46} strokeWidth={1.2} className="gavel-icon" /></div>
                    <p>
                        The <strong>JSM Journal of Law and Applied Sciences</strong> is committed to uncompromised academic excellence. Our policies are strictly aligned with the
                        <strong> Committee on Publication Ethics (COPE)</strong> core practices. All authors,
                        reviewers, and editors are expected to adhere to these binding ethical commitments.
                    </p>
                </section>

                {/* 3. COMMITMENTS GRID (FLIPCARDS) */}
                <div className="ethics-grid">
                    {ethicsCommitments.map((item, index) => (
                        <div key={index} className="flip-card ethics-flip-card">
                            <div className="flip-card-inner">

                                {/* Front Face */}
                                <div className="flip-card-front card-panel sub-glass-panel">
                                    <div className="ethics-icon-badge">{item.icon}</div>
                                    <h3>{item.title}</h3>
                                    <span className="flip-indicator">Hover to reveal</span>
                                </div>

                                {/* Back Face */}
                                <div className="flip-card-back card-panel outlined-red-panel">
                                    <h4>{item.title}</h4>
                                    <p>{item.content}</p>
                                </div>

                            </div>
                        </div>
                    ))}
                </div>

                {/* 4. FINAL AFFIRMATION (Footer) */}
                <footer className="ethics-footer glass-panel">
                    <p>
                        By submitting a manuscript, authors affirm that they have read and agree to this
                        <strong> Ethics Statement</strong>, accepting full responsibility for the legality,
                        originality, and integrity of their work.
                    </p>
                </footer>

            </div>
        </div>
    );
}