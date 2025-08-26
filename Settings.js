import React, { useState } from "react";
import "./Settings.css";
import { FaUser, FaLock, FaSignOutAlt } from "react-icons/fa";

const Settings = ({ currentUser, onLogout }) => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handlePasswordChange = (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert(" New password and confirm password do not match.");
      return;
    }

    alert("Password change feature coming soon!");
    // Future: Send password change request to backend here
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="settings-container">
      <h2> Settings</h2>

      <div className="profile-section">
        <h3><FaUser /> Profile Info</h3>
        <p><strong>Name:</strong> {currentUser?.name || "Employee"}</p>
        <p><strong>Email:</strong> {currentUser?.email}</p>
      </div>

      <div className="password-section">
        <h3><FaLock /> Change Password</h3>
        <form onSubmit={handlePasswordChange}>
          <input
            type="password"
            placeholder="Old Password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button type="submit" className="change-btn"> Change Password</button>
        </form>
      </div>

      <button className="logout-btn" onClick={onLogout}>
        <FaSignOutAlt /> Logout
      </button>
    </div>
  );
};

export default Settings;
