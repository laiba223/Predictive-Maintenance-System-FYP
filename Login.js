import React, { useState } from "react";
import "./Login.css";
import logo from "../assets/care.png";
import swingVideo from "../assets/videoplayback.mp4";

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(username, password);
  };

  return (
    <div className="login-container">
      <div className="login-box">
        {/* 🔹 Left Side - Form */}
        <div className="login-left">
          <img src={logo} alt="Care Logo" className="login-logo" />
          <div className="social-login">
            <button className="social-btn fb">f</button>
            <button className="social-btn google">G+</button>
            <button className="social-btn linkedin">in</button>
          </div>

          <p className="email-text">or use your email account:</p>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <p className="forgot-password">
              Forgot your password? <a href="#">Click Here</a>
            </p>
            <button type="submit">Sign In</button>
          </form>
        </div>

        {/*  Right Side  Video */}
        <div className="login-right">
          <video autoPlay loop muted className="login-video">
            <source src={swingVideo} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="video-overlay">
           
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
