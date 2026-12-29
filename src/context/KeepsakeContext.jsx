import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import {
    WRITING_FONT_MAP,
    WRITING_FONTS,
    CALM_SWATCHES,
    getCalmSwatch,
} from '../constants/preferences.js';

import { useAuth } from './AuthContext.jsx';

import {
    getKeepsakes,
    upsertKeepsakeRow,
    getStickyNotes,
    upsertStickyNote,
} from '../services/keepsakes.js';

import {
    getOrCreateProfile,
    updateProfile,
} from '../services/profiles.js';

import {
    getSignedUrl,
    getSignedUrls,
    removeMedia,
    resizeImageToBlob,
    uploadJournalImage,
} from '../services/storage.js';


/* --------------------------------------------------
   1. DEMO POLAROID ART (local preview only)
-------------------------------------------------- */

function makePolaroidArt({ bgTop, bgBottom, accent, hill1, hill2, shape }) {
    const shapes = {
        coffee: `
            <rect x="82" y="96" width="76" height="62" rx="14" fill="#FCFBF7" stroke="#5A5045" stroke-width="3"/>
            <path d="M158 110c18 0 18 28 0 28" fill="none" stroke="#5A5045" stroke-width="3" stroke-linecap="round"/>
            <ellipse cx="120" cy="96" rx="36" ry="7" fill="#A07855"/>
            <path d="M104 78c-4-10 4-14 0-22M122 74c-4-10 4-14 0-22M138 78c-4-10 4-14 0-22" fill="none" stroke="#F8F5EE" stroke-width="3" stroke-linecap="round"/>
            <ellipse cx="120" cy="166" rx="56" ry="8" fill="#E8DFD3"/>
        `,
        sunset: `
            <circle cx="120" cy="108" r="34" fill="#FFF3CF" opacity="0.95"/>
            <path d="M0 132 Q65 98 130 128 T240 118 L240 200 L0 200 Z" fill="${hill1}"/>
            <path d="M0 154 Q80 126 165 152 T240 144 L240 200 L0 200 Z" fill="${hill2}"/>
        `,
        books: `
            <rect x="48" y="132" width="144" height="24" rx="5" fill="#9DBBA0" stroke="#4D5E4E" stroke-width="2"/>
            <rect x="58" y="106" width="124" height="26" rx="5" fill="#F2B08F" stroke="#7A5645" stroke-width="2"/>
            <rect x="70" y="84" width="100" height="22" rx="5" fill="#F6D58E" stroke="#7D6838" stroke-width="2"/>
            <path d="M180 76c6-12 18-16 24-10-2 12-10 22-24 22z" fill="#6B8E6E"/>
            <line x1="180" y1="88" x2="180" y2="112" stroke="#6B8E6E" stroke-width="2.5"/>
        `,
        winter: `
            <circle cx="182" cy="52" r="18" fill="#FFF7DE" opacity="0.9"/>
            <circle cx="52" cy="44" r="3" fill="#FFF"/><circle cx="94" cy="30" r="2.5" fill="#FFF"/>
            <circle cx="132" cy="56" r="3" fill="#FFF"/><circle cx="66" cy="76" r="2" fill="#FFF"/>
            <circle cx="150" cy="84" r="2.5" fill="#FFF"/><circle cx="204" cy="96" r="2.5" fill="#FFF"/>
            <path d="M0 146 Q68 118 140 142 T240 132 L240 200 L0 200 Z" fill="#EDF3F8"/>
            <polygon points="82,138 98,98 114,138" fill="#6B8E6E"/>
            <polygon points="62,146 80,108 98,146" fill="#557A5B"/>
            <polygon points="154,142 168,110 182,142" fill="#7C9E82"/>
        `,
        cake: `
            <rect x="64" y="106" width="112" height="50" rx="8" fill="#FCFBF7" stroke="#6B5A50" stroke-width="2.5"/>
            <path d="M64 120c14 14 24-2 36 8s22-6 36 6 24-8 40-2" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round"/>
            <rect x="115" y="70" width="10" height="36" rx="3" fill="#F2B08F"/>
            <path d="M120 48c9 10 9 18 0 22-9-4-9-12 0-22z" fill="#F6D58E"/>
            <ellipse cx="120" cy="162" rx="74" ry="8" fill="#E3DAD0"/>
        `,
    };

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${bgTop}"/>
                    <stop offset="100%" stop-color="${bgBottom}"/>
                </linearGradient>
            </defs>
            <rect width="240" height="200" fill="url(#g)"/>
            ${shapes[shape] || ''}
        </svg>
    `.trim();

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}


/* --------------------------------------------------
   2. DEMO DATA & DEFAULTS
-------------------------------------------------- */

export const DEMO_KEEPSAKES = {
    '2026-12-02': {
        date: '2026-12-02',
        photo: makePolaroidArt({ bgTop: '#EFE4D6', bgBottom: '#DDD0BF', shape: 'coffee' }),
        photoCaption: 'Quiet chai before the city woke up',
        songUrl: '',
        canonEvent: '',
        colorMood: 'calm',
    },
    '2026-12-05': {
        date: '2026-12-05',
        photo: makePolaroidArt({ bgTop: '#F4C7AE', bgBottom: '#E69E82', hill1: '#A98A88', hill2: '#6B5C68', shape: 'sunset' }),
        photoCaption: 'Apricot sky from the terrace',
        songUrl: '',
        canonEvent: '',
        colorMood: 'excited',
    },
    '2026-12-08': {
        date: '2026-12-08',
        photo: '',
        photoCaption: '',
        songUrl: 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC',
        canonEvent: '',
        colorMood: '',
    },
    '2026-12-13': {
        date: '2026-12-13',
        photo: '',
        photoCaption: '',
        songUrl: '',
        canonEvent: 'Shipped the new Moodboard!',
        colorMood: 'excited',
    },
    '2026-12-16': {
        date: '2026-12-16',
        photo: makePolaroidArt({ bgTop: '#F2EFE6', bgBottom: '#E0E8DC', shape: 'books' }),
        photoCaption: 'Slow afternoon with my sketchbook',
        songUrl: 'https://open.spotify.com/track/7qiZfU4dY1lWllzX7mPBI3',
        canonEvent: '',
        colorMood: 'calm',
    },
    '2026-12-19': {
        date: '2026-12-19',
        photo: '',
        photoCaption: '',
        songUrl: '',
        canonEvent: 'Coffee & sketchbook downtown',
        colorMood: 'happy',
    },
    '2026-12-22': {
        date: '2026-12-22',
        photo: makePolaroidArt({ bgTop: '#95AEC9', bgBottom: '#C7D6E4', shape: 'winter' }),
        photoCaption: 'Longest night of the year',
        songUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
        canonEvent: '',
        colorMood: 'anxious',
    },
    '2026-12-24': {
        date: '2026-12-24',
        photo: makePolaroidArt({ bgTop: '#F8DFCC', bgBottom: '#EAC0AC', accent: '#F2B08F', shape: 'cake' }),
        photoCaption: 'Finished the router & baked cake',
        songUrl: '',
        canonEvent: 'Cozy Christmas Eve',
        colorMood: 'productive',
    },
    '2026-11-28': {
        date: '2026-11-28',
        photo: makePolaroidArt({ bgTop: '#EED2B5', bgBottom: '#D9A782', hill1: '#8F6A58', hill2: '#5B4942', shape: 'sunset' }),
        photoCaption: 'November dusk at the park',
        songUrl: '',
        canonEvent: '',
        colorMood: 'sad',
    },
};

export const DEMO_STICKY_NOTES = {
    '2026-12': 'Lucky to be here.\nSlow mornings, warm chai, quiet wins.',
    '2026-11': 'Golden leaves and softer expectations.',
};

export const DEFAULT_SETTINGS = {
    displayName: 'Prazna',
    photo: '',
    photoPath: '',
    theme: 'light',
    writingFont: 'serif',
    calmColor: CALM_SWATCHES[0].color,
    showPhotoSlot: true,
    showSongSlot: true,
    showCanonSlot: true,
    showWeekLabels: true,
    tiltPolaroids: true,
};

const SAVE_DEBOUNCE_MS = 500;


/* --------------------------------------------------
   3. CREATE CONTEXT & PROVIDER
-------------------------------------------------- */

const KeepsakeContext = createContext(null);

export function KeepsakeProvider({ children }) {
    const { user, loading: authLoading } = useAuth();

    const userId = user?.id ?? null;
    const userDisplayName = user?.user_metadata?.display_name || '';

    const [keepsakes, setKeepsakes] = useState({});
    const [stickyNotes, setStickyNotes] = useState({});
    const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Refs for debouncing & flushing pending saves
    const activeUserIdRef = useRef(userId);
    const keepsakeTimersRef = useRef({});
    const pendingKeepsakePatchesRef = useRef({});
    const stickyTimersRef = useRef({});
    const pendingStickyRef = useRef({});

    useEffect(() => {
        activeUserIdRef.current = userId;
    }, [userId]);

    // Discard pending timers without saving (used on logout / account deletion)
    const clearPendingTimers = useCallback(() => {
        Object.values(keepsakeTimersRef.current).forEach(clearTimeout);
        Object.values(stickyTimersRef.current).forEach(clearTimeout);
        keepsakeTimersRef.current = {};
        pendingKeepsakePatchesRef.current = {};
        stickyTimersRef.current = {};
        pendingStickyRef.current = {};
    }, []);

    // Persist a single keepsake patch; re-queue it if the request fails
    const saveKeepsakePatch = useCallback(async (targetUserId, dateKey, patch) => {
        try {
            await upsertKeepsakeRow(targetUserId, dateKey, patch);
            setError(null);
        } catch (err) {
            console.error('Error saving keepsake:', err);
            // Retain failed fields without overwriting any newer edits made since
            if (activeUserIdRef.current === targetUserId) {
                pendingKeepsakePatchesRef.current[dateKey] = {
                    ...patch,
                    ...(pendingKeepsakePatchesRef.current[dateKey] || {}),
                };
                setError(err);
            }
        }
    }, []);

    // Persist a single sticky note; re-queue it if the request fails
    const saveStickyNoteValue = useCallback(async (targetUserId, monthKey, text) => {
        try {
            await upsertStickyNote(targetUserId, monthKey, text);
            setError(null);
        } catch (err) {
            console.error('Error saving sticky note:', err);
            if (activeUserIdRef.current === targetUserId) {
                if (!(monthKey in pendingStickyRef.current)) {
                    pendingStickyRef.current[monthKey] = text;
                }
                setError(err);
            }
        }
    }, []);

    // Flush all pending debounced saves immediately
    const flushPendingSaves = useCallback(async () => {
        const targetUserId = activeUserIdRef.current;
        if (!targetUserId) {
            clearPendingTimers();
            return;
        }

        const keepsakeEntries = Object.entries(pendingKeepsakePatchesRef.current);
        const stickyEntries = Object.entries(pendingStickyRef.current);

        // Cancel timers and snapshot/clear pending queues before sending
        Object.values(keepsakeTimersRef.current).forEach(clearTimeout);
        Object.values(stickyTimersRef.current).forEach(clearTimeout);
        keepsakeTimersRef.current = {};
        stickyTimersRef.current = {};
        pendingKeepsakePatchesRef.current = {};
        pendingStickyRef.current = {};

        const tasks = [
            ...keepsakeEntries.map(([dateKey, patch]) =>
                saveKeepsakePatch(targetUserId, dateKey, patch)
            ),
            ...stickyEntries.map(([monthKey, text]) =>
                saveStickyNoteValue(targetUserId, monthKey, text)
            ),
        ];

        if (tasks.length > 0) {
            await Promise.all(tasks);
        }
    }, [clearPendingTimers, saveKeepsakePatch, saveStickyNoteValue]);

    // Flush pending saves when the tab closes or the provider unmounts
    useEffect(() => {
        const handleBeforeUnload = () => {
            flushPendingSaves();
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            flushPendingSaves();
        };
    }, [flushPendingSaves]);


    /* --------------------------------------------------
       4. LOAD DATA FROM SUPABASE
    -------------------------------------------------- */

    useEffect(() => {
        let cancelled = false;

        async function loadData() {
            if (authLoading) return;

            // User signed out: discard queued saves from the previous session
            if (!userId) {
                clearPendingTimers();
                setKeepsakes({});
                setStickyNotes({});
                setSettings({ ...DEFAULT_SETTINGS });
                setLoading(false);
                setError(null);
                return;
            }

            clearPendingTimers();
            setLoading(true);
            setError(null);
            setKeepsakes({});
            setStickyNotes({});
            setSettings({ ...DEFAULT_SETTINGS });

            try {
                const [profileData, keepsakesData, stickyNotesData] =
                    await Promise.all([
                        getOrCreateProfile({
                            id: userId,
                            user_metadata: { display_name: userDisplayName },
                        }),
                        getKeepsakes(),
                        getStickyNotes(),
                    ]);

                if (cancelled) return;

                // Batch-fetch signed URLs for avatar and keepsake photos in one call
                const avatarPath = profileData?.photoPath || '';
                const keepsakePaths = Object.values(keepsakesData)
                    .map((item) => item.photoPath)
                    .filter(Boolean);

                let signedUrlMap = {};
                const allPaths = [avatarPath, ...keepsakePaths].filter(Boolean);
                if (allPaths.length > 0) {
                    try {
                        signedUrlMap = await getSignedUrls(allPaths);
                    } catch (mediaErr) {
                        console.error('Error loading media URLs:', mediaErr);
                    }
                }

                if (cancelled) return;

                setSettings({
                    ...DEFAULT_SETTINGS,
                    ...profileData,
                    photo: avatarPath ? signedUrlMap[avatarPath] || '' : '',
                });

                const keepsakesWithPhoto = Object.fromEntries(
                    Object.entries(keepsakesData).map(([dateKey, item]) => [
                        dateKey,
                        {
                            ...item,
                            photo: item.photoPath ? signedUrlMap[item.photoPath] || '' : '',
                        },
                    ])
                );

                setKeepsakes(keepsakesWithPhoto);
                setStickyNotes(stickyNotesData);
            } catch (err) {
                if (!cancelled) {
                    console.error('Error loading keepsake data:', err);
                    setError(err);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadData();

        return () => {
            cancelled = true;
        };
    }, [userId, userDisplayName, authLoading, clearPendingTimers]);


    /* --------------------------------------------------
       5. UPDATE A KEEPSAKE (debounced save)
    -------------------------------------------------- */

    const upsertKeepsake = useCallback((dateKey, patch) => {
        setKeepsakes((prev) => {
            const existing = prev[dateKey] || {
                date: dateKey,
                photo: '',
                photoPath: '',
                photoCaption: '',
                songUrl: '',
                canonEvent: '',
                colorMood: '',
            };

            return {
                ...prev,
                [dateKey]: {
                    ...existing,
                    ...patch,
                    date: dateKey,
                },
            };
        });

        if (!userId) return;

        // Only send database-supported fields (skip temporary `photo` signed URL)
        const dbPatch = {};
        if (patch.photoPath !== undefined) dbPatch.photoPath = patch.photoPath;
        if (patch.photoCaption !== undefined) dbPatch.photoCaption = patch.photoCaption;
        if (patch.songUrl !== undefined) dbPatch.songUrl = patch.songUrl;
        if (patch.canonEvent !== undefined) dbPatch.canonEvent = patch.canonEvent;
        if (patch.colorMood !== undefined) dbPatch.colorMood = patch.colorMood;

        if (Object.keys(dbPatch).length === 0) return;

        pendingKeepsakePatchesRef.current[dateKey] = {
            ...(pendingKeepsakePatchesRef.current[dateKey] || {}),
            ...dbPatch,
        };

        clearTimeout(keepsakeTimersRef.current[dateKey]);

        keepsakeTimersRef.current[dateKey] = setTimeout(() => {
            const mergedPatch = pendingKeepsakePatchesRef.current[dateKey];
            delete pendingKeepsakePatchesRef.current[dateKey];
            delete keepsakeTimersRef.current[dateKey];

            saveKeepsakePatch(userId, dateKey, mergedPatch);
        }, SAVE_DEBOUNCE_MS);
    }, [userId, saveKeepsakePatch]);


    /* --------------------------------------------------
       6. UPDATE A STICKY NOTE (debounced save)
    -------------------------------------------------- */

    const updateStickyNote = useCallback((monthKey, text) => {
        setStickyNotes((prev) => ({
            ...prev,
            [monthKey]: text,
        }));

        if (!userId) return;

        pendingStickyRef.current[monthKey] = text;

        clearTimeout(stickyTimersRef.current[monthKey]);

        stickyTimersRef.current[monthKey] = setTimeout(() => {
            const latestText = pendingStickyRef.current[monthKey];
            delete pendingStickyRef.current[monthKey];
            delete stickyTimersRef.current[monthKey];

            saveStickyNoteValue(userId, monthKey, latestText);
        }, SAVE_DEBOUNCE_MS);
    }, [userId, saveStickyNoteValue]);


    /* --------------------------------------------------
       7. UPDATE PROFILE SETTINGS (immediate save)
    -------------------------------------------------- */

    const updateSettings = useCallback((patch) => {
        setSettings((prev) => ({
            ...prev,
            ...patch,
        }));

        const profileUpdates = {};

        if (patch.displayName !== undefined) profileUpdates.displayName = patch.displayName;
        if (patch.photoPath !== undefined) profileUpdates.photoPath = patch.photoPath;
        if (patch.theme !== undefined) profileUpdates.theme = patch.theme;
        if (patch.writingFont !== undefined) profileUpdates.writingFont = patch.writingFont;
        if (patch.calmColor !== undefined) profileUpdates.calmColor = patch.calmColor;
        if (patch.tiltPolaroids !== undefined) profileUpdates.tiltPolaroids = patch.tiltPolaroids;

        if (userId && Object.keys(profileUpdates).length > 0) {
            updateProfile(userId, profileUpdates).catch((err) => {
                console.error('Error updating profile:', err);
                setError(err);
            });
        }
    }, [userId]);


    /* --------------------------------------------------
       7b. STORAGE PHOTO HELPERS
    -------------------------------------------------- */

    const uploadProfilePhoto = useCallback(async (file) => {
        if (!userId) throw new Error('You must be signed in to upload a photo.');
        const blob = await resizeImageToBlob(file, 160, 0.82, true);
        const path = `${userId}/avatar.jpg`;
        await uploadJournalImage(path, blob);
        const signedUrl = await getSignedUrl(path);
        const cacheBustedUrl = `${signedUrl}&t=${Date.now()}`;

        setSettings((prev) => ({
            ...prev,
            photoPath: path,
            photo: cacheBustedUrl,
        }));

        await updateProfile(userId, { photoPath: path });
        return cacheBustedUrl;
    }, [userId]);

    const removeProfilePhoto = useCallback(async () => {
        if (!userId) return;
        const currentPath = settings.photoPath;
        if (currentPath) {
            await removeMedia(currentPath);
        }
        setSettings((prev) => ({
            ...prev,
            photoPath: '',
            photo: '',
        }));
        await updateProfile(userId, { photoPath: '' });
    }, [userId, settings.photoPath]);

    const uploadKeepsakePhoto = useCallback(async (dateKey, file) => {
        if (!userId) throw new Error('You must be signed in to upload a photo.');
        const blob = await resizeImageToBlob(file, 1000, 0.82, false);
        const path = `${userId}/keepsakes/${dateKey}.jpg`;
        await uploadJournalImage(path, blob);
        const signedUrl = await getSignedUrl(path);
        const cacheBustedUrl = `${signedUrl}&t=${Date.now()}`;

        setKeepsakes((prev) => {
            const existing = prev[dateKey] || {
                date: dateKey,
                photo: '',
                photoPath: '',
                photoCaption: '',
                songUrl: '',
                canonEvent: '',
                colorMood: '',
            };
            return {
                ...prev,
                [dateKey]: {
                    ...existing,
                    photoPath: path,
                    photo: cacheBustedUrl,
                },
            };
        });

        await upsertKeepsakeRow(userId, dateKey, { photoPath: path });
        return cacheBustedUrl;
    }, [userId]);

    const removeKeepsakePhoto = useCallback(async (dateKey) => {
        if (!userId) return;
        const currentPath = keepsakes[dateKey]?.photoPath;
        if (currentPath) {
            await removeMedia(currentPath);
        }
        setKeepsakes((prev) => {
            const existing = prev[dateKey];
            if (!existing) return prev;
            return {
                ...prev,
                [dateKey]: {
                    ...existing,
                    photoPath: '',
                    photo: '',
                    photoCaption: '',
                },
            };
        });
        await upsertKeepsakeRow(userId, dateKey, { photoPath: '', photoCaption: '' });
    }, [userId, keepsakes]);


    /* --------------------------------------------------
       8. LOCAL / IN-MEMORY HELPERS (do NOT modify Supabase)
    -------------------------------------------------- */

    // Local preview only — does not insert demo rows into Supabase
    const restoreDemoKeepsakes = useCallback(() => {
        clearPendingTimers();
        setKeepsakes(DEMO_KEEPSAKES);
        setStickyNotes(DEMO_STICKY_NOTES);
    }, [clearPendingTimers]);

    // Clears in-memory state only (Supabase deletion happens via account delete / Edge Function)
    const clearKeepsakes = useCallback(() => {
        clearPendingTimers();
        setKeepsakes({});
        setStickyNotes({});
    }, [clearPendingTimers]);

    // Clears legacy localStorage keys and resets in-memory state
    const resetAllLocalData = useCallback(() => {
        clearPendingTimers();
        try {
            localStorage.removeItem('pages_keepsakes');
            localStorage.removeItem('pages_sticky_notes');
            localStorage.removeItem('pages_settings');
            localStorage.removeItem('pages_entry_draft');
            localStorage.removeItem('pages_entries');
        } catch (err) {
            console.error('Error clearing old local data:', err);
        }

        setKeepsakes({});
        setStickyNotes({});
        setSettings({ ...DEFAULT_SETTINGS });
    }, [clearPendingTimers]);


    /* --------------------------------------------------
       9. APPLY THEME, WRITING FONT & CALM COLOUR
    -------------------------------------------------- */

    useEffect(() => {
        const root = document.documentElement;
        const font = WRITING_FONT_MAP[settings.writingFont] || WRITING_FONTS[0];
        const calm = getCalmSwatch(settings.calmColor);

        root.style.setProperty('--font-writing', font.stack);
        root.style.setProperty('--calm-color', calm.color);
        root.style.setProperty('--calm-soft', calm.soft);
        root.style.setProperty('--calm-bar', calm.bar);

        const media = window.matchMedia('(prefers-color-scheme: dark)');

        const applyTheme = () => {
            const resolved =
                settings.theme === 'system'
                    ? media.matches
                        ? 'dark'
                        : 'light'
                    : settings.theme === 'dark'
                        ? 'dark'
                        : 'light';

            root.dataset.theme = resolved;
        };

        applyTheme();

        if (settings.theme === 'system') {
            media.addEventListener('change', applyTheme);
            return () => media.removeEventListener('change', applyTheme);
        }
    }, [settings.theme, settings.writingFont, settings.calmColor]);


    return (
        <KeepsakeContext.Provider
            value={{
                keepsakes,
                stickyNotes,
                settings,
                loading,
                error,
                upsertKeepsake,
                updateStickyNote,
                updateSettings,
                uploadProfilePhoto,
                removeProfilePhoto,
                uploadKeepsakePhoto,
                removeKeepsakePhoto,
                flushPendingSaves,
                restoreDemoKeepsakes,
                clearKeepsakes,
                resetAllLocalData,
            }}
        >
            {children}
        </KeepsakeContext.Provider>
    );
}

export function useKeepsakes() {
    return useContext(KeepsakeContext);
}