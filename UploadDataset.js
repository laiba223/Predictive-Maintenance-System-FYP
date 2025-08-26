import React, { useState } from "react";
import { handleFileUpload, updateHeaders } from "../api";
import "./UploadDataset.css";

const UploadDataset = () => {
    const [headers, setHeaders] = useState([]);
    const [newHeaders, setNewHeaders] = useState([]);
    const [customHeader, setCustomHeader] = useState("");
    const [filename, setFilename] = useState("");
    const [previewData, setPreviewData] = useState([]);  //  Store first 5 rows

    const uploadFile = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        
        setFilename(file.name);
        const response = await handleFileUpload(event);
        
        if (response && response.headers) {
            setHeaders(response.headers);
            setNewHeaders(response.headers);
            setPreviewData(response.preview || []);  //  Set first 5 rows
        }
    };

    return (
        <div className="upload-container">
            <h2>Upload Dataset</h2>
            <input type="file" accept=".csv" onChange={uploadFile} />

            {headers.length > 0 && (
                <div className="header-customization">
                    <h3>Reorder or Rename Headers</h3>
                    {headers.map((header, index) => (
                        <div key={index} className="header-row">
                            <select
                                value={newHeaders[index]}
                                onChange={(e) => {
                                    let updatedHeaders = [...newHeaders];
                                    updatedHeaders[index] = e.target.value;
                                    setNewHeaders(updatedHeaders);
                                }}
                            >
                                {headers.map((option, i) => (
                                    <option key={i} value={option}>{option}</option>
                                ))}
                            </select>
                        </div>
                    ))}
                </div>
            )}

            {/*  Display First 5 Rows */}
            {previewData.length > 0 && (
                <div className="preview-table">
                    <h3>Preview (First 5 Rows)</h3>
                    <table>
                        <thead>
                            <tr>
                                {headers.map((header, index) => (
                                    <th key={index}>{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {previewData.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                    {headers.map((header, colIndex) => (
                                        <td key={colIndex}>{row[header]}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default UploadDataset;
