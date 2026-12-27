
import { createContext, useContext, useEffect, useState } from "react";

import {
    getEntries,
    createEntry,
    updateEntry,
    deleteEntry
} from "../services/entries.js";

const EntriesContext = createContext(null);

export function EntriesProvider({ children }) {

    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load entries when the app opens
    useEffect(() => {

        async function loadEntries() {
            try {
                const data = await getEntries();

                setEntries(data);
                setError(null);
            }
            catch (err) {
                setError(err.message || "Failed to load entries");
            }
            finally {
                setLoading(false);
            }
        }

        loadEntries();

    }, []);

    // Add an entry
    async function addEntry(entryData) {
        const created = await createEntry(entryData);

        setEntries(prev => [created, ...prev]);

        return created;
    }

    // Edit an entry
    async function editEntry(id, updates) {
        const updated = await updateEntry(id, updates);

        setEntries(prev =>
            prev.map(entry =>
                entry.id === id ? updated : entry
            )
        );

        return updated;
    }

    // Remove an entry
    async function removeEntry(id) {
        await deleteEntry(id);

        setEntries(prev =>
            prev.filter(entry => entry.id !== id)
        );
    }

    // Clear in-memory entries (e.g. when deleting local account data)
    function clearEntries() {
        setEntries([]);
    }

    return (
        <EntriesContext.Provider
            value={{
                entries,
                loading,
                error,
                addEntry,
                editEntry,
                removeEntry,
                clearEntries
            }}
        >
            {children}
        </EntriesContext.Provider>
    );
}

// Custom hook
export function useEntries() {
    return useContext(EntriesContext);
}
