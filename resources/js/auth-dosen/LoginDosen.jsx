import React, { useState, useEffect } from "react";
import axios from "axios";
import { showAlert } from "../utils/alert";


export default function LoginDosen() {
    const [nip, setNip] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    /**
     * Menampilkan SweetAlert dari session Laravel (jika ada)
     */
    useEffect(() => {
        if (window.flashAlert) {
            showAlert(window.flashAlert);
        }
    }, []);

    /**
     * Handle Submit Login Dosen
     */
    const handleLoginDosen = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await axios.post("/login/dosen", {
                nip,
                password,
            });

            showAlert({
                type: "success",
                title: "Login Berhasil",
                message: "Selamat datang di LMS FKIP - Dosen",
            });

            setTimeout(() => {
                window.location.href = res.data.redirect;
            }, 1200);
        } catch (err) {
            showAlert({
                type: "error",
                title: "Login Gagal",
                message:
                    err.response?.data?.message ||
                    "NIP atau password dosen salah",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-vh-100 d-flex align-items-center justify-content-center position-relative"
            style={{
                overflow: "hidden",
                background: `
                    radial-gradient(circle at 20% 25%, rgba(40, 78, 221, 0.15) 1px, transparent 1px),
                    radial-gradient(circle at 80% 75%, rgba(40, 78, 221, 0.15) 1px, transparent 1px),
                    linear-gradient(180deg, rgba(40, 78, 221, 0.18), rgba(40, 78, 221, 0.06))
                `,
                backgroundSize: "40px 40px, 40px 40px, cover",
            }}
        >
            {/* BLUR DECORATION */}
            <div
                style={{
                    position: "absolute",
                    top: "-120px",
                    right: "-120px",
                    width: 320,
                    height: 320,
                    background: "rgba(40, 78, 221, 0.30)",
                    filter: "blur(140px)",
                    borderRadius: "50%",
                }}
            />

            <div
                style={{
                    position: "absolute",
                    bottom: "-150px",
                    left: "-150px",
                    width: 350,
                    height: 350,
                    background: "rgba(40, 78, 221, 0.20)",
                    filter: "blur(160px)",
                    borderRadius: "50%",
                }}
            />

            {/* LOGIN CARD */}
            <div
                className="card border-0 p-4 position-relative"
                style={{
                    width: 420,
                    borderRadius: 20,
                    backdropFilter: "blur(15px)",
                    background: "rgba(255, 255, 255, 0.90)",
                    boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
                    zIndex: 1,
                }}
            >
                {/* HEADER */}
                <div className="text-center mb-3">
                    <div
                        className="d-inline-flex align-items-center justify-content-center mb-2"
                        style={{
                            width: 56,
                            height: 56,
                            borderRadius: "50%",
                            background:
                                "linear-gradient(135deg, #1976d2, #42a5f5)",
                            color: "#fff",
                        }}
                    >
                        <i className="fas fa-chalkboard-teacher fa-lg"></i>
                    </div>

                    <h4 className="fw-bold mb-1 text-primary">
                        Login Dosen LMS FKIP
                    </h4>

                    <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                        Login menggunakan Nomor Induk Pegawai (NIP)
                    </p>
                </div>

                {/* FORM LOGIN */}
                <form onSubmit={handleLoginDosen}>
                    {/* INPUT NIP */}
                    <div className="mb-3">
                        <label className="form-label fw-medium">
                            NIP Dosen
                        </label>

                        <div className="input-group">
                            <span className="input-group-text">
                                <i className="fas fa-id-card text-muted"></i>
                            </span>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Masukkan NIP"
                                value={nip}
                                onChange={(e) => setNip(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>
                    </div>

                    {/* INPUT PASSWORD */}
                    <div className="mb-4">
                        <label className="form-label fw-medium">
                            Password
                        </label>

                        <div className="input-group">
                            <span className="input-group-text">
                                <i className="fas fa-lock text-muted"></i>
                            </span>

                            <input
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                required
                                disabled={loading}
                            />

                            <span
                                className="input-group-text bg-white cursor-pointer"
                                onClick={() =>
                                    !loading &&
                                    setShowPassword(!showPassword)
                                }
                            >
                                <i
                                    className={`fas ${
                                        showPassword
                                            ? "fa-eye-slash"
                                            : "fa-eye"
                                    }`}
                                ></i>
                            </span>
                        </div>
                    </div>

                    {/* BUTTON LOGIN */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn w-100 fw-semibold text-white d-flex align-items-center justify-content-center gap-2 border-0"
                        style={{
                            background: loading
                                ? "#90caf9"
                                : "linear-gradient(135deg, #1976d2, #42a5f5)",
                            borderRadius: 12,
                            padding: "10px 0",
                            opacity: loading ? 0.85 : 1,
                            cursor: loading
                                ? "not-allowed"
                                : "pointer",
                        }}
                    >
                        {loading ? (
                            <>
                                <span
                                    className="spinner-border spinner-border-sm"
                                    role="status"
                                ></span>
                                <span>Memproses...</span>
                            </>
                        ) : (
                            "Masuk dengan NIP"
                        )}
                    </button>
                </form>

                {/* NAVIGASI LOGIN */}
                <div className="text-center mt-4">
                    <p className="mb-1">
                        Login sebagai Mahasiswa?
                        <a
                            href="/login"
                            className="fw-semibold text-primary ms-1"
                        >
                            Klik di sini
                        </a>
                    </p>

                    <a
                        href="/"
                        className="text-muted text-decoration-none"
                        style={{ fontSize: 14 }}
                    >
                        ← Kembali ke Beranda
                    </a>
                </div>

                {/* FOOTER */}
                <div className="text-center mt-3">
                    <small className="text-muted">
                        © {new Date().getFullYear()} FKIP Learning
                        Management System
                    </small>
                </div>

                {/* INLINE CSS */}
                <style>{`
                    .cursor-pointer {
                        cursor: pointer;
                    }

                    .form-control:focus {
                        border-color: #1976d2;
                        box-shadow: 0 0 8px rgba(25,118,210,0.25);
                    }
                `}</style>
            </div>
        </div>
    );
}
