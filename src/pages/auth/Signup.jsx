import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { FaUser, FaLock } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

import "./Signup.css";
import { useAuth } from "../../context/AuthContext.jsx";
import { useKeepsakes } from "../../context/KeepsakeContext.jsx";

function getSignupErrorMessage(error) {
    const msg = error?.message?.toLowerCase() || "";

    if (msg.includes("already registered") || msg.includes("already exists")) {
        return "An account with this email already exists. Try logging in instead.";
    }
    if (msg.includes("password") && (msg.includes("weak") || msg.includes("characters") || msg.includes("length"))) {
        return "Password is too weak. Use at least 6 characters (mix letters and numbers).";
    }
    if (msg.includes("invalid") && msg.includes("email")) {
        return "Please enter a valid email address.";
    }
    if (msg.includes("rate limit") || msg.includes("too many")) {
        return "Too many attempts. Please wait a moment and try again.";
    }
    return error?.message || "Could not create account. Please try again.";
}

const Signup = () => {
    const navigate = useNavigate();
    const { signup } = useAuth();
    const { updateSettings } = useKeepsakes();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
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

        const name = formData.name.trim();
        const email = formData.email.trim();
        const { password, confirmPassword } = formData;

        if (!name || !email || !password || !confirmPassword) {
            setError("Please fill in all fields.");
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

        const { data, error: signupError } = await signup(email, password, name);

        setSubmitting(false);

        if (signupError) {
            setError(getSignupErrorMessage(signupError));
            return;
        }

        // Duplicate email when email confirmation is enabled (Supabase returns empty identities)
        if (data?.user && data.user.identities?.length === 0) {
            setError("An account with this email already exists. Try logging in instead.");
            return;
        }

        updateSettings({ displayName: name });

        if (!data?.session) {
            setMessage("Account created! Check your email to confirm your address before signing in.");
            return;
        }

        navigate("/");
    }

    return (
        <section className="wrapper">
            <div className="signup-container">
                <div className="signup-header">
                    <h1>Pages</h1>
                    <span>Create your Pages account</span>
                </div>

                <form onSubmit={handleSubmit} className="signup-form">
                    <div className="input-box">
                        <label>
                            Name:
                            <input
                                type="text"
                                name="name"
                                placeholder="Prazna"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </label>
                        <FaUser className="input-icon" />
                    </div>

                    <div className="input-box">
                        <label>
                            Email:
                            <input
                                type="email"
                                name="email"
                                placeholder="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </label>
                        <MdEmail className="input-icon" />
                    </div>

                    <div className="input-box">
                        <label>
                            Password:
                            <input
                                type="password"
                                name="password"
                                placeholder="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </label>
                        <FaLock className="input-icon" />
                    </div>

                    <div className="input-box">
                        <label>
                            Confirm Password:
                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="confirm password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </label>
                        <FaLock className="input-icon" />
                    </div>

                    {error && <p className="error-message">{error}</p>}
                    {message && <p className="success-message">{message}</p>}

                    <button type="submit" disabled={submitting}>
                        {submitting ? "Creating account..." : "Create Account"}
                    </button>
                </form>

                <span>
                    Already have an account? <Link to="/login">Login</Link>
                </span>
            </div>
        </section>
    );
};

export default Signup;