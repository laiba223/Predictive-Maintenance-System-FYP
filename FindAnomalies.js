import React, { useState } from "react";
import axios from "axios";
import "./FindAnomalies.css";

const FindAnomalies = () => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setResult(null); // Clear previous result
    };

    const handleUpload = async () => {
        if (!file) return alert("Please select a file.");
        setLoading(true);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await axios.post("http://localhost:9002/find-anomalies", formData);
            setResult(res.data); // store result JSON
        } catch (err) {
            alert("Error: " + (err.response?.data?.message || "Server error"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="find-container">
            <h2> Find Anomalies</h2>
            <input type="file" accept=".csv" onChange={handleFileChange} />
            <button onClick={handleUpload} disabled={loading}>
                {loading ? "Processing..." : "Find Anomalies"}
            </button>

            {result && (
                <div className="result-box">
                    <p><strong>Total Records:</strong> {result.total}</p>
                    <p><strong>Detected Anomalies:</strong> {result.anomalies}</p>
                    <p><strong>Anomaly Rate:</strong> {result.rate}%</p>

                    <a
                        href={`http://localhost:9002${result.download_link}`}
                        target="_blank"
                        rel="noreferrer"
                        className="download-link"
                    >
                         Download Result CSV
                    </a>
                </div>
            )}
        </div>
    );
};

export default FindAnomalies;
