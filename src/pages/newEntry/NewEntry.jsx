import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useEntries } from "../../context/EntriesContext.jsx";
import { todayLocal } from "../../utils/dates";
import NewEntryEditor from "./NewEntryEditor.jsx";
import "./NewEntry.css";

const DRAFT_KEY = "pages_entry_draft";

function NewEntry() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const { entries, addEntry, editEntry, removeEntry } = useEntries();

    const isEditing = Boolean(id);
    const initialMood = searchParams.get("mood") || "calm";
    const initialDate = searchParams.get("date") || todayLocal();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [entryDate, setEntryDate] = useState(initialDate);
    const [mood, setMood] = useState(initialMood);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isPrivate, setIsPrivate] = useState(false);

    const [isDirty, setIsDirty] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [pendingDraft, setPendingDraft] = useState(null);

    // 1. Load existing entry in edit mode, or reset & check saved draft in new mode
    useEffect(() => {
        if (isEditing) {
            const existing = entries.find((entry) => entry.id === id);
            if (existing) {
                setTitle(existing.title || "");
                setContent(existing.content || "");
                setEntryDate(existing.entryDate || todayLocal());
                setMood(existing.mood || "calm");
                setIsFavorite(Boolean(existing.isFavorite));
                setIsPrivate(Boolean(existing.isPrivate));
                setIsDirty(false);
                setPendingDraft(null);
            }
            return;
        }

        setTitle("");
        setContent("");
        setEntryDate(initialDate);
        setMood(initialMood);
        setIsFavorite(false);
        setIsPrivate(false);
        setIsDirty(false);
        setError("");

        try {
            const raw = localStorage.getItem(DRAFT_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed.title?.trim() || parsed.content?.trim()) {
                    setPendingDraft(parsed);
                }
            }
        } catch {
            localStorage.removeItem(DRAFT_KEY);
        }
    }, [id, entries, isEditing, initialDate, initialMood]);

    // 2. Auto-save in-progress draft every 1.5 seconds (new entries only)
    useEffect(() => {
        if (isEditing || !isDirty) return;

        const timer = setTimeout(() => {
            const draft = { title, content, entryDate, mood, isFavorite, isPrivate };
            localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        }, 1500);

        return () => clearTimeout(timer);
    }, [isEditing, isDirty, title, content, entryDate, mood, isFavorite, isPrivate]);

    // 3. Warn before closing browser tab if there are unsaved changes
    useEffect(() => {
        function handleBeforeUnload(e) {
            if (!isDirty) return;
            e.preventDefault();
            e.returnValue = "";
        }

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isDirty]);

    function updateField(setter) {
        return (value) => {
            setter(value);
            setIsDirty(true);
            if (error) setError("");
        };
    }

    function handleRestoreDraft() {
        if (!pendingDraft) return;
        setTitle(pendingDraft.title || "");
        setContent(pendingDraft.content || "");
        setEntryDate(pendingDraft.entryDate || todayLocal());
        setMood(pendingDraft.mood || "calm");
        setIsFavorite(Boolean(pendingDraft.isFavorite));
        setIsPrivate(Boolean(pendingDraft.isPrivate));
        setIsDirty(true);
        setPendingDraft(null);
    }

    function handleDismissDraft() {
        localStorage.removeItem(DRAFT_KEY);
        setPendingDraft(null);
    }

    async function handleSave() {
        if (content.trim() === "") {
            setError("Please write something before saving.");
            return;
        }


        const payload = {
            title: title.trim() || "Untitled",
            content: content,
            entryDate: entryDate,
            mood: mood,
            isFavorite: isFavorite,
            isPrivate: isPrivate,
        };

        try {
            setSaving(true);
            setError("");

            if (isEditing) {
                await editEntry(id, payload);
            } else {
                await addEntry(payload);
                localStorage.removeItem(DRAFT_KEY);
            }

            setIsDirty(false);
            navigate("/all-entries");
        } catch (err) {
            setError(err.message || "Could not save entry.");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (isEditing) {
            const confirmed = window.confirm("Delete this entry permanently?");
            if (!confirmed) return;

            await removeEntry(id);
            setIsDirty(false);
            navigate("/all-entries");
            return;
        }

        const isEmpty = title.trim() === "" && content.trim() === "";
        if (isEmpty) return;

        const confirmed = window.confirm("Discard this entry?");
        if (!confirmed) return;

        setTitle("");
        setContent("");
        setEntryDate(todayLocal());
        setMood("calm");
        setIsFavorite(false);
        setIsPrivate(false);
        setIsDirty(false);
        localStorage.removeItem(DRAFT_KEY);
    }

    function handleBack() {
        if (isDirty && !window.confirm("You have unsaved changes. Leave anyway?")) {
            return;
        }
        navigate(-1);
    }

    return (
        <main className="new-entry">
            <NewEntryEditor
                title={title}
                content={content}
                entryDate={entryDate}
                mood={mood}
                isFavorite={isFavorite}
                isPrivate={isPrivate}
                isEditing={isEditing}
                isDirty={isDirty}
                saving={saving}
                error={error}
                hasPendingDraft={Boolean(pendingDraft)}
                onTitleChange={updateField(setTitle)}
                onContentChange={updateField(setContent)}
                onDateChange={updateField(setEntryDate)}
                onMoodChange={updateField(setMood)}
                onToggleFavorite={() => updateField(setIsFavorite)(!isFavorite)}
                onTogglePrivate={() => updateField(setIsPrivate)(!isPrivate)}
                onSave={handleSave}
                onDelete={handleDelete}
                onBack={handleBack}
                onRestoreDraft={handleRestoreDraft}
                onDismissDraft={handleDismissDraft}
            />
        </main>
    );
}

export default NewEntry;