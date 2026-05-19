import React, { useEffect } from "react";
import {
    UserCheck, Users, FileText, CheckCircle,
    Shield, Search, Edit3, Award,
    Scale, Zap, BarChart, Handshake
} from "lucide-react";
import "../styles/PeerReviewProcess.css";

const roles = [
    { icon: <UserCheck strokeWidth={1.5} size={24} />, number: '01', title: "Managing Editor", desc: "Triages every incoming submission, assigns expert reviewers matched by specialism, and maintains timeline discipline across the review cycle." },
    { icon: <Users strokeWidth={1.5} size={24} />, number: '02', title: "Associate Editor", desc: "A subject-area specialist who synthesises peer reports, identifies methodological gaps, and issues a reasoned recommendation to the editorial board." },
    { icon: <Search strokeWidth={1.5} size={24} />, number: '03', title: "Peer Reviewer", desc: "An independent academic or practitioner who applies standardised scoring rubrics to assess originality, rigour, and interdisciplinary contribution." },
    { icon: <CheckCircle strokeWidth={1.5} size={24} />, number: '04', title: "Community Validator", desc: "An early-career researcher who verifies practical replication, clarity of exposition, and accessibility for a broader scholarly audience." },
    { icon: <Edit3 strokeWidth={1.5} size={24} />, number: '05', title: "Production Team", desc: "Responsible for professional copyediting, typesetting, citation verification, metadata assignment, and final proofing before publication." },
    { icon: <Shield strokeWidth={1.5} size={24} />, number: '06', title: "Ethics Officer", desc: "Independently manages conflicts of interest declarations, handles author appeals, and investigates any reported plagiarism or research misconduct." },
];

const workflow = [
    { step: 1, title: "Submission", desc: "Manuscript submitted via the online portal with all required documents." },
    { step: 2, title: "AI Screening", desc: "Automated Turnitin plagiarism check and formatting compliance verification." },
    { step: 3, title: "Editor Triage", desc: "Managing Editor assesses scope, novelty, and minimum quality threshold." },
    { step: 4, title: "Reviewer Assignment", desc: "Two or more anonymous experts selected by specialism and availability." },
    { step: 5, title: "Peer Review", desc: "Blind evaluation using standardised scoring rubrics over 4–6 weeks." },
    { step: 6, title: "Decision", desc: "Accept, Minor Revisions, Major Revisions, or Reject — with full rationale." },
    { step: 7, title: "Revision", desc: "Author submits a point-by-point response letter addressing reviewer feedback." },
    { step: 8, title: "Production", desc: "Accepted manuscript undergoes copyediting, typesetting, and DOI assignment." },
    { step: 9, title: "Publication", desc: "Article published online under open access terms with full metadata indexing." },
];

const standards = [
    { icon: <Scale strokeWidth={1.5} size={22} />, title: "Impartiality", desc: "Double-anonymous review ensures manuscripts are evaluated solely on academic merit, free from author identity or institutional bias." },
    { icon: <Zap strokeWidth={1.5} size={22} />, title: "Efficiency", desc: "AI-assisted screening and structured timelines significantly reduce wait times without compromising the rigour of expert evaluation." },
    { icon: <BarChart strokeWidth={1.5} size={22} />, title: "Consistency", desc: "Standardised scoring rubrics applied uniformly across all manuscripts ensure reproducible, comparable, and defensible editorial decisions." },
    { icon: <Handshake strokeWidth={1.5} size={22} />, title: "Community", desc: "Practical validation by emerging researchers strengthens the real-world applicability and accessibility of published interdisciplinary work." },
];

export default function PeerReviewProcessPage() {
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
        <div className="pr-wrapper">

            <header className="pr-header">
                <div className="pr-eyebrow">Editorial Process</div>
                <h1>Peer Review <em>Process</em></h1>
                <p className="pr-subtitle">
                    A rigorous, transparent, and interdisciplinary double-blind review system upholding the highest standards of academic integrity.
                </p>
                <div className="pr-header-rule" />
            </header>

            <div className="pr-container">

                {/* ROLES */}
                <section className="pr-section">
                    <div className="pr-section-label">Key Roles</div>
                    <div className="pr-section-heading">
                        <h2>Editorial <em>Team</em></h2>
                        <p>Six specialist roles collaborate to ensure every submission receives expert, impartial assessment.</p>
                    </div>
                    <div className="pr-roles-grid">
                        {roles.map((r, i) => (
                            <div key={i} className="pr-role-card">
                                <div className="prc-number">{r.number}</div>
                                <div className="prc-icon">{r.icon}</div>
                                <h4>{r.title}</h4>
                                <p>{r.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="pr-divider" />

                {/* WORKFLOW TIMELINE */}
                <section className="pr-section">
                    <div className="pr-section-label">Workflow</div>
                    <div className="pr-section-heading">
                        <h2>From Submission to <em>Publication</em></h2>
                        <p>Nine clearly defined stages from initial submission to global open-access publication.</p>
                    </div>
                    <div className="pr-timeline">
                        <div className="pr-timeline-line" />
                        {workflow.map((item) => (
                            <div key={item.step} className="pr-timeline-node">
                                <div className="pr-node-circle">
                                    <span>{item.step}</span>
                                </div>
                                <div className="pr-node-card">
                                    <h4>{item.title}</h4>
                                    <p>{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="pr-divider" />

                {/* STANDARDS */}
                <section className="pr-section">
                    <div className="pr-section-label">Our Standards</div>
                    <div className="pr-section-heading">
                        <h2>Publishing <em>Principles</em></h2>
                        <p>Four commitments that define the integrity of every peer review we conduct.</p>
                    </div>
                    <div className="pr-standards-grid">
                        {standards.map((s, i) => (
                            <div key={i} className="pr-standard-card">
                                <div className="prs-icon">{s.icon}</div>
                                <h4>{s.title}</h4>
                                <p>{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* COPE BADGE */}
                <div className="pr-cope-block">
                    <Award size={20} strokeWidth={1.5} />
                    <div>
                        <strong>COPE Compliant</strong>
                        <span>JSM Journal adheres strictly to the Committee on Publication Ethics guidelines across all editorial decisions.</span>
                    </div>
                </div>

            </div>
        </div>
    );
}