import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyPreprocessing, fetchPreprocessedPreview, downloadProcessedCSV } from "../api";
import "./PreprocessingSteps.css";  

const PreprocessingSteps = () => {
    const [selectedSteps, setSelectedSteps] = useState([]);
    const [device, setDevice] = useState("");
    const [filename, setFilename] = useState("");
    const [previewData, setPreviewData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [viewOption, setViewOption] = useState("preview");  //  User choice: Preview or Download

    const location = useLocation();
    
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const selectedDevice = queryParams.get("device");
        const uploadedFile = queryParams.get("filename");

        if (selectedDevice && uploadedFile) {
            setDevice(selectedDevice);
            setFilename(uploadedFile);
        } else {
            alert("No device or filename found! Redirecting...");
            window.location.href = "/data-preprocessing";
        }
    }, [location]);

    const steps = [
        "Remove Null Values",
        "Normalize Data",
        "Handle Missing Data",
        "Feature Scaling",
        "Outlier Removal",
        "Categorical Encoding"
    ];

    const handleStepSelection = (step) => {
        if (selectedSteps.includes(step)) {
            setSelectedSteps(selectedSteps.filter(s => s !== step));
        } else {
            setSelectedSteps([...selectedSteps, step]);
        }
    };

    const handleApplyPreprocessing = async () => {
        if (selectedSteps.length === 0) {
            alert("Please select at least one preprocessing step.");
            return;
        }
    
        setLoading(true);
        
        console.log("Applying preprocessing with:", { device, filename, selectedSteps });
    
        try {
            const response = await applyPreprocessing(device, filename, selectedSteps);
            console.log("Response received:", response);
    
            if (response) {
                alert(response.message);
                //  Fetch preview data
                const previewResponse = await fetchPreprocessedPreview(filename);
                setPreviewData(previewResponse);
            }
        } catch (error) {
            console.error("Error applying preprocessing:", error);
            alert("Failed to apply preprocessing. Check the console for details.");
        }
    
        setLoading(false);
    };
    

    return (
        <div className="preprocessing-container">
            <h2>Preprocessing Steps</h2>
            <h3>Device: {device}</h3>
            <h4>File: {filename}</h4>

            <div className="steps-list">
                {steps.map((step, index) => (
                    <label key={index} className="step-item">
                        <input
                            type="checkbox"
                            checked={selectedSteps.includes(step)}
                            onChange={() => handleStepSelection(step)}
                        />
                        {step}
                    </label>
                ))}
            </div>

            <button className="apply-button" onClick={handleApplyPreprocessing}>
                {loading ? "Processing..." : "Apply Preprocessing"}
            </button>

            {/*  User Choice: Preview or Download */}
            <div className="choice-section">
                <h3>Choose an Option:</h3>
                <label>
                    <input
                        type="radio"
                        value="preview"
                        checked={viewOption === "preview"}
                        onChange={() => setViewOption("preview")}
                    />
                    Preview Preprocessed Data
                </label>
                <label>
                    <input
                        type="radio"
                        value="download"
                        checked={viewOption === "download"}
                        onChange={() => setViewOption("download")}
                    />
                    Download Preprocessed CSV
                </label>
            </div>

            {/*  Preview Table */}
            {viewOption === "preview" && previewData && (
                <div className="table-container">
                    <h3>Preprocessed Data Preview</h3>
                    <table>
                        <thead>
                            <tr>
                                {Object.keys(previewData[0]).map((header) => (
                                    <th key={header}>{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {previewData.slice(0, 5).map((row, index) => (
                                <tr key={index}>
                                    {Object.values(row).map((value, i) => (
                                        <td key={i}>{value}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/*  Download Button */}
            {viewOption === "download" && (
                <button className="download-button" onClick={() => downloadProcessedCSV(filename)}>
                    Download Processed CSV
                </button>
            )}
        </div>
    );
};

export default PreprocessingSteps;
