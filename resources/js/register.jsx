import React from "react";
import { createRoot } from "react-dom/client";
import Register from "./auth/Register";

// CSS
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@fortawesome/fontawesome-free/css/all.min.css";

createRoot(document.getElementById("app")).render(
    <React.StrictMode>
        <Register />
    </React.StrictMode>
);
