
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { Divider } from "rsuite";
import "rsuite/dist/rsuite.min.css";

import { FaLock } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

import "./Sign_In.css";

import { useAuth } from "../../context/AuthContext.jsx";

const Login = () => {

    const navigate = useNavigate();

    const { login } = useAuth();

    // Store form data
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    // Remember me checkbox
    const [rememberMe, setRememberMe] = useState(false);

    // Store errors
    const [error, setError] = useState("");

    // Handle input changes
    function handleChange(e) {
        const { name, value } = e.target;

        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    }

    // Handle login submission
    function handleSubmit(e) {
        e.preventDefault();

        const { email, password } = formData;

        // Validate required fields
        if (!email || !password) {
            setError("Please fill in all fields.");
            return;
        }

        // Validate password length
        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        setError("");

        // Login logic will go here.
        // Later, connect this to Supabase.

        console.log("Login details:", {
            email,
            password,
            rememberMe
        });

        // After successful login:
        login({ email });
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

                    <Link to="/forgot-password">
                        Forgot Password?
                    </Link>

                </div>

                {error && <p className="error-message">{error}</p>}

                <button type="submit">
                    Sign in
                </button>

                <Divider>New to Pages?</Divider>


                <div className="create-account">
                    <button 
                        type="button" 
                        onClick={() => navigate("/signup")}>
                            Sign up
                    </button>
                </div>

            </form>
        </div>
    );
};

export default Login;
