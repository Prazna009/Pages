
import { supabase } from "../config/supabaseClient";

// Convert Supabase snake_case data to React camelCase
function toAppEntry(row) {
    return {
        id: row.id,
        title: row.title,
        content: row.content,
        entryDate: row.entry_date,
        mood: row.mood,
        isFavorite: row.is_favorite,
        isPrivate: row.is_private,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
}

// Convert React camelCase data to Supabase snake_case
function toDbPayload(entry) {
    const payload = {};

    if (entry.title !== undefined)
        payload.title = entry.title;

    if (entry.content !== undefined)
        payload.content = entry.content;

    if (entry.entryDate !== undefined)
        payload.entry_date = entry.entryDate;

    if (entry.mood !== undefined)
        payload.mood = entry.mood;

    if (entry.isFavorite !== undefined)
        payload.is_favorite = entry.isFavorite;

    if (entry.isPrivate !== undefined)
        payload.is_private = entry.isPrivate;

    return payload;
}

// Get all entries
export async function getEntries() {
    const { data, error } = await supabase
        .from("entries")
        .select("*")
        .order("entry_date", { ascending: false })
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data.map(toAppEntry);
}

// Get an entry by ID
export async function getEntryById(id) {
    const { data, error } = await supabase
        .from("entries")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) throw error;

    return data ? toAppEntry(data) : null;
}

// Create a new entry
export async function createEntry(entry) {
    const dbRow = toDbPayload(entry);

    const { data, error } = await supabase
        .from("entries")
        .insert(dbRow)
        .select()
        .single();

    if (error) throw error;

    return toAppEntry(data);
}

// Update an existing entry
export async function updateEntry(id, updates) {
    const dbUpdates = {
        ...toDbPayload(updates),
        updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
        .from("entries")
        .update(dbUpdates)
        .eq("id", id)
        .select()
        .single();

    if (error) throw error;

    return toAppEntry(data);
}

// Delete an entry
export async function deleteEntry(id) {
    const { error } = await supabase
        .from("entries")
        .delete()
        .eq("id", id);

    if (error) throw error;
}
