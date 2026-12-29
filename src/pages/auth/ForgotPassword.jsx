import { useState } from "react";
import { Link } from "react-router-dom";

import { MdEmail } from "react-icons/md";

import "./ForgotPassword.css";
import { supabase } from "../../config/supabaseClient";

function getForgotErrorMessage(error) {
    const msg = error?.message?.toLowerCase() || "";

    if (msg.includes("invalid") && msg.includes("email")) {
        return "Please enter a valid email address.";
    }
    if (msg.includes("rate limit") || msg.includes("too many")) {
        return "Too many reset requests. Please wait a few minutes and try again.";
    }
    return error?.message || "Could not send reset email. Please try again.";
}

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function handleChange(e) {
        setEmail(e.target.value);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            setError("Please enter your email address.");
            return;
        }

        setError("");
        setMessage("");
        setSubmitting(true);

        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
            trimmedEmail,
            {
                redirectTo: `${window.location.origin}/reset-password`,
            }
        );

        setSubmitting(false);

        if (resetError) {
            setError(getForgotErrorMessage(resetError));
            return;
        }

        setMessage(
            "If an account exists with this email, password reset instructions have been sent."
        );
    }

    return (
        <div className="forgot-password-container">
            <h1>Forgot Password?</h1>

            <span>
                Remember your password? <Link to="/login">Login here</Link>
            </span>

            <form onSubmit={handleSubmit} className="forgot-password-form">
                <div className="input-box">
                    <input
                        type="email"
                        name="email"
                        placeholder="email"
                        value={email}
                        onChange={handleChange}
                        required
                    />

                    <MdEmail className="input-icon" />
                </div>

                {error && <p className="error-message">{error}</p>}
                {message && <p className="success-message">{message}</p>}

                <button type="submit" disabled={submitting}>
                    {submitting ? "Sending..." : "Reset Password"}
                </button>
            </form>
        </div>
    );
};

export default ForgotPassword;