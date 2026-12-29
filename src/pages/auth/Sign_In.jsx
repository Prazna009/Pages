import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { Divider } from "rsuite";
import "rsuite/dist/rsuite.min.css";

import { FaLock } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

import "./Sign_In.css";
import { useAuth } from "../../context/AuthContext.jsx";

function getLoginErrorMessage(error) {
    const msg = error?.message?.toLowerCase() || "";

    if (msg.includes("invalid login credentials")) {
        return "Incorrect email or password.";
    }
    if (msg.includes("email not confirmed")) {
        return "Please confirm your email address before signing in.";
    }
    if (msg.includes("rate limit") || msg.includes("too many")) {
        return "Too many login attempts. Please wait a moment and try again.";
    }
    return error?.message || "Could not sign in. Please try again.";
}

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");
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

        const email = formData.email.trim();
        const { password } = formData;

        if (!email || !password) {
            setError("Please fill in all fields.");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        setError("");
        setSubmitting(true);

        const { error: loginError } = await login(email, password);

        setSubmitting(false);

        if (loginError) {
            setError(getLoginErrorMessage(loginError));
            return;
        }

        navigate("/");
    }

    return (
        <div className="login-container">
            <div className="login-header">
                <h1>Pages</h1>
                <span>Login to your Pages account</span>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
                <div className="input-box">
                    <input
                        type="email"
                        name="email"
                        placeholder="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                    <MdEmail className="input-icon" />
                </div>

                <div className="input-box">
                    <input
                        type="password"
                        name="password"
                        placeholder="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                    <FaLock className="input-icon" />
                </div>

                <div className="forgot-password">
                    <label>
                        <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                        />
                        Remember me
                    </label>

                    <Link to="/forgot-password">Forgot Password?</Link>
                </div>

                {error && <p className="error-message">{error}</p>}

                <button type="submit" disabled={submitting}>
                    {submitting ? "Signing in..." : "Sign in"}
                </button>

                <Divider>New to Pages?</Divider>

                <div className="create-account">
                    <button type="button" onClick={() => navigate("/signup")}>
                        Sign up
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Login;