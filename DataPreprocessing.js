import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom"; //  added useNavigate
import axios from "axios";
import "./DataPreprocessing.css";
import { FaTrash, FaPlus, FaSave } from "react-icons/fa";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

const DataPreprocessing = () => {
    const [headers, setHeaders] = useState([]);
    const [selectedHeaders, setSelectedHeaders] = useState([]);
    const [filename, setFilename] = useState("");
    const [newHeader, setNewHeader] = useState("");
    const [device, setDevice] = useState("");
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isPreprocessingDone, setIsPreprocessingDone] = useState(false);
    const [isTraining, setIsTraining] = useState(false);
    const [trainingMessage, setTrainingMessage] = useState("");

    const location = useLocation();
    const navigate = useNavigate(); //  define navigate

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const selectedDevice = queryParams.get("device");
        if (selectedDevice) {
            setDevice(selectedDevice);
        } else {
            alert("No device selected! Redirecting...");
            window.location.href = "/device-selection";
        }
    }, [location]);

    const handleUpload = async (event) => {
        setUploadProgress(0);
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await axios.post("http://localhost:9002/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
                onUploadProgress: (e) => {
                    const percent = Math.round((e.loaded * 100) / e.total);
                    setUploadProgress(percent);
                }
            });

            const { headers, filename } = response.data;
            setHeaders(headers);
            setSelectedHeaders(headers);
            setFilename(filename);
        } catch (error) {
            alert("File upload failed: " + error.message);
        }
    };

    const handleTrainModel = async () => {
        if (!filename) return;
        setIsTraining(true);

        try {
            const response = await axios.post("http://localhost:9002/train-model", { filename });
            navigate(`/training-result?filename=${filename}`); //  navigation
        } catch (error) {
            alert("Training failed: " + (error.response?.data?.message || error.message));
        }

        setIsTraining(false);
    };

    const handleApplyPreprocessing = async () => {
        try {
            const selectedSteps = [];
            document.querySelectorAll("input[type='checkbox']:checked").forEach((el) => {
                selectedSteps.push(el.parentElement.textContent.trim());
            });

            const response = await axios.post("http://localhost:9002/apply-preprocessing", {
                filename,
                steps: selectedSteps,
            });

            alert(response.data.message);
            setIsPreprocessingDone(true); //  Enable Train button
        } catch (err) {
            alert("Preprocessing failed: " + err.message);
        }
    };

    return (
        <div className="preprocessing-container">
            <h2>Data Preprocessing</h2>
            <h3>Selected Device: <span className="device-name">{device}</span></h3>

            <input type="file" accept=".csv" onChange={handleUpload} />
            {uploadProgress > 0 && (
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
                    <span>{uploadProgress}%</span>
                </div>
            )}
            <button>Upload File</button>

            {headers.length > 0 && (
                <div className="header-selection">
                    <h3>Reorder, Remove, or Add Headers</h3>
                    <DragDropContext onDragEnd={(result) => {
                        if (!result.destination) return;
                        const items = Array.from(selectedHeaders);
                        const [reorderedItem] = items.splice(result.source.index, 1);
                        items.splice(result.destination.index, 0, reorderedItem);
                        setSelectedHeaders(items);
                    }}>
                        <Droppable droppableId="headers">
                            {(provided) => (
                                <ul {...provided.droppableProps} ref={provided.innerRef} className="header-list">
                                    {selectedHeaders.map((header, index) => (
                                        <Draggable key={header} draggableId={header} index={index}>
                                            {(provided) => (
                                                <li ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="header-item">
                                                    {header}
                                                    <FaTrash className="delete-icon" onClick={() => {
                                                        setSelectedHeaders(selectedHeaders.filter((_, i) => i !== index));
                                                    }} />
                                                </li>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </ul>
                            )}
                        </Droppable>
                    </DragDropContext>

                    <div className="add-header">
                        <input
                            type="text"
                            placeholder="Add new header"
                            value={newHeader}
                            onChange={(e) => setNewHeader(e.target.value)}
                        />
                        <FaPlus className="add-icon" onClick={() => {
                            if (newHeader.trim() !== "") {
                                setSelectedHeaders([...selectedHeaders, newHeader]);
                                setNewHeader("");
                            }
                        }} />
                    </div>

                    <button className="save-button" onClick={async () => {
                        const response = await axios.post("http://localhost:9002/update_headers", {
                            filename,
                            new_headers: selectedHeaders,
                        });
                        if (response) alert("Headers saved successfully!");
                    }}><FaSave /> Save Headers</button>
                </div>
            )}

            {headers.length > 0 && (
                <div className="preprocessing-steps">
                    <h3>Select Preprocessing Steps</h3>
                    <label><input type="checkbox" /> Remove Null Values</label><br />
                    <label><input type="checkbox" /> Normalize Data</label><br />
                    <label><input type="checkbox" /> Handle Missing Data</label><br />
                    <label><input type="checkbox" /> Feature Scaling</label><br />
                    <label><input type="checkbox" /> Outlier Removal</label><br />
                    <label><input type="checkbox" /> Categorical Encoding</label><br />

                    <button
                        onClick={handleApplyPreprocessing}
                        style={{
                            backgroundColor: "green",
                            color: "white",
                            marginTop: "15px",
                            padding: "10px",
                            border: "none",
                            borderRadius: "5px"
                        }}
                    >
                        Apply Preprocessing
                    </button>

                    <button
                        onClick={handleTrainModel}
                        disabled={!isPreprocessingDone || isTraining}
                        style={{
                            marginTop: "15px",
                            backgroundColor: isPreprocessingDone ? "#007bff" : "#ccc",
                            color: isPreprocessingDone ? "white" : "#666",
                            padding: "10px",
                            border: "none",
                            borderRadius: "5px",
                            cursor: isPreprocessingDone ? "pointer" : "not-allowed"
                        }}
                    >
                        {isTraining ? "Training..." : "Train Model"}
                    </button>

                    {trainingMessage && (
                        <p style={{ marginTop: "10px", color: "#28a745" }}>{trainingMessage}</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default DataPreprocessing;
