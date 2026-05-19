import React, { useEffect } from "react";
import { BookOpen, Printer, CreditCard, ShieldCheck, AlertCircle, CheckCircle } from "lucide-react";
import "../styles/PublicationPrintPolicy.css";

const costBreakdown = [
    { service: "Article Processing Charge (APC)", detail: "Online publication, DOI, open access hosting", amount: "₹1,200" },
    { service: "Optional Hardbound Print Volume", detail: "Physical book, certificate, priority dispatch", amount: "+₹400" },
];

const printInclusions = [
    "Premium hardbound multidisciplinary volume",
    "Secure packaging and priority postal dispatch",
    "Official Certificate of Publication (hard copy)",
];

const apcInclusions = [
    "Rigorous double-anonymous peer review",
    "Professional formatting and citation verification",
    "DOI assignment and permanent archival",
    "Immediate worldwide open access — no paywalls",
];

export default function PublicationPrintPolicy() {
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
        <div className="ppp-wrapper">

            <header className="ppp-header">
                <div className="ppp-eyebrow">Fees & Distribution</div>
                <h1>Publication & Print <em>Policy</em></h1>
                <p className="ppp-subtitle">
                    Transparent Article Processing Charges and optional print distribution for JSM Journal.
                </p>
                <div className="ppp-header-rule" />
            </header>

            <div className="ppp-container">

                {/* APC CARD */}
                <section className="ppp-section">
                    <div className="ppp-section-label">
                        <BookOpen size={14} strokeWidth={1.5} />
                        Online Publication
                    </div>
                    <div className="ppp-policy-card">
                        <div className="ppp-card-header">
                            <div className="ppp-card-icon"><BookOpen size={20} strokeWidth={1.5} /></div>
                            <div>
                                <h2>Article Processing Charge</h2>
                                <p>One-time fee covering the full publication lifecycle.</p>
                            </div>
                            <div className="ppp-badge ppp-badge-primary">₹1,200</div>
                        </div>
                        <div className="ppp-card-body">
                            <p>
                                To maintain the highest standards of double-blind peer review, professional typesetting, and uninterrupted global open-access hosting, JSM Journal requires a one-time Article Processing Charge upon formal acceptance. This charge is payable <strong>only after an acceptance letter is issued</strong> — it is never required during submission or review.
                            </p>
                            <div className="ppp-inclusions">
                                {apcInclusions.map((item, i) => (
                                    <div key={i} className="ppp-inclusion-row">
                                        <CheckCircle size={14} strokeWidth={2} />
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <div className="ppp-divider" />

                {/* PRINT POLICY */}
                <section className="ppp-section">
                    <div className="ppp-section-label">
                        <Printer size={14} strokeWidth={1.5} />
                        Optional Print
                    </div>
                    <div className="ppp-policy-card">
                        <div className="ppp-card-header">
                            <div className="ppp-card-icon"><Printer size={20} strokeWidth={1.5} /></div>
                            <div>
                                <h2>Hardbound Print Volume</h2>
                                <p>An optional physical distribution service for accepted authors.</p>
                            </div>
                            <div className="ppp-badge ppp-badge-secondary">Optional</div>
                        </div>
                        <div className="ppp-card-body">
                            <p>
                                Authors whose manuscripts have been formally accepted may request a <strong>hardbound print volume</strong> of the issue. This is a supplementary service — it does not affect editorial decisions, indexing, or the open-access availability of your article.
                            </p>
                            <div className="ppp-cost-print-grid">
                                {/* Cost Breakdown */}
                                <div className="ppp-sub-card">
                                    <div className="ppp-sub-icon"><CreditCard size={16} strokeWidth={1.5} /></div>
                                    <h4>Fee Structure</h4>
                                    <div className="ppp-cost-list">
                                        {costBreakdown.map((item, i) => (
                                            <div key={i} className="ppp-cost-row">
                                                <div>
                                                    <span className="ppp-cost-service">{item.service}</span>
                                                    <span className="ppp-cost-detail">{item.detail}</span>
                                                </div>
                                                <strong className="ppp-cost-amount">{item.amount}</strong>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {/* Inclusions */}
                                <div className="ppp-sub-card">
                                    <div className="ppp-sub-icon"><ShieldCheck size={16} strokeWidth={1.5} /></div>
                                    <h4>Print Package Includes</h4>
                                    <div className="ppp-inclusions">
                                        {printInclusions.map((item, i) => (
                                            <div key={i} className="ppp-inclusion-row">
                                                <CheckCircle size={14} strokeWidth={2} />
                                                <span>{item}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="ppp-note">Payment details shared securely only upon acceptance.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="ppp-divider" />

                {/* ETHICS NOTICE */}
                <div className="ppp-ethics-block">
                    <div className="ppp-ethics-icon"><AlertCircle size={18} strokeWidth={1.5} /></div>
                    <div>
                        <h4>Ethics Notice</h4>
                        <p>
                            Payment of the Article Processing Charge or requesting a print copy does <strong>not</strong> influence the editorial decision in any manner. All manuscripts are evaluated strictly on academic merit. Peer reviewers are entirely blind to an author's financial or print intentions, and this information is never shared with the review panel.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}