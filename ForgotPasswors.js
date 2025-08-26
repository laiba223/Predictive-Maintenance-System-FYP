import React, { useState } from "react";
import { sendResetLink } from "../api"; //  API function to send reset link
import { useNavigate } from "react-router-dom";
import "./ForgotPassword.css";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleResetRequest = async () => {
        if (!email) {
            setMessage("Please enter your email.");
            return;
        }

        const response = await sendResetLink(email);
        if (response.success) {
            setMessage(" Reset link sent to your email.");
            setTimeout(() => navigate("/login"), 3000); // Redirect after success
        } else {
            setMessage(" Error: " + response.message);
        }
    };

    return (
        <div className="forgot-password-container">
            <h2>Reset Password</h2>
            <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <button onClick={handleResetRequest}>Send Reset Link</button>
            <p>{message}</p>
        </div>
    );
};

export default ForgotPassword;
