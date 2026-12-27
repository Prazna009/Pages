
import { useState } from "react";
import { Link } from "react-router-dom";

import "./ResetPassword.css";

const ResetPassword = () => {

    // Store password fields
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: ""
    });

    // Store error and success messages
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Handle input changes
    function handleChange(e) {
        const { name, value } = e.target;

        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    }

    // Handle form submission
    function handleSubmit(e) {
        e.preventDefault();

        const { password, confirmPassword } = formData;

        // Validate required fields
        if (!password || !confirmPassword) {
            setError("Please fill in both fields.");
            return;
        }

        // Validate password length
        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        // Check whether passwords match
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setError("");
        setMessage("");

        // Password update logic will go here.
        // Later, connect this to Supabase.

        console.log("Password validation successful.");

        setMessage("Password validation successful!");

        // After successfully updating the password:
        // navigate("/login");
    }

    return (
        <div className="reset-password-container">

            <h1>Reset Password</h1>

            <span>Enter your new password below</span>

            <form
                onSubmit={handleSubmit}
                className="reset-password-form"
            >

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

            <span>
                Remember your password? <Link to="/login">Back to Login</Link>
            </span>

        </div>
    );
};

export default ResetPassword;
