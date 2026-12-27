
import { useState } from "react";
import { Link } from "react-router-dom";

import { MdEmail } from "react-icons/md";

import "./ForgotPassword.css";

const ForgotPassword = () => {

    // Store email
    const [email, setEmail] = useState("");

    // Store error and success messages
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Handle email changes
    function handleChange(e) {
        setEmail(e.target.value);
    }

    // Handle form submission
    function handleSubmit(e) {
        e.preventDefault();

        // Validate email
        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        setError("");
        setMessage("");

        // Password reset logic will go here.
        // Later, connect this to Supabase.

        console.log("Password reset requested for:", email);

        setMessage("If an account exists with this email, password reset instructions will be sent.");

    }

    return (
        <div className="forgot-password-container">

            <h1>Forgot Password?</h1>

            <span>
                Remember your password? <Link to="/login">Login here</Link>
            </span>

            <form
                onSubmit={handleSubmit}
                className="forgot-password-form"
            >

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

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {message && (
                    <p className="success-message">{message}</p>
                )}

                <button type="submit">
                    Reset Password
                </button>

            </form>

        </div>
    );
};

export default ForgotPassword;
