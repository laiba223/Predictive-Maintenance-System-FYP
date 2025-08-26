import React from "react";
import { useNavigate } from "react-router-dom";
import { 
    FaHome, 
    FaUsers, 
    FaFileUpload, 
    FaDatabase, 
    FaChartLine, 
    FaCog, 
    FaSearch
} from "react-icons/fa";
import "./Sidebar.css";
import { loginUser } from "../api"; // Correct import

const Sidebar = () => {
    const navigate = useNavigate();

    //  Handle Data Preprocessing Click
    const handleDataPreprocessing = () => {
        console.log("Data Preprocessing Clicked!"); // Debugging log
        const confirmPreprocess = window.confirm("Do you want to preprocess the dataset?");
        if (confirmPreprocess) {
            navigate("/data-preprocessing"); // Navigate if user clicks Yes
        }
    };

    const handleAlerts = () => {
        console.log("Predictive Dashboard Clicked!"); // Debugging log
        navigate("/predictive-dashboard"); // Navigate to Predictive Dashboard
    };

    return (
        <div className="sidebar">
            <h2>Predictive Maintenance System</h2>
            <ul>
                <li onClick={() => navigate("/dashboard")} className="clickable">
                    <FaHome /> Dashboard
                </li>
                <li onClick={() => navigate("/real-time-dashboard")} className="clickable">
                    <FaUsers /> Real-Time Streaming
                </li>

                <li onClick={() => navigate("/upload-logs")} className="clickable">
                    <FaFileUpload /> Upload Logs
                </li>
                <li onClick={handleDataPreprocessing} className="clickable">
                    <FaDatabase /> Data Training
                </li>

                <li onClick={() => navigate("/FindAnomalies")} className="clickable">
                    <FaSearch /> Find Anomalies
                </li>

                <li onClick={handleAlerts} className="clickable">
                    <FaChartLine /> Alerts
                </li>
                <li onClick={() => navigate("/settings")} className="clickable">
                    <FaCog /> Settings
                </li>
            </ul>
        </div>
    );
};

export default Sidebar;
