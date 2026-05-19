import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit2, Trash2, Search, User, Briefcase, Upload, Check, X } from "lucide-react";
import Cropper from "react-easy-crop";
import "../../styles/admin/AdminEditorialBoard.css";

// ─── Image crop utility ───────────────────────────────────────────────────────
const createImage = (url) =>
    new Promise((resolve, reject) => {
        const img = new Image();
        img.addEventListener("load", () => resolve(img));
        img.addEventListener("error", reject);
        img.setAttribute("crossOrigin", "anonymous");
        img.src = url;
    });

const getCroppedImg = async (imageSrc, pixelCrop) => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, pixelCrop.width, pixelCrop.height);
    return canvas.toDataURL("image/jpeg", 0.9);
};

// ─── Default data ─────────────────────────────────────────────────────────────
const DEFAULT_MEMBER = {
    name: "", role: "Associate Editor", boardType: "Main Board",
    institution: "", email: "", linkedin: "", twitter: "", bio: "", image: "",
};

const DEFAULT_DATA = [
    {
        id: 1,
        name: "Dr. Jonathan Sterling", role: "Editor-in-Chief", boardType: "Main Board",
        institution: "Harvard Law School", email: "j.sterling@jsmjournal.com",
        linkedin: "", twitter: "", bio: "Expert in International Constitutional Law.", image: "",
    },
];

