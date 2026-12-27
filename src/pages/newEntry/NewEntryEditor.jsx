import React, { useState } from "react";
import "./NewEntryEditor.css";
import starFilled from "../images/star-filled.png";
import starEmpty from "../images/star-empty.png";
import lockEntry from "../images/lock-entry.png";
import unlockEntry from "../images/unlock-entry.png";
import deleteIcon from "../images/delete-entry.png";
import { MOODS } from "../../constants/moods";
import { WRITING_FONT_MAP, WRITING_FONTS } from "../../constants/preferences.js";
import { useKeepsakes } from "../../context/KeepsakeContext.jsx";
import { formatDisplayDate } from "../../utils/dates";

const MOOD_PROMPTS = {
    calm: "What brought this quiet steadiness into your day?",
    happy: "What made you smile or laugh today?",
    sad: "What was the source of your sadness today?",
    angry: "What triggered your anger today?",
    anxious: "What is weighing on your mind today?",
    productive: "What did you accomplish that you're proud of today?",
    tired: "What can you let go of tonight?",
};

function MoodIcon({ mood }) {
    if (mood === "calm") {
        return (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
        );
    }
    if (mood === "happy") {
        return (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" /><path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" /><path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
            </svg>
        );
    }
    if (mood === "tired") {
        return (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
            </svg>
        );
    }
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
            <path d="M16 14v6" /><path d="M8 14v6" /><path d="M12 16v6" />
        </svg>
    );
}

