import React, { useState, useEffect } from "react";
import { BookOpen, Clock, Unlock, Target, Award, X } from "lucide-react";
import "../styles/WhyChoose.css";

const cardData = [
    {
        id: 1,
        title: "Peer Review",
        icon: <BookOpen size={28} strokeWidth={1.2} />,
        stat: "100%",
        sub: "Double-Blind",
        detail: "Our review process relies on double-anonymous evaluation by expert legal scholars and technologists. Every manuscript is judged solely on its academic merit and interdisciplinary value — free from author identity or institutional bias.",
    },
    {
        id: 2,
        title: "Efficiency",
        icon: <Clock size={28} strokeWidth={1.2} />,
        stat: "8–12",
        sub: "Weeks Avg.",
        detail: "We understand the importance of timely dissemination in law and applied sciences. Our streamlined review cycle delivers professional editorial decisions without compromising scholarly rigour.",
    },
    {
        id: 3,
        title: "Open Access",
        icon: <Unlock size={28} strokeWidth={1.2} />,
        stat: "Gold",
        sub: "Open Access",
        detail: "JSM Journal operates on a strict Gold Open Access model. All published articles are freely available immediately upon publication, removing financial barriers and maximising the citation potential of your work.",
    },
    {
        id: 4,
        title: "Author Support",
        icon: <Target size={28} strokeWidth={1.2} />,
        stat: "Full",
        sub: "Author Care",
        detail: "We provide comprehensive support from submission to publication — including DOI assignment, global indexing, professional formatting, AI-assisted plagiarism checks, and dedicated editorial assistance throughout.",
    },
    {
        id: 5,
        title: "Recognition",
        icon: <Award size={28} strokeWidth={1.2} />,
        stat: "Verified",
        sub: "Publication",
        detail: "Every published author receives an Official Certificate of Publication. Consistent, high-quality contributions are further recognised through academic awards and inclusion in our widely distributed archival volumes.",
    }
];

export default function WhyChoose() {
    const [activeCard, setActiveCard] = useState(null);

    useEffect(() => {
        if (activeCard) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [activeCard]);

    return (
        <section className="wc-section">
            <div className="wc-header">
                <div className="wc-section-label">Why Publish With Us</div>
                <h2>Five Reasons to Choose <em>JSM Journal</em></h2>
                <p>Excellence in law and applied sciences — measured by five core commitments.</p>
            </div>

            <div className="wc-cards-row">
                {cardData.map((card) => (
                    <div key={card.id} className="wc-card" onClick={() => setActiveCard(card)}>
                        <div className="wc-card-number">0{card.id}</div>
                        <div className="wc-card-icon">{card.icon}</div>
                        <h3>{card.title}</h3>
                        <div className="wc-card-stat">{card.stat}</div>
                        <p className="wc-card-sub">{card.sub}</p>
                        <div className="wc-card-cta">View Details →</div>
                    </div>
                ))}
            </div>

            {/* MODAL */}
            {activeCard && (
                <div className="wc-modal-overlay" onClick={() => setActiveCard(null)}>
                    <div className="wc-modal" onClick={(e) => e.stopPropagation()}>
                        <button className="wc-modal-close" onClick={() => setActiveCard(null)}>
                            <X size={20} strokeWidth={1.5} />
                        </button>
                        <div className="wc-modal-eyebrow">Editorial Commitment</div>
                        <div className="wc-modal-header">
                            <div className="wc-modal-icon">{activeCard.icon}</div>
                            <div>
                                <h2>{activeCard.title}</h2>
                                <div className="wc-modal-stat">{activeCard.stat} <span>{activeCard.sub}</span></div>
                            </div>
                        </div>
                        <div className="wc-modal-divider" />
                        <p className="wc-modal-body">{activeCard.detail}</p>
                        <div className="wc-modal-footer">
                            <span>JSM Journal of Law &amp; Applied Sciences</span>
                            <span className="wc-modal-seal">VERIFIED</span>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}