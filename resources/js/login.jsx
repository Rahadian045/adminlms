import React from "react";
import { createRoot } from "react-dom/client";


// CSS
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@fortawesome/fontawesome-free/css/all.min.css";
import Login from "./auth/Login";

createRoot(document.getElementById("app")).render(
    <React.StrictMode>
        <Login />
    </React.StrictMode>
);
