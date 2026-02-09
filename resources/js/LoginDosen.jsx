import React from "react";
import { createRoot } from "react-dom/client";


// CSS
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@fortawesome/fontawesome-free/css/all.min.css";
import LoginDosen from "./auth-dosen/LoginDosen";

createRoot(document.getElementById("app")).render(
    <React.StrictMode>
        <LoginDosen />
    </React.StrictMode>
);
