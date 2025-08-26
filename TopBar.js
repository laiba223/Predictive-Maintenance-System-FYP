import React from "react";
import { FaBell, FaEnvelope, FaUser } from "react-icons/fa";
import "./TopBar.css";

const TopBar = ({ username }) => {
  return (
    <div className="topbar">
      <FaEnvelope className="icon" title="Messages" onClick={() => alert("You have 0 messages")} />
      <FaBell className="icon" title="Notifications" onClick={() => alert("No new notifications")} />
      <FaUser className="icon" />
      <span className="username">{username}</span>
    </div>
  );
};

export default TopBar;
