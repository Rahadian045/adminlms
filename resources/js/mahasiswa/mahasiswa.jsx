import React from "react";
import ReactDOM from "react-dom/client";
import "../bootstrap";

import NavbarMahasiswa from "./components/NavbarMahasiswa";
import HeaderMahasiswa from "./components/HeaderMahasiswa";
import MenuCards from "./components/MenuCards";
import MataKuliah from "./components/MataKuliah";
import ProfileMahasiswa from "./components/ProfileMahasiswa";
import FooterMahasiswa from "./components/FooterMahasiswa";
import Materi from "./components/Materi";
import Presensi from "./components/Presensi";
import Pembelajaran from "./components/Pembelajaran";
import Tugas from "./components/Tugas";
import ChatLMS from "./components/ChatLMS";
import UjianMahasiswa from "./components/UjianMahasiswa";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "../../css/custom.css";
import "../../css/presensi.css";

/* ================= PAGES ================= */

function DashboardMahasiswa() {
    // Ambil data dari window.dashboardData yang sudah diset dari controller
    const dashboardData = window.dashboardData || {
        stats: {
            totalMataKuliah: 0,
            totalDosen: 0,
            totalTugasDikerjakan: 0,
            totalTugas: 0,
            totalPresensi: 0,
            totalMateri: 0,
            totalProgress: 0
        },
        user: window.authUser || { name: 'Mahasiswa', prodi: 'FKIP' }
    };

    return (
        <>
            <NavbarMahasiswa />
            <HeaderMahasiswa stats={dashboardData.stats} user={dashboardData.user} />
            <MenuCards dashboardData={dashboardData} />
            <FooterMahasiswa />
        </>
    );
}

function DashboardMatkul() {
    return (
        <>
            <NavbarMahasiswa />
            <MataKuliah />
            <FooterMahasiswa />
        </>
    );
}

function ProfilePage() {
    return (
        <>
            <NavbarMahasiswa />
            <ProfileMahasiswa />
            <FooterMahasiswa />
        </>
    );
}

function MateriPage() {
    return (
        <>
            <NavbarMahasiswa />
            <Materi />
            <FooterMahasiswa />
        </>
    );
}

function PresensiPage() {
    return (
        <>
            <NavbarMahasiswa />
            <Presensi />
            <FooterMahasiswa />
        </>
    );
}

function PembelajaranPage() {
    return (
        <>
            <NavbarMahasiswa />
            <Pembelajaran />
            <FooterMahasiswa />
        </>
    );
}

function TugasPage() {
    return (
        <>
            <NavbarMahasiswa />
            <Tugas />
            <FooterMahasiswa />
        </>
    );
}

function ChatPage() {
    return (
        <>
            <NavbarMahasiswa />
            <ChatLMS />
            <FooterMahasiswa />
        </>
    );
}

function UjianPage() {
    return (
        <>
            <NavbarMahasiswa />
            <UjianMahasiswa />
            <FooterMahasiswa />
        </>
    );
}

/* ================= ROUTER SIMPLE ================= */

const app = document.getElementById("app");

if (app) {
    const page = app.dataset.page;

    let PageComponent = DashboardMahasiswa;

    switch (page) {
        case "mata-kuliah":
            PageComponent = DashboardMatkul;
            break;
        case "profile":
            PageComponent = ProfilePage;
            break;
        case "materi":
            PageComponent = MateriPage;
            break;
        case "presensi":
            PageComponent = PresensiPage;
            break;
        case "pembelajaran":
            PageComponent = PembelajaranPage;
            break;
        case "tugas":
            PageComponent = TugasPage;
            break;
        case "chat":
            PageComponent = ChatPage;
            break;
        case "ujian":
            PageComponent = UjianPage;
            break;
        default:
            PageComponent = DashboardMahasiswa;
    }

    ReactDOM.createRoot(app).render(
        <React.StrictMode>
            <PageComponent />
        </React.StrictMode>
    );
}