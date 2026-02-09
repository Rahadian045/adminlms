import React from "react";
import { createRoot } from "react-dom/client";
import DashboardMahasiswa from "./mahasiswa/Dashboard";

createRoot(document.getElementById("app")).render(
    <DashboardMahasiswa />
);
