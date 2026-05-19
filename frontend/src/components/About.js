import React, { useEffect } from 'react';
import { Globe, Award, BookOpen, Eye, CheckCircle, Shield } from "lucide-react";
import '../styles/About.css';

export default function About() {
    useEffect(() => {
        // Just scroll to top on mount. We removed the overflow overrides 
        // to let the strict 100vh CSS handle the lock.
        window.scrollTo(0, 0);
    }, []);

    const journalDetails = [
        { label: 'Subject Area', value: 'Law & Sciences' },
        { label: 'Plagiarism Limit', value: 'Up to 15%' },
        { label: 'Review Process', value: 'Double-Blind' },
        { label: 'Frequency', value: 'Quarterly' },
        { label: 'Accessibility', value: 'Gold OA' },
        { label: 'Screening', value: 'Turnitin' },
    ];

    const objectives = [
        {
            icon: Globe,
            number: '01',
            title: 'Interdisciplinary Research',
            description: 'Advancing scholarship that bridges traditional legal frameworks with scientific frontiers.',
        },
        {
            icon: Award,
            number: '02',
            title: 'Theory Meets Practice',
            description: 'Publishing work that moves beyond pure academia, delivering actionable insights for policy.',
        },
        {
            icon: BookOpen,
            number: '03',
            title: 'Gold Open Access',
            description: 'Committed to knowledge without barriers. Every article is freely accessible globally.',
        },
        {
            icon: Eye,
            number: '04',
            title: 'Global Discourse',
            description: 'Drawing perspectives from diverse jurisdictions for comparative legal and scientific debate.',
        },
        {
            icon: CheckCircle,
            number: '05',
            title: 'Emerging Voices',
            description: 'Providing structured mentorship and publication pathways for early-career researchers.',
        },
        {
            icon: Shield,
            number: '06',
            title: 'Publication Integrity',
            description: 'Strictly upholding global ethical standards ensuring every work is original and credible.',
        },
    ];

    return (
        <div className="about-page-wrapper">
            <div className="about-container">

                {/* HERO */}
                <header className="about-header">
                    <div className="about-eyebrow">Established Journal</div>
                    <h1>
                        Where <em>Law</em> Meets<br />
                        Applied Science
                    </h1>
                    <p className="about-subtitle">
                        JSM is a rigorously peer-reviewed, gold open-access journal dedicated to the intersection of legal scholarship and technological advancement.
                    </p>
                    <div className="header-rule" />
                </header>

                {/* PUBLICATION DETAILS STRIP */}
                <div className="section-label">Publication Details</div>
                <div className="journal-details-strip">
                    {journalDetails.map((detail, i) => (
                        <div key={i} className="detail-cell">
                            <span className="detail-label">{detail.label}</span>
                            <span className="detail-value">{detail.value}</span>
                        </div>
                    ))}
                </div>

                {/* OBJECTIVES */}
                <section className="objectives-section">
                    <div className="section-heading-block">
                        <div className="section-label">Mission</div>
                        <h2>Our Core <em>Objectives</em></h2>
                        <p>Six founding principles guiding every editorial decision.</p>
                    </div>

                    <div className="objectives-grid">
                        {objectives.map((obj, i) => {
                            const Icon = obj.icon;
                            return (
                                <div key={i} className="obj-card">
                                    <div className="obj-card-number">{obj.number}</div>
                                    <Icon className="obj-icon" strokeWidth={1.5} />
                                    <h4>{obj.title}</h4>
                                    <p>{obj.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </section>

            </div>
        </div>
    );
}