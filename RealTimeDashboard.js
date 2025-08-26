import React, { useEffect, useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Title,
  Tooltip,
  Legend,
  CategoryScale,
} from "chart.js";
import "chartjs-adapter-date-fns";
import "./RealTimeDashboard.css";

ChartJS.register(LineElement, PointElement, LinearScale, TimeScale, Title, Tooltip, Legend, CategoryScale);

const RealTimeDashboard = () => {
  const [machineData, setMachineData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:9001/alerts");
        setMachineData(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (machineData.length === 0) {
    return (
      <div className="dashboard-container">
        <h1 className="dashboard-title"> Real-Time Machine Data</h1>
        <div className="chart-container-scroll">
          <p className="no-data">Waiting for real-time machine data...</p>
        </div>
      </div>
    );
  }

  const chartData = {
    labels: machineData.map((d) => new Date(d.timestamp).toLocaleTimeString()),
    datasets: [
      {
        label: "Total Current",
        data: machineData.map((d) => d.details.total_current),
        borderColor: "blue",
        borderWidth: 2,
        fill: false,
        yAxisID: "y",
      },
      {
        label: "Vibration",
        data: machineData.map((d) => d.details.vibration),
        borderColor: "red",
        borderWidth: 2,
        fill: false,
        yAxisID: "y1",
      },
      {
        label: "Therm Temp",
        data: machineData.map((d) => d.details.therm_temp),
        borderColor: "green",
        borderWidth: 2,
        fill: false,
        yAxisID: "y2",
      },
    ],
  };

  const options = {
    responsive: true,
    animation: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
    },
    scales: {
      y: {
        type: "linear",
        position: "left",
        title: {
          display: true,
          text: "Total Current",
        },
      },
      y1: {
        type: "linear",
        position: "right",
        title: {
          display: true,
          text: "Vibration",
        },
        grid: {
          drawOnChartArea: false,
        },
      },
      y2: {
        type: "linear",
        position: "right",
        offset: true,
        title: {
          display: true,
          text: "Therm Temp",
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">Real-Time Machine Data</h1>
      <div className="chart-wrapper">
        <div className="chart-container-scroll">
          <div className="chart-inner">
            <Line data={chartData} options={options} />
          </div>
        </div>
      </div>

      <div className="table-section">
        <h2 className="table-title"> Live Machine Data Table</h2>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Machine ID</th>
                <th>Total Current</th>
                <th>Vibration</th>
                <th>Therm Temp</th>
              </tr>
            </thead>
            <tbody>
              {machineData.slice(-10).map((data, index) => (
                <tr key={index}>
                  <td>{data.machine}</td>
                  <td>{parseFloat(data.details.total_current).toFixed(2)}</td>
                  <td>{parseFloat(data.details.vibration).toFixed(0)}</td>
                  <td>{parseFloat(data.details.therm_temp).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RealTimeDashboard;
