import React, { useState, useEffect } from "react";
import axios from "axios";
import { showAlert } from "../utils/alert";

export default function LoginAdmin() {
    const [email, setEmail] = useState("");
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
     * Handle Submit Login Admin
     */
    const handleLoginAdmin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await axios.post("/login/admin", {
                email,
                password,
            });

            // Save token and user data to localStorage
            localStorage.setItem('token', 'admin-token'); // You can generate a proper token from backend
            localStorage.setItem('user', JSON.stringify(res.data.user));

            showAlert({
                type: "success",
                title: "Login Berhasil",
                message: "Selamat datang di LMS FKIP - Administrator",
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
                    "Email atau password admin salah",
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
                    radial-gradient(circle at 20% 25%, rgba(123, 31, 162, 0.15) 1px, transparent 1px),
                    radial-gradient(circle at 80% 75%, rgba(123, 31, 162, 0.15) 1px, transparent 1px),
                    linear-gradient(180deg, rgba(123, 31, 162, 0.18), rgba(156, 39, 176, 0.06))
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
                    background: "rgba(123, 31, 162, 0.30)",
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
                    background: "rgba(156, 39, 176, 0.20)",
                    filter: "blur(160px)",
                    borderRadius: "50%",
                }}
            />

            <div
                style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: 450,
                    height: 450,
                    background: "rgba(103, 58, 183, 0.15)",
                    filter: "blur(120px)",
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
                    background: "rgba(255, 255, 255, 0.92)",
                    boxShadow: "0 25px 50px rgba(103, 58, 183, 0.12)",
                    border: "1px solid rgba(103, 58, 183, 0.1)",
                    zIndex: 1,
                }}
            >
                {/* HEADER */}
                <div className="text-center mb-4">
                    <div
                        className="d-inline-flex align-items-center justify-content-center mb-3"
                        style={{
                            width: 64,
                            height: 64,
                            borderRadius: "50%",
                            background:
                                "linear-gradient(135deg, #7b1fa2, #9c27b0)",
                            color: "#fff",
                            boxShadow: "0 10px 20px rgba(123, 31, 162, 0.25)",
                        }}
                    >
                        <i className="fas fa-crown fa-lg"></i>
                    </div>

                    <h4 className="fw-bold mb-2 text-dark">
                        Administrator System
                    </h4>

                    <div className="mb-1">
                        <span className="badge rounded-pill px-3 py-1"
                            style={{
                                background: "linear-gradient(135deg, #7b1fa2, #9c27b0)",
                                color: "white",
                                fontSize: "12px",
                                fontWeight: "500"
                            }}
                        >
                            <i className="fas fa-shield-alt me-1"></i>
                            Restricted Access
                        </span>
                    </div>

                    <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                        Akses penuh dashboard administrator
                    </p>
                </div>

                {/* FORM LOGIN */}
                <form onSubmit={handleLoginAdmin}>
                    {/* INPUT EMAIL */}
                    <div className="mb-3">
                        <label className="form-label fw-medium text-dark">
                            <i className="fas fa-user-circle me-1"></i>
                            Email Administrator
                        </label>

                        <div className="input-group">
                            <span className="input-group-text"
                                style={{
                                    background: "rgba(123, 31, 162, 0.05)",
                                    borderColor: "rgba(123, 31, 162, 0.2)",
                                }}
                            >
                                <i className="fas fa-envelope" style={{ color: "#7b1fa2" }}></i>
                            </span>

                            <input
                                type="email"
                                className="form-control"
                                placeholder="admin@fkip.unila.ac.id"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                                style={{
                                    borderColor: "rgba(123, 31, 162, 0.2)",
                                    background: "rgba(255, 255, 255, 0.8)",
                                }}
                            />
                        </div>
                    </div>

                    {/* INPUT PASSWORD */}
                    <div className="mb-4">
                        <label className="form-label fw-medium text-dark">
                            <i className="fas fa-key me-1"></i>
                            Password
                        </label>

                        <div className="input-group">
                            <span className="input-group-text"
                                style={{
                                    background: "rgba(123, 31, 162, 0.05)",
                                    borderColor: "rgba(123, 31, 162, 0.2)",
                                }}
                            >
                                <i className="fas fa-lock" style={{ color: "#7b1fa2" }}></i>
                            </span>

                            <input
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                                style={{
                                    borderColor: "rgba(123, 31, 162, 0.2)",
                                    background: "rgba(255, 255, 255, 0.8)",
                                }}
                            />

                            <span
                                className="input-group-text cursor-pointer"
                                onClick={() =>
                                    !loading && setShowPassword(!showPassword)
                                }
                                style={{
                                    background: "rgba(123, 31, 162, 0.05)",
                                    borderColor: "rgba(123, 31, 162, 0.2)",
                                    color: "#7b1fa2",
                                }}
                            >
                                <i
                                    className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"
                                        }`}
                                ></i>
                            </span>
                        </div>
                    </div>

                    {/* BUTTON LOGIN */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn w-100 fw-semibold text-white d-flex align-items-center justify-content-center gap-2 border-0 py-3"
                        style={{
                            background: loading
                                ? "linear-gradient(135deg, #ba68c8, #ce93d8)"
                                : "linear-gradient(135deg, #7b1fa2, #9c27b0)",
                            borderRadius: 12,
                            boxShadow: loading
                                ? "0 4px 12px rgba(123, 31, 162, 0.2)"
                                : "0 8px 20px rgba(123, 31, 162, 0.3)",
                            opacity: loading ? 0.85 : 1,
                            cursor: loading ? "not-allowed" : "pointer",
                            transition: "all 0.3s ease",
                            transform: loading ? "none" : "translateY(0)",
                            border: "none",
                            position: "relative",
                            overflow: "hidden",
                        }}
                        onMouseEnter={(e) => {
                            if (!loading) {
                                e.target.style.transform = "translateY(-2px)";
                                e.target.style.boxShadow = "0 12px 25px rgba(123, 31, 162, 0.4)";
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!loading) {
                                e.target.style.transform = "translateY(0)";
                                e.target.style.boxShadow = "0 8px 20px rgba(123, 31, 162, 0.3)";
                            }
                        }}
                    >
                        {loading ? (
                            <>
                                <span
                                    className="spinner-border spinner-border-sm"
                                    role="status"
                                ></span>
                                <span>Mengautentikasi...</span>
                            </>
                        ) : (
                            <>
                                <i className="fas fa-sign-in-alt"></i>
                                <span>Akses Dashboard Admin</span>
                            </>
                        )}
                    </button>
                </form>

                {/* NAVIGASI LOGIN */}
                <div className="text-center mt-4">
                    <div className="d-flex flex-column gap-2">
                        <div className="d-flex justify-content-between align-items-center">
                            <span className="text-muted" style={{ fontSize: "14px" }}>
                                <i className="fas fa-user-graduate me-1"></i>
                                Login sebagai Mahasiswa
                            </span>
                            <a
                                href="/login"
                                className="fw-semibold text-decoration-none"
                                style={{
                                    color: "#7b1fa2",
                                    fontSize: "14px"
                                }}
                            >
                                Klik di sini <i className="fas fa-arrow-right ms-1"></i>
                            </a>
                        </div>

                        <div className="d-flex justify-content-between align-items-center">
                            <span className="text-muted" style={{ fontSize: "14px" }}>
                                <i className="fas fa-chalkboard-teacher me-1"></i>
                                Login sebagai Dosen
                            </span>
                            <a
                                href="/login/dosen"
                                className="fw-semibold text-decoration-none"
                                style={{
                                    color: "#7b1fa2",
                                    fontSize: "14px"
                                }}
                            >
                                Klik di sini <i className="fas fa-arrow-right ms-1"></i>
                            </a>
                        </div>
                    </div>

                    <hr className="my-3" style={{ borderColor: "rgba(123, 31, 162, 0.1)" }} />

                    <a
                        href="/"
                        className="text-decoration-none d-inline-flex align-items-center gap-2"
                        style={{
                            color: "#7b1fa2",
                            fontSize: 14,
                        }}
                    >
                        <i className="fas fa-home"></i>
                        Kembali ke Beranda
                    </a>
                </div>

                {/* FOOTER */}
                <div className="text-center mt-4 pt-3 border-top"
                    style={{ borderColor: "rgba(123, 31, 162, 0.1)" }}
                >
                    <small className="text-muted">
                        <i className="fas fa-shield me-1"></i>
                        © {new Date().getFullYear()} LMS FKIP - Administrator Portal
                    </small>
                    <p className="mt-1 mb-0" style={{ fontSize: "11px", color: "#9e9e9e" }}>
                        Akses terbatas untuk administrator terautorisasi
                    </p>
                </div>

                {/* INLINE CSS */}
                <style>{`
                    .cursor-pointer {
                        cursor: pointer;
                    }

                    .form-control:focus {
                        border-color: #7b1fa2;
                        box-shadow: 0 0 0 0.25rem rgba(123, 31, 162, 0.25);
                        background: white;
                    }

                    .input-group-text {
                        transition: all 0.3s ease;
                    }

                    .input-group:focus-within .input-group-text {
                        background: rgba(123, 31, 162, 0.1) !important;
                        border-color: #7b1fa2 !important;
                    }

                    a:hover {
                        opacity: 0.8;
                    }

                    /* Ripple effect untuk button */
                    @keyframes ripple {
                        0% {
                            transform: scale(0);
                            opacity: 0.5;
                        }
                        100% {
                            transform: scale(4);
                            opacity: 0;
                        }
                    }

                    button:active:before {
                        content: '';
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        width: 5px;
                        height: 5px;
                        background: rgba(255, 255, 255, 0.5);
                        opacity: 0;
                        border-radius: 100%;
                        transform: scale(1, 1) translate(-50%);
                        transform-origin: 50% 50%;
                    }

                    button:focus:not(:active)::after {
                        animation: ripple 1s ease-out;
                    }
                `}</style>
            </div>
        </div>
    );
}