function NewEntryEditor({
    title,
    content,
    entryDate,
    mood,
    isFavorite,
    isPrivate,
    isEditing,
    isDirty,
    saving,
    error,
    hasPendingDraft,
    onTitleChange,
    onContentChange,
    onDateChange,
    onMoodChange,
    onToggleFavorite,
    onTogglePrivate,
    onSave,
    onDelete,
    onBack,
    onRestoreDraft,
    onDismissDraft,
}) {
    // UI-only states (temporary visual toggles, not saved data)
    const { settings } = useKeepsakes();
    const defaultFont = (WRITING_FONT_MAP[settings?.writingFont] || WRITING_FONTS[0]).stack;
    const [showToolbar, setShowToolbar] = useState(true);
    const [fontFamily, setFontFamily] = useState(defaultFont);
    const [fontSize, setFontSize] = useState("17px");
    const [prompt, setPrompt] = useState("");

    const starIcon = isFavorite ? starFilled : starEmpty;
    const lockIcon = isPrivate ? lockEntry : unlockEntry;

    const wordCount = content.trim()
        ? content.trim().split(/\s+/).length
        : 0;

    function handleShowPrompt() {
        setPrompt(MOOD_PROMPTS[mood] || MOOD_PROMPTS.calm);
    }

    function handleSelectMood(selectedKey) {
        onMoodChange(selectedKey);
        if (prompt) {
            setPrompt(MOOD_PROMPTS[selectedKey] || MOOD_PROMPTS.calm);
        }
    }

    return (
        <div className="new-entry-editor">
            <section className="entry-container">

                {/* Restore Draft Banner (only shown if a leftover draft was found) */}
                {hasPendingDraft && (
                    <div className="draft-banner">
                        <span>You have an unsaved draft. Restore it?</span>
                        <div className="draft-actions">
                            <button type="button" onClick={onRestoreDraft}>Restore</button>
                            <button type="button" onClick={onDismissDraft}>Discard</button>
                        </div>
                    </div>
                )}

                {/* 1. Entry Header: Back + Title (left) + Save, Star, Lock, Delete (right) */}
                <header className="entry-header">
                    <button
                        type="button"
                        className="pen-btn"
                        onClick={onBack}
                        title="Go back"
                    >
                        ←
                    </button>

                    <input
                        type="text"
                        className="entry-title-input"
                        placeholder="Entry Title"
                        aria-label="Entry Title"
                        value={title}
                        onChange={(e) => onTitleChange(e.target.value)}
                    />

                    <div className="header-actions">
                        <span className="save-status">
                            {saving ? "Saving..." : isDirty ? "Unsaved" : "Saved"}
                        </span>

                        <button
                            type="button"
                            onClick={onToggleFavorite}
                            aria-pressed={isFavorite}
                            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
                            className="icon-btn"
                        >
                            <img
                                src={starIcon}
                                alt={isFavorite ? "filled star icon" : "empty star icon"}
                                className="favorites-icon"
                            />
                        </button>

                        <button
                            type="button"
                            onClick={onTogglePrivate}
                            aria-pressed={isPrivate}
                            aria-label={isPrivate ? "Make entry public" : "Make entry private"}
                            title={isPrivate ? "Private entry" : "Make entry private"}
                            className="icon-btn"
                        >
                            <img
                                src={lockIcon}
                                alt={isPrivate ? "locked entry icon" : "unlocked entry icon"}
                                className="privates-icon"
                            />
                        </button>

                        <button
                            type="button"
                            onClick={onDelete}
                            aria-label="Delete entry"
                            title={isEditing ? "Delete entry" : "Discard entry"}
                            className="icon-btn delete-btn"
                        >
                            <img
                                src={deleteIcon}
                                alt="delete entry icon"
                                className="delete-icon"
                            />
                        </button>

                        <button
                            type="button"
                            onClick={onSave}
                            disabled={saving}
                            className="save-entry-btn"
                        >
                            {saving ? "Saving..." : isEditing ? "Update" : "Save"}
                        </button>
                    </div>
                </header>

                {/* 2. Single Date Row + Word Count + Prompt & Aa Toggle */}
                <div className="entry-toolbar">
                    <label className="date-picker-label">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span>{formatDisplayDate(entryDate)}</span>
                        <input
                            type="date"
                            className="date-native-input"
                            aria-label="Entry date"
                            value={entryDate}
                            onChange={(e) => {
                                if (e.target.value) onDateChange(e.target.value);
                            }}
                        />
                    </label>

                    <div className="toolbar-actions">
                        <span className="word-count">
                            {wordCount} {wordCount === 1 ? "word" : "words"}
                        </span>

                        <button
                            type="button"
                            className="pen-btn prompt-btn"
                            title="Mood-based writing prompt"
                            onClick={handleShowPrompt}
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                                <path d="M9 18h6" />
                                <path d="M10 22h4" />
                            </svg>
                            <span>Prompt</span>
                        </button>

                        <button
                            type="button"
                            className={`pen-btn aa-btn ${showToolbar ? "active" : ""}`}
                            aria-expanded={showToolbar}
                            title="Toggle formatting bar"
                            onClick={() => setShowToolbar((prev) => !prev)}
                        >
                            Aa
                        </button>
                    </div>
                </div>

                {/* 3. Mood Today Row */}
                <div className="mood-selector">
                    <span className="mood-label">Mood today:</span>

                    {MOODS.map((m) => (
                        <button
                            key={m.key}
                            type="button"
                            aria-label={`Select mood ${m.label}`}
                            className={`mood-stamp ${mood === m.key ? "selected" : ""}`}
                            onClick={() => handleSelectMood(m.key)}
                            style={
                                mood === m.key
                                    ? { borderColor: m.color, backgroundColor: `${m.color}18` }
                                    : undefined
                            }
                        >
                            <MoodIcon mood={m.key} />
                            <span>{m.label}</span>
                        </button>
                    ))}
                </div>

                {/* 4. Collapsible Toolbar (Font/Size work; rich text disabled for MVP) */}
                {showToolbar && (
                    <div className="formatting-toolbar" role="toolbar" aria-label="Text formatting">
                        <select
                            className="toolbar-select"
                            aria-label="Font family"
                            value={fontFamily}
                            onChange={(e) => setFontFamily(e.target.value)}
                        >
                            <option value={defaultFont}>Default ({(WRITING_FONT_MAP[settings?.writingFont] || WRITING_FONTS[0]).label})</option>
                            <option value="'Fraunces', Georgia, 'Palatino Linotype', serif">Serif</option>
                            <option value="'Nunito Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif">Clean Sans</option>
                            <option value="'Caveat', 'Bradley Hand', 'Segoe Print', cursive">Handwritten</option>
                        </select>

                        <select
                            className="toolbar-select"
                            aria-label="Font size"
                            value={fontSize}
                            onChange={(e) => setFontSize(e.target.value)}
                        >
                            <option value="15px">15</option>
                            <option value="17px">17</option>
                            <option value="19px">19</option>
                        </select>

                        <span className="toolbar-sep" />

                        <button type="button" className="pen-btn serif-tool" disabled title="Rich text coming after launch" style={{ fontWeight: 700, opacity: 0.45 }}>B</button>
                        <button type="button" className="pen-btn serif-tool" disabled title="Rich text coming after launch" style={{ fontStyle: "italic", opacity: 0.45 }}>I</button>
                        <button type="button" className="pen-btn serif-tool" disabled title="Rich text coming after launch" style={{ textDecoration: "underline", opacity: 0.45 }}>U</button>
                        <button type="button" className="pen-btn serif-tool" disabled title="Rich text coming after launch" style={{ textDecoration: "line-through", opacity: 0.45 }}>S</button>
                    </div>
                )}

                {/* Validation error message */}
                {error && <p className="editor-error">{error}</p>}

                {/* 5. Optional Prompt Banner */}
                {prompt && (
                    <div className="prompt-banner">
                        <span className="prompt-text">{prompt}</span>
                        <button type="button" className="prompt-hide" onClick={() => setPrompt("")}>
                            Hide
                        </button>
                    </div>
                )}

                {/* 6. Open Writing Area (Plain text textarea per MVP plan) */}
                <div className="writing-area">
                    <textarea
                        className="entry-textarea"
                        placeholder="Your entry here..."
                        aria-label="Journal entry content"
                        value={content}
                        onChange={(e) => onContentChange(e.target.value)}
                        style={{ fontFamily, fontSize }}
                    />
                </div>

            </section>
        </div>
    );
}

export default NewEntryEditor;