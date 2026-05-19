import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// Modular sections
import Hero from "./Hero";
import WhyChoose from "./WhyChoose";
import HomeCurrentIssue from "./HomeCurrentIssue";

import "../styles/Home.css";

export default function Home() {
    const containerRef = useRef(null);
    const [activeSlide, setActiveSlide] = useState(0);

    // --- SNAP SCROLL OBSERVER LOGIC ---
    useEffect(() => {
        if (containerRef.current) containerRef.current.scrollTop = 0;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveSlide(Number(entry.target.dataset.index));
                    }
                });
            },
            { threshold: 0.5 }
        );

        const slides = document.querySelectorAll(".slide-section");
        slides.forEach((slide) => observer.observe(slide));

        return () => observer.disconnect();
    }, []);

    const scrollToSlide = (index) => {
        const slides = document.querySelectorAll(".slide-section");
        if (slides[index]) {
            slides[index].scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <div className="home-slide-wrapper" ref={containerRef}>

            {/* DOT NAVIGATION */}
            <div className="slide-dots">
                {[0, 1, 2, 3].map((index) => (
                    <div
                        key={index}
                        className={`dot ${activeSlide === index ? "active" : ""}`}
                        onClick={() => scrollToSlide(index)}
                        aria-label={`Scroll to slide ${index + 1}`}
                    />
                ))}
            </div>

            {/* SLIDE 1: V3 HERO */}
            {/* Padding: 0 strips the default Home.css wrapper constraints, 
                allowing the Hero to breathe and establish the aesthetic. */}
            <section
                className="slide-section"
                data-index="0"
                style={{ padding: 0, display: 'block' }}
            >
                <Hero />
            </section>

            {/* SLIDE 2: CURRENT ISSUE */}
            <section className="slide-section" data-index="1">
                <HomeCurrentIssue />
            </section>

            {/* SLIDE 3: WHY CHOOSE */}
            <section className="slide-section" data-index="2">
                <WhyChoose />
            </section>

            {/* SLIDE 4: CTA & FOOTER */}
            <section className="slide-section cta-slide" data-index="3">
                <div className="cta-content">
                    <h2>Ready to Contribute?</h2>
                    <p>
                        We are currently accepting submissions for our upcoming interdisciplinary Edition.
                        Review our guidelines and submit your manuscript today.
                    </p>
                    <div className="cta-actions">
                        <Link to="/submission-guidelines" className="outline-btn">
                            Submission Guidelines
                        </Link>
                        <Link to="/submit" className="primary-hero-btn">
                            Submit Now <ArrowRight size={18} strokeWidth={1.5} />
                        </Link>
                    </div>
                </div>

                {/* SLIDE FOOTER */}
                <footer className="slide-footer">
                    <p>&copy; {new Date().getFullYear()} JSM Journal of Law and Applied Sciences. All rights reserved.</p>
                    <div className="footer-links">
                        <Link to="/about">About Us</Link>
                        <Link to="/peer-review-process">Peer Review</Link>
                        <Link to="/open-access">Open Access</Link>
                        <Link to="/ethics">Ethics Statement</Link>
                    </div>
                </footer>
            </section>

        </div>
    );
}