const ROLE_OPTIONS = [
    "Editor-in-Chief", "Senior Editor", "Associate Editor",
    "Peer Reviewer", "Student Editor", "Advisory Board",
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminEditorialBoard() {
    const [boardMembers, setBoardMembers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ ...DEFAULT_MEMBER });

    const [cropImageSrc, setCropImageSrc] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

    // ── Persist to localStorage ──
    useEffect(() => {
        const saved = localStorage.getItem("jsm_editorialBoard");
        setBoardMembers(saved ? JSON.parse(saved) : DEFAULT_DATA);
    }, []);

    useEffect(() => {
        if (boardMembers.length > 0) {
            localStorage.setItem("jsm_editorialBoard", JSON.stringify(boardMembers));
        } else {
            localStorage.removeItem("jsm_editorialBoard");
        }
    }, [boardMembers]);

    // ── Form handlers ──
    const handleInput = (e) => setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

    const onFileChange = (e) => {
        if (!e.target.files?.[0]) return;
        const reader = new FileReader();
        reader.onloadend = () => setCropImageSrc(reader.result);
        reader.readAsDataURL(e.target.files[0]);
        e.target.value = ""; // reset so same file can be re-selected
    };

    const onCropComplete = useCallback((_, pixels) => setCroppedAreaPixels(pixels), []);

    const applyCrop = async () => {
        try {
            const cropped = await getCroppedImg(cropImageSrc, croppedAreaPixels);
            setFormData((p) => ({ ...p, image: cropped }));
        } catch (e) {
            console.error("Crop failed", e);
        } finally {
            setCropImageSrc(null);
        }
    };

    // ── Modal open/close ──
    const openAdd = () => { setFormData({ ...DEFAULT_MEMBER }); setEditingId(null); setIsModalOpen(true); };
    const openEdit = (m) => { setFormData({ ...DEFAULT_MEMBER, ...m }); setEditingId(m.id); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setCropImageSrc(null); };

    const handleDelete = (id) => {
        if (window.confirm("Remove this board member? This cannot be undone.")) {
            setBoardMembers((p) => p.filter((m) => m.id !== id));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingId) {
            setBoardMembers((p) => p.map((m) => m.id === editingId ? { ...formData, id: editingId } : m));
        } else {
            setBoardMembers((p) => [...p, { ...formData, id: Date.now() }]);
        }
        closeModal();
    };

    const filtered = boardMembers.filter((m) =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.institution.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="board-wrapper">

            {/* HEADER */}
            <div className="board-header">
                <div>
                    <h1>Editorial Board</h1>
                    <p>Manage the multidisciplinary editorial team and their published profiles.</p>
                </div>
                <button className="admin-primary-btn" onClick={openAdd}>
                    <Plus size={16} /> Add Member
                </button>
            </div>

            {/* SEARCH */}
            <div className="board-search">
                <Search size={16} className="bsearch-icon" />
                <input
                    type="text"
                    placeholder="Search by name or institution…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="admin-input"
                />
            </div>

            {/* TABLE */}
            <div className="board-table-wrap glass-card">
                <table className="board-table">
                    <thead>
                        <tr>
                            <th>Member</th>
                            <th>Board & Role</th>
                            <th>Institution</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((m) => (
                            <tr key={m.id}>
                                <td>
                                    <div className="member-cell">
                                        {m.image
                                            ? <img src={m.image} alt={m.name} className="member-avatar" />
                                            : <div className="member-avatar-placeholder"><User size={18} /></div>
                                        }
                                        <div>
                                            <strong className="member-name">{m.name}</strong>
                                            <span className="member-email">{m.email}</span>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span className="board-type-label">
                                        {m.boardType === "Student Board" ? "Student Editorial Committee" : "Main Editorial Board"}
                                    </span>
                                    <span className={`role-badge role-${m.role.replace(/\s+/g, "-").toLowerCase()}`}>{m.role}</span>
                                </td>
                                <td>
                                    <span className="institution-cell">
                                        <Briefcase size={13} className="inst-icon" />{m.institution}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-cell">
                                        <button className="act-btn act-edit" onClick={() => openEdit(m)}><Edit2 size={15} /></button>
                                        <button className="act-btn act-del" onClick={() => handleDelete(m.id)}><Trash2 size={15} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={4} className="empty-row">
                                    <User size={36} /><p>No board members found.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* ADD / EDIT MODAL */}
            {isModalOpen && (
                <div className="board-modal-overlay">

                    {/* CROPPER */}
                    {cropImageSrc && (
                        <div className="cropper-overlay">
                            <div className="cropper-viewport">
                                <Cropper
                                    image={cropImageSrc} crop={crop} zoom={zoom}
                                    aspect={1} cropShape="round" showGrid={false}
                                    onCropChange={setCrop}
                                    onCropComplete={onCropComplete}
                                    onZoomChange={setZoom}
                                />
                            </div>
                            <div className="cropper-controls">
                                <input type="range" min={1} max={3} step={0.05} value={zoom}
                                    onChange={(e) => setZoom(Number(e.target.value))} className="zoom-slider" />
                                <div className="cropper-actions">
                                    <button type="button" className="cancel-btn" onClick={() => setCropImageSrc(null)}><X size={15} /> Cancel</button>
                                    <button type="button" className="admin-primary-btn" onClick={applyCrop}><Check size={15} /> Apply</button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="board-modal">
                        <div className="board-modal-header">
                            <h2>{editingId ? "Edit Member" : "Add Member"}</h2>
                            <button type="button" className="modal-close" onClick={closeModal}>×</button>
                        </div>

                        <form onSubmit={handleSubmit} className="board-form">

                            {/* Image upload */}
                            <div className="form-group">
                                <label>Profile Picture</label>
                                <div className="img-upload-row">
                                    {formData.image
                                        ? <img src={formData.image} alt="Preview" className="img-preview" />
                                        : <div className="img-placeholder"><User size={24} /></div>
                                    }
                                    <div className="upload-btns">
                                        <label className="upload-file-btn">
                                            <Upload size={13} /> Upload
                                            <input type="file" accept="image/*" onChange={onFileChange} style={{ display: "none" }} />
                                        </label>
                                        {formData.image && (
                                            <button type="button" className="remove-img-btn"
                                                onClick={() => setFormData((p) => ({ ...p, image: "" }))}>
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Full Name *</label>
                                <input required type="text" name="name" value={formData.name}
                                    onChange={handleInput} placeholder="Dr. Jane Doe" className="admin-input" />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Board Category</label>
                                    <select name="boardType" value={formData.boardType} onChange={handleInput} className="admin-input">
                                        <option value="Main Board">Main Editorial Board</option>
                                        <option value="Student Board">Student Editorial Committee</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Role</label>
                                    <select name="role" value={formData.role} onChange={handleInput} className="admin-input">
                                        {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Institution *</label>
                                    <input required type="text" name="institution" value={formData.institution}
                                        onChange={handleInput} placeholder="Yale Law School" className="admin-input" />
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input type="email" name="email" value={formData.email}
                                        onChange={handleInput} placeholder="jane@example.com" className="admin-input" />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>LinkedIn (optional)</label>
                                    <input type="url" name="linkedin" value={formData.linkedin}
                                        onChange={handleInput} placeholder="https://linkedin.com/in/…" className="admin-input" />
                                </div>
                                <div className="form-group">
                                    <label>X / Twitter (optional)</label>
                                    <input type="url" name="twitter" value={formData.twitter}
                                        onChange={handleInput} placeholder="https://x.com/…" className="admin-input" />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Short Bio (optional)</label>
                                <textarea name="bio" value={formData.bio} onChange={handleInput}
                                    rows={3} className="admin-input bio-textarea"
                                    placeholder="Brief academic background…" />
                            </div>

                            <div className="board-modal-footer">
                                <button type="button" className="cancel-btn" onClick={closeModal}>Cancel</button>
                                <button type="submit" className="admin-primary-btn submit-btn">
                                    {editingId ? "Save Changes" : "Add Member"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}