import React, { useEffect, useState } from "react";
import { fetchDatasetInfo, predictAnomaly } from "../api";
import Sidebar from "./Sidebar";

import "./Dashboard.css";

const Dashboard = () => {
    const [datasetInfo, setDatasetInfo] = useState({});
    const [prediction, setPrediction] = useState(null);
    const sampleInput = [[0.1, -0.5, 1.2, 0.3, -1.1, 0.8, 0.5]];  // Dummy test input

    useEffect(() => {
        const loadData = async () => {
            const data = await fetchDatasetInfo();
            if (data) setDatasetInfo(data);
        };
        loadData();
    }, []);

    const handlePredict = async () => {
        const result = await predictAnomaly(sampleInput);
        if (result) setPrediction(result.predicted_anomaly);
    };

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main-content">
               
                <div className="dashboard-content">
                    <h2>Welcome to the Dashboard</h2>
                    
                    

                    {/*  Embed Dash Dashboard */}
                    <div className="dashboard-iframe-container">
                        <iframe 
                            src="http://127.0.0.1:9002/dashboard/" 
                            width="100%" 
                            height="800px" 
                            style={{ border: "none" }}
                            title="Anomaly Detection Dashboard"
                        />
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Dashboard;
