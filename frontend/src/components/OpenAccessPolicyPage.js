import React, { useEffect } from 'react';
import { Globe, LockOpen, Share2, FileCheck, ShieldCheck, ArrowRight } from "lucide-react";
import '../styles/OpenAccessPolicy.css';

const benefitsData = [
    {
        icon: <Share2 size={28} strokeWidth={1.5} />,
        number: '01',
        title: "Global Visibility",
        desc: "Research reaches a worldwide audience the moment it is published — expanding readership, cross-disciplinary citation, and real-world policy influence without geographical restriction."
    },
    {
        icon: <LockOpen size={28} strokeWidth={1.5} />,
        number: '02',
        title: "Zero Barriers",
        desc: "Removes all financial and institutional access hurdles for researchers, legal practitioners, independent scholars, and policy makers in both developed and developing nations."
    },
    {
        icon: <FileCheck size={28} strokeWidth={1.5} />,
        number: '03',
        title: "Copyright Retained",
        desc: "Authors retain full copyright of their published work. The journal receives only a limited licence for first publication and broad, unrestricted distribution under open terms."
    },
    {
        icon: <ShieldCheck size={28} strokeWidth={1.5} />,
        number: '04',
        title: "Accelerated Impact",
        desc: "Immediate, unrestricted dissemination shortens the gap between research completion and real-world application, accelerating both academic discourse and technological adoption."
    }
];

export default function OpenAccessPolicyPage() {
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
        <div className="oa-wrapper">

            {/* HERO */}
            <header className="oa-header">
                <div className="oa-eyebrow">Editorial Policy</div>
                <h1>Open Access <em>Policy</em></h1>
                <p className="oa-subtitle">
                    Democratising interdisciplinary knowledge through immediate, unrestricted access to every article we publish.
                </p>
                <div className="oa-header-rule" />
            </header>

            <div className="oa-container">

                {/* CORE PRINCIPLE */}
                <section className="oa-section-block">
                    <div className="oa-section-label">Core Principle</div>
                    <div className="oa-prose-panel">
                        <div className="oa-prose-icon">
                            <Globe size={22} strokeWidth={1.5} />
                        </div>
                        <div className="oa-prose-body">
                            <h2>Full & Immediate Open Access</h2>
                            <p>
                                The <strong>JSM Journal of Law and Applied Sciences</strong> operates on an unconditional open access model. We hold that unrestricted access to scholarly research is not a convenience — it is a prerequisite for meaningful global knowledge exchange, innovation, and the equitable advancement of jurisprudence and society.
                            </p>
                            <p>
                                Every article is freely accessible online the moment it is published. There are no paywalls, subscription requirements, registration gates, or embargo periods. Any reader may read, download, copy, distribute, print, search, or link to the full text of any article without restriction.
                            </p>
                        </div>
                    </div>
                </section>

                <div className="oa-divider" />

                {/* BOAI DEFINITION */}
                <section className="oa-section-block">
                    <div className="oa-section-label">Formal Definition</div>
                    <div className="oa-prose-panel">
                        <div className="oa-prose-icon">
                            <FileCheck size={22} strokeWidth={1.5} />
                        </div>
                        <div className="oa-prose-body">
                            <h2>Defining Open Access</h2>
                            <p>
                                JSM Journal adheres to the definition established by the <strong>Budapest Open Access Initiative (BOAI)</strong> — the foundational international standard for open scholarly publishing. Under this definition, open access means the free availability of research on the public internet, permitting any user to read, download, copy, distribute, print, search, or link to the full texts of published articles without financial, legal, or technical barriers beyond those inherent to internet access itself.
                            </p>
                            <div className="oa-callout">
                                <ArrowRight size={14} strokeWidth={2} />
                                <p>
                                    The sole constraint on reproduction and distribution is to give authors control over the integrity of their work and the right to be properly acknowledged and cited.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="oa-divider" />

                {/* BENEFITS GRID */}
                <section className="oa-section-block">
                    <div className="oa-section-label">Why It Matters</div>
                    <div className="oa-section-heading">
                        <h2>The Case for <em>Open Access</em></h2>
                        <p>Four structural advantages that make open publishing the standard of modern scholarship.</p>
                    </div>
                    <div className="oa-benefits-grid">
                        {benefitsData.map((benefit, index) => (
                            <div key={index} className="oa-benefit-card">
                                <div className="obc-number">{benefit.number}</div>
                                <div className="obc-icon">{benefit.icon}</div>
                                <h4>{benefit.title}</h4>
                                <p>{benefit.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="oa-divider" />

                {/* LICENSE FOOTER */}
                <section className="oa-license-block">
                    <div className="oa-license-icon">
                        <LockOpen size={20} strokeWidth={1.5} />
                    </div>
                    <div className="oa-license-body">
                        <h3>Copyright & Licensing</h3>
                        <p>
                            All content published by JSM Journal of Law and Applied Sciences is entirely open access. Authors retain full copyright of their scholarly work and grant the journal the right of first publication. Readers are permitted to distribute, adapt, and build upon published materials, provided the original author and source are properly credited in accordance with standard academic citation practice.
                        </p>
                    </div>
                </section>

            </div>
        </div>
    );
}