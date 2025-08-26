import React, { useState, useEffect } from "react";
import { FaExclamationTriangle, FaDownload, FaChartLine } from "react-icons/fa";
import { fetchAlerts, downloadFaultReport } from "../api"; 
import Chart from "react-apexcharts";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./PredictiveDashboard.css";

const PredictiveDashboard = () => {
    const [alerts, setAlerts] = useState([]);
    const [filteredAlerts, setFilteredAlerts] = useState([]);
    const [selectedMachine, setSelectedMachine] = useState("");
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [healthScore, setHealthScore] = useState(100);

    //  Fetch Alerts from Backend
    const fetchData = async () => {
        const data = await fetchAlerts();
        setAlerts(data);
        setFilteredAlerts(data);
        updateHealthScore(data);
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    //  Filter Alerts by Machine & Date Range
    const handleFilter = () => {
        let filtered = alerts;
        if (selectedMachine) {
            filtered = filtered.filter(alert => alert.machine === selectedMachine);
        }
        if (startDate && endDate) {
            filtered = filtered.filter(alert => {
                const alertDate = new Date(alert.timestamp);
                return alertDate >= startDate && alertDate <= endDate;
            });
        }
        setFilteredAlerts(filtered);
    };

    //  Alert Severity Levels
    const getSeverityClass = (message) => {
        if (message.includes("High Vibration") || message.includes("Temperature")) return "critical-alert"; // 🔴 Red
        if (message.includes("Abnormal Noise")) return "warning-alert"; //  Yellow
        return "info-alert"; //  Default
    };

    const updateHealthScore = (alertsData) => {
        if (alertsData.length === 0) {
            setHealthScore(100); //  If no alerts, assume machine is 100% healthy
            return;
        }
    
        //  Count all alerts (not just High Vibration or Temperature)
        const totalAlerts = alertsData.length;
        const faultAlerts = alertsData.filter(alert => 
            alert.message.toLowerCase().includes("fault detected")
        ).length;
    
        // Calculate Score (reduce health as faults increase)
        const score = 100 - (faultAlerts / totalAlerts) * 100;
        
        setHealthScore(Math.max(0, Math.round(score))); //  Prevent negative score
    };
    
    

    return (
        <div className="dashboard-container">
            <h2>Predictive Maintenance Dashboard</h2>

            {/*  Filters */}
            <div className="filters">
                <select value={selectedMachine} onChange={(e) => setSelectedMachine(e.target.value)}>
                    <option value="">All Machines</option>
                    <option value="Joyland">Joyland</option>
                    <option value="Drill Machine">Drill Machine</option>
                </select>
                <DatePicker selected={startDate} onChange={setStartDate} placeholderText="Start Date" />
                <DatePicker selected={endDate} onChange={setEndDate} placeholderText="End Date" />
                <button onClick={handleFilter}>Apply Filter</button>
            </div>

            {/*  Machine Health Score */}
            <div className="health-score">
                <h3>Machine Health Score: {healthScore}%</h3>
                <span className={healthScore > 75 ? "healthy" : healthScore > 40 ? "warning" : "critical"}>
                    {healthScore > 75 ? "Good" : healthScore > 40 ? " Needs Maintenance" : " Critical"}
                </span>
            </div>

            {/*  Live Fault Alerts */}
            <div className="alerts-section">
                <h3> Live Fault Alerts</h3>
                {filteredAlerts.length === 0 ? (
                    <p>No active faults detected.</p>
                ) : (
                    <ul className="alert-list">
                        {filteredAlerts.map((alert, index) => (
                            <li key={index} className={`alert-item ${getSeverityClass(alert.message)}`}>
                                <FaExclamationTriangle className="alert-icon" />
                                <strong>{alert.timestamp}</strong> - {alert.message}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/*  Fault Reports */}
            <div className="reports-section">
                <h3>Fault Reports</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>Machine</th>
                            <th>Alert</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAlerts.slice(0, 10).map((alert, index) => (
                            <tr key={index}>
                                <td>{alert.timestamp}</td>
                                <td>{alert.machine}</td>
                                <td>{alert.message}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <button onClick={downloadFaultReport}><FaDownload /> Download Report</button>
            </div>

            {/* Fault Trend Graph */}
            <div className="chart-container">
                <h3> Fault Trend Over Time</h3>
                <Chart
                    type="line"
                    series={[{ name: "Faults", data: filteredAlerts.map((alert, i) => i + 1) }]}
                    options={{
                        xaxis: { categories: filteredAlerts.map(alert => alert.timestamp) },
                        chart: { id: "fault-trend" }
                    }}
                />
            </div>

            {/*  Fault Category Pie Chart */}
            <div className="chart-container">
                <h3> Fault Categories</h3>
                <Chart
                    type="pie"
                    series={[
                        filteredAlerts.filter(a => a.message.includes("High Vibration")).length,
                        filteredAlerts.filter(a => a.message.includes("Temperature")).length,
                        filteredAlerts.filter(a => a.message.includes("Abnormal Noise")).length,
                    ]}
                    options={{
                        labels: ["High Vibration", "Temperature Issues", "Abnormal Noise"]
                    }}
                />
            </div>
        </div>
    );
};

export default PredictiveDashboard;
