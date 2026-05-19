import React, { useState, useEffect } from "react";
import { Linkedin, Twitter, Mail, Briefcase, Scale, Microchip, GraduationCap } from "lucide-react";
import "../styles/EditorialBoard.css";

export default function EditorialBoard() {
    const [boardMembers, setBoardMembers] = useState([]);

    useEffect(() => {
        window.scrollTo(0, 0);

        const savedBoard = localStorage.getItem("editorialBoard");
        if (savedBoard) {
            setBoardMembers(JSON.parse(savedBoard));
        } else {
            // Fallback Data updated for the multidisciplinary focus
            setBoardMembers([
                { id: 1, name: "Dr. Jonathan Sterling", role: "Editor-in-Chief", boardType: "Law Board", institution: "Harvard Law School", email: "j.sterling@jsmlas.com", linkedin: "", twitter: "", bio: "Expert in International Constitutional Law and Jurisprudence.", image: "" },
                { id: 2, name: "Dr. Elena Rostova", role: "Associate Editor", boardType: "Science Board", institution: "MIT", email: "e.rostova@jsmlas.com", linkedin: "", twitter: "", bio: "Specializes in Artificial Intelligence and algorithmic ethics.", image: "" }
            ]);
        }
    }, []);

    // --- SEPARATE THE BOARDS ---
    // Anyone from the old "Main Board" is defaulted to Law to prevent breaking legacy data.
    const lawMembers = boardMembers.filter(m => m.boardType === "Law Board" || m.boardType === "Main Board");
    const scienceMembers = boardMembers.filter(m => m.boardType === "Science Board" || m.boardType === "Applied Sciences Board");
    const studentMembers = boardMembers.filter(m => m.boardType === "Student Board");

    // Extract Chief Editors from across the main boards
    const chiefEditors = [...lawMembers, ...scienceMembers].filter(m => m.role === "Editor-in-Chief");

    // Filter out Chief Editors from the standard grids
    const standardLawMembers = lawMembers.filter(m => m.role !== "Editor-in-Chief");
    const standardScienceMembers = scienceMembers.filter(m => m.role !== "Editor-in-Chief");

    const getInitials = (name) => {
        const cleanName = name.replace(/^(Dr\.|Prof\.|Adv\.)\s+/i, '');
        return cleanName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    // --- DYNAMIC SOCIAL BUTTON RENDERER ---
    const renderSocials = (member) => {
        if (!member.email && !member.linkedin && !member.twitter) return null;

        return (
            <div className="ed-socials">
                {member.email && (
                    <a href={`mailto:${member.email}`} title={`Email ${member.name}`}>
                        <Mail size={18} strokeWidth={1.5} />
                    </a>
                )}
                {member.linkedin && (
                    <a href={member.linkedin} target="_blank" rel="noopener noreferrer" title="LinkedIn Profile">
                        <Linkedin size={18} strokeWidth={1.5} />
                    </a>
                )}
                {member.twitter && (
                    <a href={member.twitter} target="_blank" rel="noopener noreferrer" title="X / Twitter Profile">
                        <Twitter size={18} strokeWidth={1.5} />
                    </a>
                )}
            </div>
        );
    };

    const renderAvatar = (member, isChief) => {
        const avatarClass = `avatar-placeholder ${isChief ? 'chief-avatar' : 'member-avatar'}`;

        if (member.image) {
            return (
                <div className={`${avatarClass} has-image`}>
                    <img src={member.image} alt={member.name} className="board-real-img" />
                </div>
            );
        }

        return (
            <div className={avatarClass}>
                {getInitials(member.name)}
            </div>
        );
    };

    return (
        <div className="editorial-board-wrapper">
            <header className="ed-header">
                <h1>Editorial Board</h1>
                <p className="ed-subtitle">
                    Bridging rigorous legal scholarship with scientific advancement
                </p>
            </header>

            <div className="ed-container">

                {/* 1. CHIEF EDITORS (Cross-Disciplinary) */}
                {chiefEditors.length > 0 && (
                    <div className="chief-section">
                        {chiefEditors.map(chief => (
                            <div key={chief.id} className="glass-card chief-card">
                                {renderAvatar(chief, true)}
                                <div className="card-content">
                                    <h2>{chief.name}</h2>
                                    <h3>{chief.role}</h3>
                                    <div className="institution-tag">
                                        <Briefcase size={16} strokeWidth={1.5} className="tag-icon" /> {chief.institution}
                                    </div>
                                    <p>{chief.bio}</p>
                                    {renderSocials(chief)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 2. LAW & JURISPRUDENCE BOARD */}
                {standardLawMembers.length > 0 && (
                    <div className="board-section">
                        <div className="section-divider">
                            <Scale size={32} strokeWidth={1.5} className="section-icon" />
                            <h2>Law & Jurisprudence Board</h2>
                            <div className="divider-line"></div>
                        </div>

                        <div className="board-grid">
                            {standardLawMembers.map((member) => (
                                <div key={member.id} className="glass-card member-card">
                                    {renderAvatar(member, false)}
                                    <div className="card-content">
                                        <h2>{member.name}</h2>
                                        <h3>{member.role}</h3>
                                        <div className="institution-tag">
                                            <Briefcase size={14} strokeWidth={1.5} className="tag-icon" /> {member.institution}
                                        </div>
                                        <p>{member.bio}</p>
                                        {renderSocials(member)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 3. APPLIED SCIENCES BOARD */}
                {standardScienceMembers.length > 0 && (
                    <div className="board-section">
                        <div className="section-divider">
                            <Microchip size={32} strokeWidth={1.5} className="section-icon" />
                            <h2>Applied Sciences Board</h2>
                            <div className="divider-line"></div>
                        </div>

                        <div className="board-grid">
                            {standardScienceMembers.map((member) => (
                                <div key={member.id} className="glass-card member-card">
                                    {renderAvatar(member, false)}
                                    <div className="card-content">
                                        <h2>{member.name}</h2>
                                        <h3>{member.role}</h3>
                                        <div className="institution-tag">
                                            <Briefcase size={14} strokeWidth={1.5} className="tag-icon" /> {member.institution}
                                        </div>
                                        <p>{member.bio}</p>
                                        {renderSocials(member)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 4. STUDENT EDITORIAL COMMITTEE */}
                {studentMembers.length > 0 && (
                    <div className="board-section student-board-section">
                        <div className="section-divider">
                            <GraduationCap size={32} strokeWidth={1.5} className="section-icon" />
                            <h2>Student Editorial Committee</h2>
                            <div className="divider-line"></div>
                        </div>

                        <div className="board-grid">
                            {studentMembers.map((student) => (
                                <div key={student.id} className="glass-card member-card">
                                    {renderAvatar(student, false)}
                                    <div className="card-content">
                                        <h2>{student.name}</h2>
                                        <h3>{student.role}</h3>
                                        <div className="institution-tag">
                                            <Briefcase size={14} strokeWidth={1.5} className="tag-icon" /> {student.institution}
                                        </div>
                                        <p>{student.bio}</p>
                                        {renderSocials(student)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}