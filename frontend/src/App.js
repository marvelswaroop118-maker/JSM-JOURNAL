import { Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import PageTransition from "./components/PageTransition";
import Navbar from "./components/Navbar";
import Preloader from "./components/Preloader"; // <-- Imported Preloader

// --- Import the New Home Component ---
import Home from "./components/Home";

// --- Existing Static Components ---
import Footer from "./components/Footer";
import About from "./components/About";
import Submissionguidline from "./components/Submissionguidline";
import PeerReviewProcessPage from "./components/Peerreview";
import PublicationProcessPage from "./components/PublicationProcess";
import OpenAccessPolicyPage from "./components/OpenAccessPolicyPage";
import PublicationPrintPolicy from "./components/PublicationPrintPolicy";
import EthicsStatement from "./components/EthicsStatement";
import SubmitManuscript from "./components/SubmitManuscript";
import ComingSoon from "./components/ComingSoon";
import EditorialBoard from "./components/EditorialBoard";

// --- PUBLIC PUBLICATION PAGES (Fixed Import Paths) ---
import Archives from "./components/Archives";
import CurrentIssue from "./components/CurrentIssue";
import ArticleView from "./components/ArticleView";

// --- ADMIN & TRACKING COMPONENTS ---
import TrackManuscript from "./components/TrackManuscript";
import AdminPortal from "./components/admin/AdminPortal";

import { useEffect, useState } from "react";

function App() {
    const [isTabActive, setIsTabActive] = useState(true);
    const [showPreloader, setShowPreloader] = useState(true); // <-- Added Preloader State
    const location = useLocation();

    // --- CHECK FOR ADMIN ROUTE ---
    const isAdminRoute = location.pathname.startsWith('/admin');

    useEffect(() => {
        // 1. Disable Right Click
        const handleContextMenu = (e) => {
            e.preventDefault();
        };

        // 2. Disable Inspect Element and Developer Tools
        const handleKeyDown = (e) => {
            if (e.keyCode === 123) { e.preventDefault(); return false; } // F12
            if (e.ctrlKey && e.shiftKey && e.keyCode === 73) { e.preventDefault(); return false; } // Ctrl+Shift+I
            if (e.ctrlKey && e.shiftKey && e.keyCode === 74) { e.preventDefault(); return false; } // Ctrl+Shift+J
            if (e.ctrlKey && e.shiftKey && e.keyCode === 67) { e.preventDefault(); return false; } // Ctrl+Shift+C
            if (e.ctrlKey && e.keyCode === 85) { e.preventDefault(); return false; } // Ctrl+U
            if (e.ctrlKey && e.keyCode === 83) { e.preventDefault(); return false; } // Ctrl+S
        };

        // 3. Tab Switching Security (Pauses session when tab is hidden)
        const handleVisibilityChange = () => {
            if (document.hidden) {
                setIsTabActive(false);
            } else {
                setIsTabActive(true);
            }
        };

        const handleBlur = () => setIsTabActive(false);
        const handleFocus = () => setIsTabActive(true);

        document.addEventListener("contextmenu", handleContextMenu);
        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", handleBlur);
        window.addEventListener("focus", handleFocus);

        return () => {
            document.removeEventListener("contextmenu", handleContextMenu);
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", handleBlur);
            window.removeEventListener("focus", handleFocus);
        };
    }, []);

    return (
        <ThemeProvider>
            {/* INITIAL WEBSITE LOAD PRELOADER */}
            {showPreloader && (
                <Preloader onComplete={() => setShowPreloader(false)} />
            )}

            {/* JSM SECURITY OVERLAY FIX */}
            {!isTabActive && (
                <div style={{
                    height: '100vh',
                    width: '100vw',
                    background: '#050505',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontFamily: '"Playfair Display", serif',
                    zIndex: 99999, // Extremely high z-index to cover everything
                    position: 'fixed',
                    top: 0,
                    left: 0
                }}>
                    <h2 style={{ color: '#D32F2F', fontSize: '2.5rem', marginBottom: '10px', fontWeight: '700' }}>JSM Journal</h2>
                    <p style={{ fontFamily: 'Inter, sans-serif', color: '#b3b3b3', letterSpacing: '2px', textTransform: 'uppercase', fontSize: '0.9rem', fontWeight: '600' }}>Session Paused</p>
                </div>
            )}

            {/* Navbar visible on all pages EXCEPT Admin routes */}
            {!isAdminRoute && <Navbar />}

            <Routes>
                {/* --- HOME PAGE (Parallax) --- */}
                <Route path="/" element={<Home />} />

                {/* --- ADMIN & TRACKING ROUTES --- */}
                <Route
                    path="/admin"
                    element={
                        <PageTransition>
                            <AdminPortal />
                        </PageTransition>
                    }
                />
                <Route
                    path="/track"
                    element={
                        <PageTransition>
                            <TrackManuscript />
                        </PageTransition>
                    }
                />

                {/* --- PUBLICATION READING PAGES --- */}
                <Route
                    path="/article/:id"
                    element={
                        <PageTransition>
                            <ArticleView />
                        </PageTransition>
                    }
                />
                <Route
                    path="/current-issue"
                    element={
                        <PageTransition>
                            <CurrentIssue />
                        </PageTransition>
                    }
                />
                <Route
                    path="/archive"
                    element={
                        <PageTransition>
                            <Archives />
                        </PageTransition>
                    }
                />

                {/* --- STATIC PAGES --- */}
                <Route
                    path="/about"
                    element={
                        <PageTransition>
                            <About />
                        </PageTransition>
                    }
                />
                <Route
                    path="/submission-guidelines"
                    element={
                        <PageTransition>
                            <Submissionguidline />
                        </PageTransition>
                    }
                />
                <Route
                    path="/editorial-board"
                    element={
                        <PageTransition>
                            <EditorialBoard />
                        </PageTransition>
                    }
                />
                <Route
                    path="/peer-review-process"
                    element={
                        <PageTransition>
                            <PeerReviewProcessPage />
                        </PageTransition>
                    }
                />
                <Route
                    path="/publication-process"
                    element={
                        <PageTransition>
                            <PublicationProcessPage />
                        </PageTransition>
                    }
                />
                <Route
                    path="/open-access"
                    element={
                        <PageTransition>
                            <OpenAccessPolicyPage />
                        </PageTransition>
                    }
                />
                <Route
                    path="/publication-policy"
                    element={
                        <PageTransition>
                            <PublicationPrintPolicy />
                        </PageTransition>
                    }
                />
                <Route
                    path="/print-policy"
                    element={
                        <PageTransition>
                            <PublicationPrintPolicy />
                        </PageTransition>
                    }
                />
                <Route
                    path="/ethics"
                    element={
                        <PageTransition>
                            <EthicsStatement />
                        </PageTransition>
                    }
                />
                <Route
                    path="/submit"
                    element={
                        <PageTransition>
                            <SubmitManuscript />
                        </PageTransition>
                    }
                />
                <Route
                    path="/contact"
                    element={
                        <PageTransition>
                            <ComingSoon pageName="Contact Us" />
                        </PageTransition>
                    }
                />
                <Route
                    path="/privacy-policy"
                    element={
                        <PageTransition>
                            <ComingSoon pageName="Privacy Policy" />
                        </PageTransition>
                    }
                />
                <Route
                    path="/terms"
                    element={
                        <PageTransition>
                            <ComingSoon pageName="Terms & Conditions" />
                        </PageTransition>
                    }
                />
            </Routes>

            {/* Footer is HIDDEN on Home AND Admin routes */}
            {location.pathname !== "/" && !isAdminRoute && <Footer />}

        </ThemeProvider>
    );
}

export default App;