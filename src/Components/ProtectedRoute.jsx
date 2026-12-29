
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
    const { isLoggedIn, loading } = useAuth();

    // Wait for Supabase to finish checking the session
    if (loading) {
        return <div>Loading...</div>;
    }

    // Redirect only after authentication is checked
    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
