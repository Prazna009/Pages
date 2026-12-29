import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";

// 1. Create Context
const AuthContext = createContext(null);

// 2. Create Provider
export const AuthProvider = ({ children }) => {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if a user is already logged in when the app loads
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        // Listen for future auth changes (login, logout, token refresh)
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setLoading(false);
        });

        // Cleanup listener when component unmounts
        return () => subscription.unsubscribe();
    }, []);

    // Sign up function
    const signup = async (email, password, name) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { display_name: name },
            },
        });
        return { data, error };
    };

    // Login function
    const login = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        return { data, error };
    };

    // Logout function
    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        return { error };
    };

    // Derived values (never out of sync!)
    const user = session?.user ?? null;
    const isLoggedIn = Boolean(user);

    return (
        <AuthContext.Provider
            value={{ session, user, isLoggedIn, loading, signup, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// 3. Custom hook
export function useAuth() {
    return useContext(AuthContext);
}