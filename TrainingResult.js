import React, { useState, useEffect } from "react";
import axios from "axios";
import "./TrainingResult.css";

const TrainingResult = () => {
    const [selectedModel, setSelectedModel] = useState("LSTM");
    const [filename, setFilename] = useState("Joyland-FlyingCarpet.csv"); // Replace with dynamic if needed
    const [training, setTraining] = useState(false);
    const [trainingMessage, setTrainingMessage] = useState("");
    const [progress, setProgress] = useState(0);  // Progress state

    //  Listen to server-sent training progress
    useEffect(() => {
        const eventSource = new EventSource("http://localhost:9002/train-progress");

        eventSource.onmessage = (event) => {
            if (event.data === "done") {
                eventSource.close();
            } else {
                setProgress(parseInt(event.data));
            }
        };

        return () => {
            eventSource.close();
        };
    }, []);

    const handleTrain = async () => {
        setTraining(true);
        try {
            const response = await axios.post("http://localhost:9002/train-model", {
                filename,
                model: selectedModel,
            });

            if (response.data.message.includes("success")) {
                setTrainingMessage(`${filename} trained and saved successfully!`);
            } else {
                setTrainingMessage("Training complete, but no confirmation returned.");
            }
        } catch (error) {
            alert("Training failed: " + error.message);
        } finally {
            setTraining(false);
        }
    };

    return (
        <div className="training-result-container">
            <h2 style={{ color: "green" }}>{trainingMessage}</h2>

            <label><strong>Select Model:</strong></label>
            <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
            >
                <option value="LSTM">LSTM</option>
                <option value="IsolationForest">Isolation Forest</option>
                <option value="Prophet">Prophet</option>
            </select>

            <button
                onClick={handleTrain}
                disabled={training}
                className="train-button"
            >
                {training ? "Training..." : "Train Selected Model"}
            </button>

            {/*  Progress Bar UI */}
            {progress > 0 && progress <= 100 && (
                <div className="progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: `${progress}%` }}>
                        {progress}%
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrainingResult;
