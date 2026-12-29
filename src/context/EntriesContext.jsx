
import { createContext, useContext, useEffect, useState } from "react";

import { useAuth } from "./AuthContext.jsx";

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

    // Get the currently logged-in user
    const { user, loading: authLoading } = useAuth();

    const userId = user?.id ?? null;

    // Load entries whenever the logged-in user changes
    useEffect(() => {

        // Wait until Supabase finishes checking authentication
        if (authLoading) return;

        // If nobody is logged in, clear the entries
        if (!userId) {
            setEntries([]);
            setError(null);
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function loadEntries() {
            try {
                setLoading(true);
                setError(null);
                setEntries([]);

                const data = await getEntries();

                if (!cancelled) {
                    setEntries(data);
                }
            }
            catch (err) {
                if (!cancelled) {
                    setError(err.message || "Failed to load entries");
                }
            }
            finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadEntries();

        // Prevent an old request from updating the state
        return () => {
            cancelled = true;
        };

    }, [userId, authLoading]);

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

    // Clear in-memory entries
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
