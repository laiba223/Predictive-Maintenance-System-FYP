import 'bootstrap/dist/css/bootstrap.min.css';
import React from "react";
import ReactDOM from "react-dom/client";  // Use createRoot() for React 18+
import App from "./App";
import "./index.css";

const root = ReactDOM.createRoot(document.getElementById("root")); //  Correct way
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
