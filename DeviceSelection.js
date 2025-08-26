import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./DeviceSelection.css"; // Make sure you have a CSS file for styling

const DeviceSelection = () => {
    const navigate = useNavigate();
    const [selectedDevice, setSelectedDevice] = useState("");
    const [newDevice, setNewDevice] = useState("");

    const handleProceed = () => {
        const deviceToUse = newDevice.trim() || selectedDevice;
        if (deviceToUse) {
            navigate(`/data-preprocessing?device=${deviceToUse}`);
        } else {
            alert("Please select or enter a device name.");
        }
    };

    return (
        <div className="device-selection-container">
            <h2>Select or Add a Device</h2>

            {/* Select Existing Device */}
            <label>Select a device:</label>
            <select value={selectedDevice} onChange={(e) => setSelectedDevice(e.target.value)} className="device-dropdown">
                <option value="">-- Select --</option>
                <option value="Joyland">Joyland</option>
                <option value="Drill Machine">Drill Machine</option>
            </select>

            {/*  Enter New Device Name */}
            <label>Or enter a new device name:</label>
            <input
                type="text"
                placeholder="Enter device name"
                value={newDevice}
                onChange={(e) => setNewDevice(e.target.value)}
                className="device-input"
            />

            {/*  Proceed Button */}
            <button className="proceed-button" onClick={handleProceed}>Proceed to Preprocessing</button>
        </div>
    );
};

export default DeviceSelection;
