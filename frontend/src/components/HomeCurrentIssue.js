import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import "../styles/HomeCurrentIssue.css";

export default function HomeCurrentIssue() {
    const [latestArticles, setLatestArticles] = useState([]);
    const [journalSettings, setJournalSettings] = useState({ currentVolume: "01", currentIssue: "01" });

    useEffect(() => {
        const fetchHomepageCurrentIssue = async () => {
            try {
                // 1. Fetch Global Journal Settings
                const settingsRes = await fetch("http://localhost:5001/api/settings/journal");
                if (settingsRes.ok) {
                    const settingsData = await settingsRes.json();
                    setJournalSettings({
                        currentVolume: settingsData.currentVolume || "01",
                        currentIssue: settingsData.currentIssue || "01"
                    });
                }

                // 2. Fetch all live submissions from the backend
                const subRes = await fetch("http://localhost:5001/api/submissions");
                if (!subRes.ok) throw new Error("Failed to fetch submissions");
                const allSubmissions = await subRes.json();

                // 3. Filter for actively published current issue articles
                const liveArticles = allSubmissions.filter(sub =>
                    sub.status === "Published" &&
                    (sub.publishCategory === "Current" || !sub.publishCategory)
                );

                if (liveArticles.length > 0) {
                    // Sort by newest first
                    const sorted = liveArticles.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

                    // Format data for the Homepage preview cards (grab the top 2 only)
                    const formatted = sorted.slice(0, 2).map(sub => ({
                        id: sub.id,
                        category: sub.keywords ? sub.keywords.split(',')[0].trim() : "Multidisciplinary",
                        title: sub.title,
                        fullName: sub.fullName
                    }));

                    setLatestArticles(formatted);
                } else {
                    setLatestArticles([]);
                }
            } catch (error) {
                console.error("Failed to load current issue for homepage:", error);
            }
        };

        fetchHomepageCurrentIssue();
    }, []);

    const currentYear = new Date().getFullYear();

    return (
        <div className="slide-content issue-content">

            <div className="issue-text">
                <h2>Volume {journalSettings.currentVolume}, Issue {journalSettings.currentIssue}</h2>
                <h3 className="edition-tag">{currentYear} Edition</h3>
                <p>
                    Explore our latest collection of groundbreaking research, featuring rigorous,
                    peer-reviewed scholarship bridging the gap between theoretical jurisprudence and applied sciences.
                </p>
                <Link to="/current-issue" className="primary-red-btn">
                    Browse Full Issue <ArrowRight size={18} strokeWidth={1.5} />
                </Link>
            </div>

            <div className="issue-visual">
                {latestArticles.length > 0 ? (
                    latestArticles.map((article) => (
                        <Link to={`/article/${article.id}`} key={article.id} className="mock-article glass-panel">
                            <span className="mock-tag">{article.category}</span>
                            <h4>{article.title}</h4>
                            <p>By {article.fullName}</p>
                        </Link>
                    ))
                ) : (
                    /* EMPTY STATE WHEN NO ARTICLES ARE PUBLISHED YET */
                    <div className="mock-article empty-state glass-panel">
                        <BookOpen size={28} className="empty-state-icon" strokeWidth={1.2} />
                        <span className="mock-tag">Call for Papers</span>
                        <h4>The current issue is actively compiling.</h4>
                        <p>We are currently reviewing submissions for the upcoming multidisciplinary Edition. Submit your manuscript today to be featured.</p>
                    </div>
                )}
            </div>

        </div>
    );
}