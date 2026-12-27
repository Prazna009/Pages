import React from "react";
import starFilled from "../images/star-filled.png";
import lockEntry from "../images/lock-entry.png";
import { MOODS } from "../../constants/moods";
import "./Entries.css";

function formatDate(isoDate) {
    if (!isoDate) {
        return { weekday: "", day: "", full: "" };
    }
    const d = new Date(isoDate + "T00:00");
    const weekday = d.toLocaleDateString("en-GB", { weekday: "short" });
    const day = d.getDate();
    const month = d.toLocaleDateString("en-GB", { month: "short" });
    const year = d.getFullYear();

    return {
        weekday,
        day,
        full: `${weekday}, ${day} ${month} ${year}`,
    };
}

function Entries({
    title,
    entryDate,
    mood,
    isFavorite,
    isPrivate,
    content,
    onClick,
}) {
    const { weekday, day, full } = formatDate(entryDate);
    const moodInfo = MOODS.find((m) => m.key === mood);

    const preview = isPrivate
        ? "Private entry"
        : content && content.length > 120
            ? `${content.slice(0, 120).trimEnd()}...`
            : content;

    return (
        <article className="entry-card" onClick={onClick}>
            <div className="date-badge">
                <span className="date-weekday">{weekday.toUpperCase()}</span>
                <span className="date-day">{day}</span>
            </div>

            <div className="card-content">
                <div className="card-top">
                    <h3 className="card-title">{title || "Untitled"}</h3>

                    <div className="card-icons">
                        {isFavorite && (
                            <img
                                src={starFilled}
                                alt="Favorite entry"
                                className="card-status-icon"
                            />
                        )}
                        {isPrivate && (
                            <img
                                src={lockEntry}
                                alt="Private entry"
                                className="card-status-icon"
                            />
                        )}
                    </div>
                </div>

                <div className="card-meta">
                    <time className="entry-full-date" dateTime={entryDate}>
                        {full}
                    </time>
                    <span>·</span>
                    <span className="mood-badge">
                        {moodInfo && (
                            <span
                                className="mood-dot"
                                style={{ backgroundColor: moodInfo.color }}
                            />
                        )}
                        {moodInfo ? moodInfo.label : mood}
                    </span>
                </div>

                <p className={`card-snippet ${isPrivate ? "private-preview" : ""}`}>
                    {preview}
                </p>
            </div>
        </article>
    );
}

export default Entries;