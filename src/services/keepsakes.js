
import { supabase } from "../config/supabaseClient";

// Supabase → React
function mapKeepsake(row) {
    return {
        date: row.date,
        photoPath: row.photo_path,
        photoCaption: row.photo_caption,
        songUrl: row.song_url,
        canonEvent: row.canon_event,
        colorMood: row.color_mood
    };
}

// React → Supabase
function mapKeepsakeToDB(data) {
    const dbFields = {};

    if (data.photoPath !== undefined)
        dbFields.photo_path = data.photoPath;

    if (data.photoCaption !== undefined)
        dbFields.photo_caption = data.photoCaption;

    if (data.songUrl !== undefined)
        dbFields.song_url = data.songUrl;

    if (data.canonEvent !== undefined)
        dbFields.canon_event = data.canonEvent;

    if (data.colorMood !== undefined)
        dbFields.color_mood = data.colorMood;

    return dbFields;
}


// 1. Get all keepsakes
export async function getKeepsakes() {
    const { data, error } = await supabase
        .from("keepsakes")
        .select("*");

    if (error) throw error;

    const keepsakes = {};

    data.forEach(row => {
        keepsakes[row.date] = mapKeepsake(row);
    });

    return keepsakes;
}


// 2. Insert or update a keepsake
export async function upsertKeepsakeRow(userId, dateKey, data) {
    const { data: savedRow, error } = await supabase
        .from("keepsakes")
        .upsert({
            user_id: userId,
            date: dateKey,
            ...mapKeepsakeToDB(data),
            updated_at: new Date().toISOString()
        }, {
            onConflict: "user_id,date"
        })
        .select()
        .single();

    if (error) throw error;

    return mapKeepsake(savedRow);
}


// 3. Get all sticky notes
export async function getStickyNotes() {
    const { data, error } = await supabase
        .from("sticky_notes")
        .select("*");

    if (error) throw error;

    const notes = {};

    data.forEach(row => {
        notes[row.month_key] = row.note_text;
    });

    return notes;
}


// 4. Insert or update a sticky note
export async function upsertStickyNote(userId, monthKey, noteText) {
    const { data, error } = await supabase
        .from("sticky_notes")
        .upsert({
            user_id: userId,
            month_key: monthKey,
            note_text: noteText,
            updated_at: new Date().toISOString()
        }, {
            onConflict: "user_id,month_key"
        })
        .select()
        .single();

    if (error) throw error;

    return data;
}
