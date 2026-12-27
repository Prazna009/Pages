
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { FaUser, FaLock } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

import "./Signup.css";
import { useAuth } from "../../context/AuthContext.jsx";
import { useKeepsakes } from "../../context/KeepsakeContext.jsx";

const Signup = () => {

    const navigate = useNavigate();

    const { login } = useAuth();
    const { updateSettings } = useKeepsakes();

    // Store all form values
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    // Store validation errors
    const [error, setError] = useState("");

    // Update form data whenever the user types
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

        const { name, email, password, confirmPassword } = formData;

        // Validate required fields
        if (!name || !email || !password || !confirmPassword) {
            setError("Please fill in all fields.");
            return;
        }

        // Validate password length
        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        // Validate password confirmation
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setError("");

        // Signup logic will go here.
        // Later, connect this to Supabase.

        console.log("Signup details:", {
            name,
            email,
            password
        });

        // After successful signup, sync display name and navigate to home.
        updateSettings({ displayName: name.trim() });
        login({ name: name.trim(), email: email.trim() });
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

                    <button type="submit">
                        Create Account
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
