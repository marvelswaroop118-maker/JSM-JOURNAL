import React, { useEffect } from "react";
import { FileUp, SearchCheck, Users, Edit3, CheckCircle, Clock, ShieldCheck, Award } from "lucide-react";
import "../styles/PublicationProcess.css";

const processSteps = [
    {
        number: '01',
        icon: <FileUp size={24} strokeWidth={1.5} />,
        title: "Manuscript Submission",
        description: "Authors submit their work via the online portal. Initial automated screening verifies formatting compliance, plagiarism threshold (AI-assisted Turnitin), and adherence to interdisciplinary ethical guidelines. Non-compliant submissions are returned without editorial review."
    },
    {
        number: '02',
        icon: <SearchCheck size={24} strokeWidth={1.5} />,
        title: "Editorial Assessment",
        description: "The Managing Editor evaluates the manuscript's scope, originality, and multidisciplinary suitability. Submissions that do not meet baseline academic quality criteria — regardless of topic — are desk rejected with a brief explanatory note within 48 hours."
    },
    {
        number: '03',
        icon: <Users size={24} strokeWidth={1.5} />,
        title: "Double-Blind Peer Review",
        description: "Manuscripts are assigned to two or more independent legal scholars and applied science experts. Reviewers assess methodological rigour, interdisciplinary contribution, and originality using standardised scoring rubrics — without knowledge of the author's identity or institution."
    },
    {
        number: '04',
        icon: <Edit3 size={24} strokeWidth={1.5} />,
        title: "Decision & Revision",
        description: "Authors receive a formal editorial decision: Accept, Minor Revisions, Major Revisions, or Reject — accompanied by consolidated peer feedback. Where revisions are required, a detailed point-by-point response letter is expected addressing each reviewer comment."
    },
    {
        number: '05',
        icon: <CheckCircle size={24} strokeWidth={1.5} />,
        title: "Production & Publication",
        description: "Accepted articles undergo professional copyediting, typesetting, citation verification, and final proofing. A DOI is assigned and the article is published online under open access terms, permanently archived, and submitted for indexing in global academic databases."
    },
];

const stats = [
    { icon: <Clock size={20} strokeWidth={1.5} />, value: "8–12 Weeks", label: "Average submission-to-decision turnaround" },
    { icon: <ShieldCheck size={20} strokeWidth={1.5} />, value: "Expert Review", label: "Evaluated by legal scholars and tech practitioners" },
    { icon: <Award size={20} strokeWidth={1.5} />, value: "Quality Assured", label: "Professional copyediting and citation verification" },
];

export default function PublicationProcessPage() {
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
        <div className="pp-wrapper">

            <header className="pp-header">
                <div className="pp-eyebrow">Editorial Workflow</div>
                <h1>Publication <em>Process</em></h1>
                <p className="pp-subtitle">
                    From submission to publication — a transparent, rigorous, and efficient five-stage workflow.
                </p>
                <div className="pp-header-rule" />
            </header>

            <div className="pp-container">

                {/* STATS STRIP */}
                <div className="pp-stats-strip">
                    {stats.map((s, i) => (
                        <div key={i} className="pp-stat-cell">
                            <div className="ppsc-icon">{s.icon}</div>
                            <span className="ppsc-value">{s.value}</span>
                            <span className="ppsc-label">{s.label}</span>
                        </div>
                    ))}
                </div>

                {/* PROCESS TIMELINE */}
                <div className="pp-section-label">Five-Stage Process</div>
                <div className="pp-timeline">
                    <div className="pp-timeline-track" />
                    {processSteps.map((step, index) => (
                        <div key={index} className={`pp-step ${index % 2 === 0 ? 'pp-step-left' : 'pp-step-right'}`}>
                            <div className="pp-step-node">
                                <div className="pp-node-dot">
                                    <div className="pp-node-icon">{step.icon}</div>
                                </div>
                            </div>
                            <div className="pp-step-card">
                                <div className="ppsc-num">{step.number}</div>
                                <h3>{step.title}</h3>
                                <p>{step.description}</p>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}