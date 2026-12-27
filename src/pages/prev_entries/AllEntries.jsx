import React, { useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Entries from "./Entries.jsx";
import { useEntries } from "../../context/EntriesContext.jsx";
import { MOODS } from "../../constants/moods";
import sampleEntries from "../../data/sampleEntries.js";
import "./AllEntries.css";

function formatMonthHeading(isoDate) {
    const d = new Date(isoDate + "T00:00");
    return d.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });
}

function groupByMonth(entries) {
    const groups = [];
    const seen = new Map();

    entries.forEach((entry) => {
        const month = formatMonthHeading(entry.entryDate);
        if (!seen.has(month)) {
            const group = { month, items: [] };
            seen.set(month, group);
            groups.push(group);
        }
        seen.get(month).items.push(entry);
    });

    return groups;
}

function AllEntries() {
    const navigate = useNavigate();
    const { entries, loading, error, addEntry } = useEntries();

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedMood, setSelectedMood] = useState("all");
    const [onlyStarred, setOnlyStarred] = useState(false);
    const [sortOrder, setSortOrder] = useState("newest");
    const [seeding, setSeeding] = useState(false);

    const sortedEntries = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        const filtered = entries.filter((entry) => {
            const matchesSearch =
                query === "" ||
                entry.title.toLowerCase().includes(query) ||
                (!entry.isPrivate && entry.content.toLowerCase().includes(query));
            const matchesMood =
                selectedMood === "all" || entry.mood === selectedMood;
            const matchesStarred = !onlyStarred || entry.isFavorite;

            return matchesSearch && matchesMood && matchesStarred;
        });

        return [...filtered].sort((a, b) => {
            return sortOrder === "newest"
                ? b.entryDate.localeCompare(a.entryDate)
                : a.entryDate.localeCompare(b.entryDate);
        });
    }, [entries, searchQuery, selectedMood, onlyStarred, sortOrder]);

    const monthGroups = useMemo(
        () => groupByMonth(sortedEntries),
        [sortedEntries]
    );

    async function handleLoadSampleData() {
        try {
            setSeeding(true);
            for (const item of sampleEntries) {
                await addEntry(item);
            }
        } finally {
            setSeeding(false);
        }
    }

    if (loading) {
        return (
            <main className="all-entries-page">
                <div className="all-entries-container">
                    <p className="entries-count">Loading entries...</p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="all-entries-page">
                <div className="all-entries-container">
                    <div className="empty-state">
                        <p className="empty-title">Could not load entries</p>
                        <p className="empty-subtitle">{error}</p>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="all-entries-page">
            <div className="all-entries-container">

                {/* Top Header */}
                <header className="entries-header">
                    <div>
                        <h1 className="entries-title">All Entries</h1>
                        <p className="entries-count">
                            Showing {sortedEntries.length}{" "}
                            {sortedEntries.length === 1 ? "entry" : "entries"}
                        </p>
                    </div>

                    <NavLink to="/new-entry" className="new-entry-btn">
                        + New Entry
                    </NavLink>
                </header>

                {/* Search & Date Sort Row */}
                <div className="controls-row">
                    <div className="search-box">
                        <svg
                            className="search-icon"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search titles or entries..."
                            aria-label="Search entries"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery !== "" && (
                            <button
                                type="button"
                                className="clear-search-btn"
                                onClick={() => setSearchQuery("")}
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    <button
                        type="button"
                        className="sort-btn"
                        onClick={() =>
                            setSortOrder((prev) =>
                                prev === "newest" ? "oldest" : "newest"
                            )
                        }
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="m3 16 4 4 4-4" />
                            <path d="M7 20V4" />
                            <path d="m21 8-4-4-4 4" />
                            <path d="M17 4v16" />
                        </svg>
                        <span>
                            {sortOrder === "newest" ? "Newest first" : "Oldest first"}
                        </span>
                    </button>
                </div>

                {/* Mood Filter Chips + Starred Filter */}
                <div className="mood-filters">
                    <span className="mood-filter-label">Mood:</span>

                    <button
                        type="button"
                        className={`mood-pill ${selectedMood === "all" ? "active" : ""}`}
                        onClick={() => setSelectedMood("all")}
                    >
                        All
                    </button>

                    {MOODS.map((m) => (
                        <button
                            key={m.key}
                            type="button"
                            className={`mood-pill ${selectedMood === m.key ? "active" : ""}`}
                            onClick={() => setSelectedMood(m.key)}
                        >
                            {m.label}
                        </button>
                    ))}

                    <span className="filter-divider" />

                    <button
                        type="button"
                        className={`mood-pill ${onlyStarred ? "active" : ""}`}
                        onClick={() => setOnlyStarred((prev) => !prev)}
                    >
                        ★ Starred
                    </button>
                </div>

                {/* Entries List + Both Empty States */}
                <div className="entries-list">
                    {entries.length === 0 ? (
                        <div className="empty-state">
                            <p className="empty-title">No entries yet</p>
                            <p className="empty-subtitle">
                                Start your journal by writing your first entry.
                            </p>
                            <div className="empty-actions">
                                <NavLink to="/new-entry" className="new-entry-btn">
                                    Write first entry
                                </NavLink>
                                <button
                                    type="button"
                                    className="sample-seed-btn"
                                    onClick={handleLoadSampleData}
                                    disabled={seeding}
                                >
                                    {seeding ? "Loading..." : "Load sample entries"}
                                </button>
                            </div>
                        </div>
                    ) : sortedEntries.length === 0 ? (
                        <div className="empty-state">
                            <p className="empty-title">No entries match your search</p>
                            <p className="empty-subtitle">
                                Try clearing your search or choosing another mood filter.
                            </p>
                        </div>
                    ) : (
                        monthGroups.map((group) => (
                            <section key={group.month} className="month-section">
                                <h2 className="month-heading">{group.month}</h2>

                                <div className="month-cards">
                                    {group.items.map((entry) => (
                                        <Entries
                                            key={entry.id}
                                            title={entry.title}
                                            entryDate={entry.entryDate}
                                            mood={entry.mood}
                                            isFavorite={entry.isFavorite}
                                            isPrivate={entry.isPrivate}
                                            content={entry.content}
                                            onClick={() => navigate(`/entries/${entry.id}`)}
                                        />
                                    ))}
                                </div>
                            </section>
                        ))
                    )}
                </div>

            </div>
        </main>
    );
}

export default AllEntries;