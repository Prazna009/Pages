import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useEntries } from "../../context/EntriesContext.jsx";
import { MOODS } from "../../constants/moods";
import { formatDisplayDate } from "../../utils/dates";
import starFilled from "../images/star-filled.png";
import starEmpty from "../images/star-empty.png";
import lockEntry from "../images/lock-entry.png";
import unlockEntry from "../images/unlock-entry.png";
import deleteIcon from "../images/delete-entry.png";
import "./EntryView.css";

function EntryView() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { entries, loading, error, editEntry, removeEntry } = useEntries();

    const [deleting, setDeleting] = useState(false);

    if (loading) {
        return (
            <main className="entry-view-page">
                <p className="entry-view-state">Loading entry...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="entry-view-page">
                <p className="entry-view-state">{error}</p>
            </main>
        );
    }

    const entry = entries.find((item) => item.id === id);

    if (!entry) {
        return (
            <main className="entry-view-page">
                <div className="entry-view-missing">
                    <h2>Entry not found</h2>
                    <p>It may have been deleted or the link is incorrect.</p>
                    <button
                        type="button"
                        className="view-back-btn"
                        onClick={() => navigate("/all-entries")}
                    >
                        ← Back to All Entries
                    </button>
                </div>
            </main>
        );
    }

    const moodInfo = MOODS.find((m) => m.key === entry.mood);
    const wordCount = entry.content?.trim()
        ? entry.content.trim().split(/\s+/).length
        : 0;

    async function handleToggleFavorite() {
        await editEntry(entry.id, { isFavorite: !entry.isFavorite });
    }

    async function handleTogglePrivate() {
        await editEntry(entry.id, { isPrivate: !entry.isPrivate });
    }

    async function handleDelete() {
        const confirmed = window.confirm("Delete this entry permanently?");
        if (!confirmed) return;

        try {
            setDeleting(true);
            await removeEntry(entry.id);
            navigate("/all-entries");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <main className="entry-view-page">
            <article className="entry-view-card">

                {/* Top Action Bar */}
                <div className="entry-view-topbar">
                    <button
                        type="button"
                        className="view-back-btn"
                        onClick={() => navigate("/all-entries")}
                    >
                        ← All Entries
                    </button>

                    <div className="entry-view-actions">
                        <button
                            type="button"
                            className="icon-btn"
                            onClick={handleToggleFavorite}
                            aria-pressed={entry.isFavorite}
                            aria-label={entry.isFavorite ? "Remove from favorites" : "Add to favorites"}
                            title={entry.isFavorite ? "Remove from favorites" : "Add to favorites"}
                        >
                            <img
                                src={entry.isFavorite ? starFilled : starEmpty}
                                alt="favorite icon"
                                className="view-icon"
                            />
                        </button>

                        <button
                            type="button"
                            className="icon-btn"
                            onClick={handleTogglePrivate}
                            aria-pressed={entry.isPrivate}
                            aria-label={entry.isPrivate ? "Make public" : "Make private"}
                            title={entry.isPrivate ? "Private entry" : "Make private"}
                        >
                            <img
                                src={entry.isPrivate ? lockEntry : unlockEntry}
                                alt="privacy icon"
                                className="view-icon"
                            />
                        </button>

                        <button
                            type="button"
                            className="view-edit-btn"
                            onClick={() => navigate(`/entries/${entry.id}/edit`)}
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            className="icon-btn delete-btn"
                            onClick={handleDelete}
                            disabled={deleting}
                            aria-label="Delete entry"
                            title="Delete entry"
                        >
                            <img
                                src={deleteIcon}
                                alt="delete icon"
                                className="view-icon"
                            />
                        </button>
                    </div>
                </div>

                {/* Entry Header */}
                <header className="entry-view-header">
                    <h1 className="entry-view-title">
                        {entry.title || "Untitled"}
                    </h1>

                    <div className="entry-view-meta">
                        <time dateTime={entry.entryDate}>
                            {formatDisplayDate(entry.entryDate)}
                        </time>
                        <span>·</span>
                        <span className="view-mood-pill">
                            {moodInfo && (
                                <span
                                    className="view-mood-dot"
                                    style={{ backgroundColor: moodInfo.color }}
                                />
                            )}
                            {moodInfo ? moodInfo.label : entry.mood}
                        </span>
                        <span>·</span>
                        <span>
                            {wordCount} {wordCount === 1 ? "word" : "words"}
                        </span>
                    </div>
                </header>

                {/* Entry Body (preserves line breaks from textarea) */}
                <div className="entry-view-body">
                    {entry.content}
                </div>

            </article>
        </main>
    );
}

export default EntryView;