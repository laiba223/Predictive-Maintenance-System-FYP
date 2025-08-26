import React, { useState } from "react";
import "./DataTraining.css";
import { trainModel } from "../api"; //  Make sure this matches your API file

const DataTraining = () => {
  const [status, setStatus] = useState("Not Started");

  const handleTrainModel = async () => {
    setStatus("Training...");
    const response = await trainModel();

    if (response.success) {
      setStatus("Training Complete");
    } else {
      setStatus(" Training Failed");
    }
  };

  return (
    <div className="training-container">
      <h1 className="training-title"> Data Training Module</h1>
      <p className="training-status">Status: <strong>{status}</strong></p>
      <button className="train-btn" onClick={handleTrainModel}>
         Start Training Model
      </button>
    </div>
  );
};

export default DataTraining;
