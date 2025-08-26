import axios from "axios";

const BASE_URL = "http://127.0.0.1:9002";
const ALERTS_URL = "http://127.0.0.1:9001";  // Alerts API endpoint
const REALTIME_URL = "http://127.0.0.1:9003"; // Real-Time Dashboard API endpoint

//  Login API (Fix for Sidebar.js)
export const loginUser = async (email, password) => {
    try {
        const response = await axios.post(`${BASE_URL}/login`, { email, password }, { withCredentials: true });
        return response.data;
    } catch (error) {
        console.error(" Login error:", error.response?.data || error.message);
        return { success: false, message: error.response?.data?.message || "Login failed" };
    }
};

//  Fetch Dataset Overview
export const fetchDatasetInfo = async () => {
    try {
        const response = await axios.get(`${BASE_URL}/dataset`);
        return response.data;
    } catch (error) {
        console.error("Error fetching dataset info:", error.response?.data || error.message);
        return null;
    }
};

//  Predict Anomalies
export const predictAnomaly = async (data) => {
    try {
        const response = await axios.post(`${BASE_URL}/predict`, { data });
        return response.data;
    } catch (error) {
        console.error("Error making prediction:", error.response?.data || error.message);
        return null;
    }
};

//  Upload File and Extract Headers
export const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) {
        alert("No file selected!");
        return null;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await axios.post(`${BASE_URL}/upload`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });

        alert(response.data.message);
        return response.data;
    } catch (error) {
        alert(`File upload failed: ${error.response?.data?.message || error.message}`);
        console.error("File upload error:", error.response?.data || error.message);
        return null;
    }
};

// Update Headers After User Selection
export const updateHeaders = async (filename, newHeaders) => {
    try {
        const response = await axios.post(`${BASE_URL}/update_headers`, {
            filename,
            new_headers: newHeaders,
        });

        alert(response.data.message);
        return response.data;
    } catch (error) {
        alert(`Failed to update headers: ${error.response?.data?.message || error.message}`);
        console.error("Header update error:", error.response?.data || error.message);
        return null;
    }
};

//  Fetch Preview of Preprocessed Data
export const fetchPreprocessedPreview = async (filename) => {
    try {
        const response = await axios.get(`${BASE_URL}/preview_preprocessed`, {
            params: { filename },
        });

        return response.data;
    } catch (error) {
        console.error("Error fetching preprocessed data preview:", error.response?.data || error.message);
        return null;
    }
};

//  Apply Preprocessing Steps
export const applyPreprocessing = async (device, filename, steps) => {
    try {
        const response = await axios.post(`${BASE_URL}/apply-preprocessing`, {
            device,
            filename,
            steps
        });

        return response.data;
    } catch (error) {
        console.error("Error applying preprocessing steps:", error.response?.data || error.message);
        return null;
    }
};

//  Download Processed CSV File
export const downloadProcessedCSV = async (filename) => {
    try {
        const response = await axios.get(`${BASE_URL}/download_preprocessed`, {
            params: { filename },
            responseType: "blob",
        });

        const blob = new Blob([response.data], { type: "text/csv" });
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.download = `${filename}_processed.csv`;
        link.click();

    } catch (error) {
        console.error("Error downloading processed CSV:", error.response?.data || error.message);
    }
};

//  Fetch Alerts for Predictive Dashboard
export const fetchAlerts = async () => {
    try {
        const response = await axios.get(`${ALERTS_URL}/alerts`);
        return response.data;
    } catch (error) {
        console.error("Error fetching alerts:", error.response?.data || error.message);
        return [];
    }
};

//  Download Fault Report as CSV
export const downloadFaultReport = async () => {
    try {
        const response = await axios.get(`${BASE_URL}/download_fault_report`, {
            responseType: "blob",
        });

        const blob = new Blob([response.data], { type: "text/csv" });
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.download = `fault_report.csv`;
        link.click();
    } catch (error) {
        console.error("Error downloading fault report:", error.response?.data || error.message);
    }
};

//  Fetch Real-Time Streaming Data (Optional for integration)
export const fetchRealTimeStream = async () => {
    try {
        const response = await axios.get(`${REALTIME_URL}/alerts`);
        return response.data;
    } catch (error) {
        console.error("Error fetching real-time stream:", error.response?.data || error.message);
        return [];
    }
};
export const trainModel = async () => {
    try {
      const response = await axios.post("http://127.0.0.1:9002/train-model");
      return response.data;
    } catch (error) {
      console.error("Training error:", error);
      return { success: false };
    }
  };
  