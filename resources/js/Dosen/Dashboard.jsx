import React from "react";
import ReactDOM from "react-dom/client";
import "../bootstrap";

/* ================= CSS & LIB ================= */
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "../../css/dosen.css";

/* ================= COMPONENT ================= */
import Navbar from "./Navbar";
import DashboardDosen from "./DashboardDose";
import Mahasiswa from "./Mahasiswa";
import Kelas from "./Kelas";
import Presensi from "./Presensi";
import Tugas from "./Tugas";
import TugasCreate from "./TugasCreate";
import Materi from "./Materi";
import TugasEdit from "./TugasEdit";
import MateriCreate from "./MateriCreate";
import MateriEdit from "./MateriEdit";
import NilaiTugas from "./NilaiTugas";
import RekapPenilaian from "./RekapPenilaian";
import EditProfile from "./EditProfile";
import KelolaAkses from "./KelolaAkses";

/* ================= LAYOUT ================= */

function LayoutDosen({ children }) {
    return (
        <div className="dosen-app">
            <Navbar />
            <div className="content-area">{children}</div>
        </div>
    );
}

/* ================= PAGE WRAPPER ================= */

const withLayout = (Component) => () => (
    <LayoutDosen>
        <Component />
    </LayoutDosen>
);

/* ================= PAGES ================= */

function DashboardPage() {
    const user = JSON.parse(
        document.getElementById("app")?.dataset.user || "{}"
    );

    return (
        <LayoutDosen>
            <div className="dashboard-hero mb-4">
                <h3>
                    Selamat Datang 👋 <br />
                    <span>{user?.nama || "Dosen"}</span>
                </h3>
                <p>Kelola perkuliahan dengan mudah</p>
            </div>

            <DashboardDosen />
        </LayoutDosen>
    );
}

const MahasiswaPage      = withLayout(Mahasiswa);
const KelasPage          = withLayout(Kelas);
const PresensiPage       = withLayout(Presensi);
const TugasPage          = withLayout(Tugas);
const TugasCreatePage    = withLayout(TugasCreate);
const TugasEditPage      = withLayout(TugasEdit);
const MateriPage         = withLayout(Materi);
const MateriCreatePage   = withLayout(MateriCreate);
const MateriEditPage = withLayout(MateriEdit);
const NilaiTugasPage = withLayout(NilaiTugas);
const RekapPenilaianPage = withLayout(RekapPenilaian);
const EditProfilePage    = withLayout(EditProfile);
const KelolaAksesPage = withLayout(KelolaAkses);

/* ================= ROUTER SEDERHANA ================= */

const app = document.getElementById("app");

if (app) {
    const page = app.dataset.page;
    let PageComponent = DashboardPage;

    switch (page) {
        case "mahasiswa":
            PageComponent = MahasiswaPage;
            break;
        case "kelas":
            PageComponent = KelasPage;
            break;
        case "presensi":
            PageComponent = PresensiPage;
            break;
        case "tugas":
            PageComponent = TugasPage;
            break;
        case "tugas-create":
            PageComponent = TugasCreatePage;
            break;
        case "tugas-edit":
            PageComponent = TugasEditPage;
            break;
        case "materi":
    PageComponent = MateriPage;
    break;

case "materi-create":
    PageComponent = MateriCreatePage;
    break;

case "materi-edit":
    PageComponent = MateriEditPage;
    break;

case "nilai-tugas":
    PageComponent = NilaiTugasPage;
    break;

case "rekap-penilaian":
    PageComponent = RekapPenilaianPage;
    break;
     case "edit-profile":
            PageComponent = EditProfilePage;
            break;
         case "kelola-akses":         // 🔥 TAMBAHKAN INI
        PageComponent = KelolaAksesPage;
        break;

        default:
            PageComponent = DashboardPage;
    }

    ReactDOM.createRoot(app).render(
        <React.StrictMode>
            <PageComponent />
        </React.StrictMode>
    );
}
