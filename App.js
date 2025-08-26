import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import DeviceSelection from "./components/DeviceSelection";
import DataPreprocessing from "./components/DataPreprocessing";
import PreprocessingSteps from "./components/PreprocessingSteps";
import PredictiveDashboard from "./components/PredictiveDashboard";
import RealTimeDashboard from "./components/RealTimeDashboard";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Settings from "./components/Settings";
import DataTraining from "./components/DataTraining";
import FindAnomalies from "./components/FindAnomalies";
import TrainingResult from "./components/TrainingResult";
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");

  const handleLogin = (name) => {
    setUsername(name);
    setIsLoggedIn(true);
  };

  return (
    <Router>
      <div>
        {isLoggedIn ? (
          <>
            <TopBar username={username} />
            <Sidebar />
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/device-selection" element={<DeviceSelection />} />
              <Route path="/data-preprocessing" element={<DataPreprocessing />} />
              <Route path="/preprocessing-steps" element={<PreprocessingSteps />} />
              <Route path="/predictive-dashboard" element={<PredictiveDashboard />} />
              <Route path="/real-time-dashboard" element={<RealTimeDashboard />} />
              <Route path="/training" element={<DataTraining />} />
              <Route path="/findanomalies" element={<FindAnomalies />} />
              <Route path="/training-result" element={<TrainingResult />} />
              <Route
                path="/settings"
                element={
                  <Settings
                    currentUser={{ name: username, email: `${username}@care.com` }}
                    onLogout={() => setIsLoggedIn(false)}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </>
        ) : (
          <Login onLogin={handleLogin} />
        )}
      </div>
    </Router>
  );
}

export default App;
