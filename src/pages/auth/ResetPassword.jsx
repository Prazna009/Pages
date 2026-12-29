import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import "./ResetPassword.css";
import { supabase } from "../../config/supabaseClient";

function getResetErrorMessage(error) {
    const msg = error?.message?.toLowerCase() || "";

    if (msg.includes("same password") || msg.includes("different from the old")) {
        return "New password must be different from your old password.";
    }
    if (msg.includes("weak") || msg.includes("characters") || msg.includes("length")) {
        return "Password is too weak. Use at least 6 characters (mix letters and numbers).";
    }
    if (msg.includes("session") || msg.includes("expired") || msg.includes("missing")) {
        return "Your reset link has expired. Please request a new one.";
    }
    return error?.message || "Could not update password. Please try again.";
}

const ResetPassword = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function handleChange(e) {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();

        const { password, confirmPassword } = formData;

        if (!password || !confirmPassword) {
            setError("Please fill in both fields.");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setError("");
        setMessage("");
        setSubmitting(true);

        const { error: updateError } = await supabase.auth.updateUser({
            password,
        });

        setSubmitting(false);

        if (updateError) {
            setError(getResetErrorMessage(updateError));
            return;
        }

        setMessage("Password updated successfully! Redirecting to login...");
        setTimeout(() => navigate("/login"), 1500);
    }

    return (
        <div className="reset-password-container">
            <h1>Reset Password</h1>

            <span>Enter your new password below</span>

            <form onSubmit={handleSubmit} className="reset-password-form">
                <div className="input-box">
                    <input
                        type="password"
                        name="password"
                        placeholder="new password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="input-box">
                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="confirm new password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                    />
                </div>

                {error && <p className="error-message">{error}</p>}
                {message && <p className="success-message">{message}</p>}

                <button type="submit" disabled={submitting}>
                    {submitting ? "Updating..." : "Reset Password"}
                </button>
            </form>

            <span>
                Remember your password? <Link to="/login">Back to Login</Link>
            </span>
        </div>
    );
};

export default ResetPassword;