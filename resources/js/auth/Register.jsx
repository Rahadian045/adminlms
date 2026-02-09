import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";

export default function Register() {
    const formRef = useRef(null);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [kelasData, setKelasData] = useState([]);
    const [prodi, setProdi] = useState("");
    const [angkatan, setAngkatan] = useState("");
    const [kelas, setKelas] = useState("");

    // Debug state
    const [debugInfo, setDebugInfo] = useState({
        formData: null,
        response: null,
        error: null
    });

    useEffect(() => {
        console.log("=== REGISTER COMPONENT MOUNTED ===");

        // Handle validation errors from server
        if (window.validationErrors) {
            console.warn("Server validation errors:", window.validationErrors);
            Swal.fire({
                icon: "error",
                title: "Registrasi Gagal",
                html: window.validationErrors.join("<br/>"),
                confirmButtonColor: "#7b2cbf",
            });
        }

        // Handle success messages
        if (window.flashAlert) {
            console.log("Flash alert:", window.flashAlert);
            Swal.fire({
                icon: "success",
                title: "Registrasi Berhasil",
                text: window.flashAlert.message || "Akun berhasil dibuat",
                confirmButtonColor: "#7b2cbf",
            });
        }

        // Fetch kelas data
        console.log("Fetching kelas data...");
        axios.get("api/kelas-mahasiswa")
            .then((res) => {
                console.log("Kelas data received:", res.data);
                setKelasData(res.data);
            })
            .catch((error) => {
                console.error("Error fetching kelas data:", error);
                Swal.fire({
                    icon: "error",
                    title: "Gagal memuat data kelas",
                    text: "Silakan refresh halaman",
                    confirmButtonColor: "#7b2cbf",
                });
            });

        // Cleanup
        return () => {
            console.log("=== REGISTER COMPONENT UNMOUNTED ===");
            delete window.validationErrors;
            delete window.flashAlert;
        };
    }, []);

    const prodiList = [...new Set(kelasData.map(k => k.program_studi))];
    console.log("Prodi list:", prodiList);

    const angkatanList = [
        ...new Set(
            kelasData
                .filter(k => k.program_studi === prodi)
                .map(k => k.angkatan)
        )
    ];
    console.log("Angkatan list:", angkatanList);

    const kelasList = kelasData.filter(
        k =>
            k.program_studi === prodi &&
            String(k.angkatan) === String(angkatan)
    );
    console.log("Kelas list:", kelasList);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        console.log("=== FORM SUBMISSION START ===");

        // Collect form data
        const formData = new FormData(formRef.current);
        const formDataObj = {};

        console.log("Form elements:");
        for (let [key, value] of formData.entries()) {
            console.log(`${key}: ${value}`);
            formDataObj[key] = value;
        }

        setDebugInfo(prev => ({ ...prev, formData: formDataObj }));

        // Validate form
        if (!formDataObj.name) {
            showError("Nama lengkap wajib diisi");
            return;
        }
        if (!formDataObj.email) {
            showError("Email wajib diisi");
            return;
        }
        if (!formDataObj.nim) {
            showError("NIM wajib diisi");
            return;
        }
        if (!formDataObj.password) {
            showError("Password wajib diisi");
            return;
        }
        if (formDataObj.password.length < 6) {
            showError("Password minimal 6 karakter");
            return;
        }
        if (formDataObj.password !== formDataObj.password_confirmation) {
            showError("Konfirmasi password tidak sama");
            return;
        }
        if (!formDataObj.id_kelas_mahasiswa) {
            showError("Kelas wajib dipilih");
            return;
        }

        Swal.fire({
            title: "Memproses Registrasi",
            text: "Mohon tunggu...",
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading(),
        });

        try {
            console.log("Sending request to /register");
            console.log("CSRF Token:", document.querySelector('meta[name="csrf-token"]')?.getAttribute("content"));

            const res = await axios.post("register", formData, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute("content"),
                    'Accept': 'application/json',
                },
                timeout: 30000,
            });

            console.log("Response received:", res);
            console.log("Response data:", res.data);

            setDebugInfo(prev => ({ ...prev, response: res.data }));

            if (res.data.success) {
                console.log("Registration SUCCESS");

                // Save email to localStorage for verification notice page
                localStorage.setItem('pending_verification_email', res.data.email || formDataObj.email);

                Swal.fire({
                    icon: "success",
                    title: "Registrasi Berhasil!",
                    html: `
                        <div style="text-align: left; padding: 10px;">
                            <p><strong>${res.data.message}</strong></p>
                            <p style="font-size: 14px; color: #666;">
                                <i class="fas fa-envelope me-2"></i>
                                Silakan cek email <strong>${formDataObj.email}</strong> untuk verifikasi.
                            </p>
                            <div style="background: #f8f5fb; padding: 15px; border-radius: 10px; margin-top: 15px; font-size: 13px;">
                                <p style="margin-bottom: 8px;"><i class="fas fa-lightbulb me-2"></i>Tips:</p>
                                <ul style="padding-left: 20px; margin-bottom: 0;">
                                    <li>Cek folder <strong>Spam/Promosi</strong> jika email belum muncul</li>
                                    <li>Link verifikasi berlaku <strong>24 jam</strong></li>
                                    <li>Setelah verifikasi, Anda bisa login</li>
                                </ul>
                            </div>
                        </div>
                    `,
                    confirmButtonColor: "#7b2cbf",
                    confirmButtonText: "Menuju Halaman Verifikasi",
                    showCancelButton: true,
                    cancelButtonText: "Tutup",
                }).then((result) => {
                    if (result.isConfirmed) {
                        console.log("Redirecting to:", res.data.redirect || '/verification-notice');
                        window.location.href = res.data.redirect || '/verification-notice';
                    }
                });
            } else {
                console.warn("Registration response success=false:", res.data);
                Swal.fire({
                    icon: "warning",
                    title: "Registrasi Gagal",
                    text: res.data.message || "Terjadi kesalahan",
                    confirmButtonColor: "#7b2cbf",
                });
            }

        } catch (error) {
            console.error("=== REGISTRATION ERROR ===");
            console.error("Error object:", error);

            setDebugInfo(prev => ({ ...prev, error: error }));

            let errorTitle = "Registrasi Gagal";
            let errorMessage = "Terjadi kesalahan, silakan cek data Anda";
            let errorDetails = [];

            if (error.response) {
                // Server responded with error
                console.error("Response status:", error.response.status);
                console.error("Response headers:", error.response.headers);
                console.error("Response data:", error.response.data);

                if (error.response.status === 422) {
                    // Validation errors
                    errorTitle = "Validasi Gagal";

                    if (error.response.data.errors) {
                        const errors = error.response.data.errors;
                        console.error("Validation errors:", errors);

                        for (const key in errors) {
                            if (Array.isArray(errors[key])) {
                                errorDetails.push(...errors[key]);
                            } else {
                                errorDetails.push(errors[key]);
                            }
                        }

                        if (errorDetails.length > 0) {
                            errorMessage = errorDetails.join("<br/>");
                        }
                    } else if (error.response.data.message) {
                        errorMessage = error.response.data.message;
                    }

                } else if (error.response.status === 500) {
                    errorTitle = "Kesalahan Server";
                    errorMessage = "Terjadi kesalahan pada server. Silakan coba lagi nanti.";

                    if (error.response.data.message) {
                        errorMessage += `<br/><small>${error.response.data.message}</small>`;
                    }

                } else if (error.response.data?.needs_verification) {
                    // Email needs verification
                    console.log("Email needs verification:", error.response.data.email);

                    Swal.fire({
                        icon: "warning",
                        title: "Email Belum Diverifikasi",
                        html: `
                            <div style="text-align: left;">
                                <p>Email <strong>${error.response.data.email}</strong> belum diverifikasi.</p>
                                <p style="font-size: 14px;">
                                    <i class="fas fa-envelope me-2"></i>
                                    Silakan cek email Anda untuk link verifikasi.
                                </p>
                                <div style="margin-top: 15px;">
                                    <button id="resendBtn" class="btn btn-sm" style="background: #7b2cbf; color: white; padding: 8px 16px; border-radius: 6px;">
                                        <i class="fas fa-redo me-2"></i> Kirim Ulang Email Verifikasi
                                    </button>
                                </div>
                            </div>
                        `,
                        confirmButtonColor: "#7b2cbf",
                        confirmButtonText: "OK",
                        showCancelButton: true,
                        cancelButtonText: "Batal",
                    }).then((result) => {
                        if (result.isConfirmed) {
                            // Resend verification
                            axios.post('resend-verification', {
                                email: error.response.data.email
                            }).then(res => {
                                if (res.data.success) {
                                    Swal.fire({
                                        icon: 'success',
                                        title: 'Email Terkirim!',
                                        text: 'Email verifikasi telah dikirim ulang.',
                                        confirmButtonColor: '#7b2cbf',
                                    });
                                }
                            });
                        }
                    });

                    return;
                }

            } else if (error.request) {
                // No response received
                console.error("No response received:", error.request);
                errorTitle = "Koneksi Gagal";
                errorMessage = "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";

            } else {
                // Other errors
                console.error("Error message:", error.message);
                errorMessage = error.message;
            }

            Swal.fire({
                icon: "error",
                title: errorTitle,
                html: errorMessage,
                confirmButtonColor: "#7b2cbf",
            });

        } finally {
            setIsSubmitting(false);
            console.log("=== FORM SUBMISSION COMPLETE ===");
        }
    };

    const showError = (message) => {
        setIsSubmitting(false);
        Swal.fire({
            icon: "error",
            title: "Validasi Gagal",
            text: message,
            confirmButtonColor: "#7b2cbf",
        });
    };

    // Debug panel (hanya di development)
    const DebugPanel = () => {
        if (process.env.NODE_ENV !== 'development') return null;

        return (
            <div style={{
                position: 'fixed',
                bottom: 10,
                right: 10,
                background: '#f8f9fa',
                border: '1px solid #dee2e6',
                borderRadius: '8px',
                padding: '15px',
                maxWidth: '400px',
                maxHeight: '300px',
                overflow: 'auto',
                zIndex: 9999,
                fontSize: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}>
                <h6 style={{ color: '#7b2cbf', marginBottom: '10px' }}>
                    <i className="fas fa-bug me-2"></i>Debug Info
                </h6>

                <div style={{ marginBottom: '10px' }}>
                    <strong>Form Data:</strong>
                    <pre style={{ margin: '5px 0', fontSize: '11px' }}>
                        {JSON.stringify(debugInfo.formData, null, 2)}
                    </pre>
                </div>

                <div style={{ marginBottom: '10px' }}>
                    <strong>Response:</strong>
                    <pre style={{ margin: '5px 0', fontSize: '11px' }}>
                        {JSON.stringify(debugInfo.response, null, 2)}
                    </pre>
                </div>

                {debugInfo.error && (
                    <div>
                        <strong>Error:</strong>
                        <pre style={{ margin: '5px 0', fontSize: '11px', color: '#dc3545' }}>
                            {JSON.stringify({
                                message: debugInfo.error.message,
                                response: debugInfo.error.response?.data
                            }, null, 2)}
                        </pre>
                    </div>
                )}

                <button
                    onClick={() => setDebugInfo({ formData: null, response: null, error: null })}
                    style={{
                        background: '#6c757d',
                        color: 'white',
                        border: 'none',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        cursor: 'pointer'
                    }}
                >
                    Clear Debug
                </button>
            </div>
        );
    };

    return (
        <>
            <div
                className="min-vh-100 d-flex align-items-center justify-content-center position-relative"
                style={{
                    overflow: "hidden",
                    background: `
                        radial-gradient(circle at 25% 30%, rgba(128,0,128,0.15) 1px, transparent 1px),
                        radial-gradient(circle at 75% 70%, rgba(128,0,128,0.15) 1px, transparent 1px),
                        linear-gradient(180deg, rgba(128,0,128,0.18), rgba(128,0,128,0.06))
                    `,
                    backgroundSize: "40px 40px, 40px 40px, cover",
                }}
            >
                {/* BLUR EFFECT */}
                <div
                    style={{
                        position: "absolute",
                        top: "-120px",
                        right: "-120px",
                        width: 320,
                        height: 320,
                        background: "rgba(128,0,128,0.35)",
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
                        background: "rgba(128,0,128,0.25)",
                        filter: "blur(160px)",
                        borderRadius: "50%",
                    }}
                />

                {/* CARD */}
                <div
                    className="card border-0 p-4 position-relative"
                    style={{
                        width: 460,
                        borderRadius: 20,
                        backdropFilter: "blur(15px)",
                        background: "rgba(255,255,255,0.88)",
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
                                background: "linear-gradient(135deg,#7b2cbf,#9d4edd)",
                                color: "#fff",
                            }}
                        >
                            <i className="fas fa-user-plus"></i>
                        </div>
                        <h4 className="fw-bold text-purple mb-1">
                            Registrasi Akun LMS
                        </h4>
                        <p className="text-muted" style={{ fontSize: 14 }}>
                            FKIP Universitas Trunojoyo Madura
                        </p>
                    </div>

                    {/* FORM */}
                    <form
                        ref={formRef}
                        method="POST"
                        onSubmit={handleSubmit}
                        noValidate
                    >
                        <input
                            type="hidden"
                            name="_token"
                            value={document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute("content")}
                        />

                        {/* NAMA */}
                        <div className="mb-3">
                            <label className="form-label">
                                <span className="text-danger">*</span> Nama Lengkap
                            </label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-user"></i>
                                </span>
                                <input
                                    name="name"
                                    className="form-control"
                                    required
                                    disabled={isSubmitting}
                                    placeholder="Masukkan nama lengkap"
                                />
                            </div>
                        </div>

                        {/* EMAIL */}
                        <div className="mb-3">
                            <label className="form-label">
                                <span className="text-danger">*</span> Email
                            </label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-envelope"></i>
                                </span>
                                <input
                                    type="email"
                                    name="email"
                                    className="form-control"
                                    required
                                    disabled={isSubmitting}
                                    placeholder="contoh@email.com"
                                />
                            </div>
                            <small className="text-muted" style={{ fontSize: 12 }}>
                                <i className="fas fa-info-circle me-1"></i>
                                Gunakan email aktif untuk verifikasi
                            </small>
                        </div>

                        {/* NIM */}
                        <div className="mb-3">
                            <label className="form-label">
                                <span className="text-danger">*</span> NIM
                            </label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-id-card"></i>
                                </span>
                                <input
                                    name="nim"
                                    className="form-control"
                                    required
                                    disabled={isSubmitting}
                                    placeholder="Masukkan NIM"
                                />
                            </div>
                        </div>

                        {/* PRODI */}
                        <div className="mb-3">
                            <label className="form-label">
                                <span className="text-danger">*</span> Program Studi
                            </label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-layer-group"></i>
                                </span>
                                <select
                                    className="form-select"
                                    value={prodi}
                                    onChange={(e) => {
                                        console.log("Prodi selected:", e.target.value);
                                        setProdi(e.target.value);
                                        setAngkatan("");
                                        setKelas("");
                                    }}
                                    required
                                    disabled={isSubmitting}
                                >
                                    <option value="">-- Pilih Program Studi --</option>
                                    {prodiList.map((p) => (
                                        <option key={p} value={p}>{p}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* ANGKATAN */}
                        <div className="mb-3">
                            <label className="form-label">
                                <span className="text-danger">*</span> Angkatan
                            </label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-calendar-alt"></i>
                                </span>
                                <select
                                    className="form-select"
                                    value={angkatan}
                                    onChange={(e) => {
                                        console.log("Angkatan selected:", e.target.value);
                                        setAngkatan(e.target.value);
                                        setKelas("");
                                    }}
                                    disabled={!prodi || isSubmitting}
                                    required
                                >
                                    <option value="">-- Pilih Angkatan --</option>
                                    {angkatanList.map((a) => (
                                        <option key={a} value={a}>{a}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* KELAS */}
                        <div className="mb-3">
                            <label className="form-label">
                                <span className="text-danger">*</span> Kelas
                            </label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-users"></i>
                                </span>
                                <select
                                    className="form-select"
                                    value={kelas}
                                    onChange={(e) => {
                                        console.log("Kelas selected:", e.target.value);
                                        setKelas(e.target.value);
                                    }}
                                    disabled={!angkatan || isSubmitting}
                                    required
                                >
                                    <option value="">-- Pilih Kelas --</option>
                                    {kelasList.map((k) => (
                                        <option key={k.id} value={k.id}>
                                            {k.kelas}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <input type="hidden" name="id_kelas_mahasiswa" value={kelas} />

                        {/* PASSWORD */}
                        <div className="mb-3">
                            <label className="form-label">
                                <span className="text-danger">*</span> Password
                            </label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-lock"></i>
                                </span>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    className="form-control"
                                    required
                                    disabled={isSubmitting}
                                    minLength="6"
                                    placeholder="Minimal 6 karakter"
                                />
                                <span
                                    className="input-group-text cursor-pointer"
                                    onClick={() => !isSubmitting && setShowPassword(!showPassword)}
                                    style={{ cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
                                >
                                    <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                                </span>
                            </div>
                        </div>

                        {/* KONFIRMASI */}
                        <div className="mb-4">
                            <label className="form-label">
                                <span className="text-danger">*</span> Konfirmasi Password
                            </label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-lock"></i>
                                </span>
                                <input
                                    type={showConfirm ? "text" : "password"}
                                    name="password_confirmation"
                                    className="form-control"
                                    required
                                    disabled={isSubmitting}
                                    minLength="6"
                                    placeholder="Ketik ulang password"
                                />
                                <span
                                    className="input-group-text cursor-pointer"
                                    onClick={() => !isSubmitting && setShowConfirm(!showConfirm)}
                                    style={{ cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
                                >
                                    <i className={`fas ${showConfirm ? "fa-eye-slash" : "fa-eye"}`}></i>
                                </span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn w-100 fw-semibold text-white"
                            style={{
                                background: "linear-gradient(135deg,#7b2cbf,#9d4edd)",
                                borderRadius: 12,
                                opacity: isSubmitting ? 0.7 : 1,
                                cursor: isSubmitting ? 'not-allowed' : 'pointer'
                            }}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Memproses...
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-user-plus me-2"></i>
                                    Daftar
                                </>
                            )}
                        </button>
                    </form>

                    {/* FOOTER */}
                    <div className="text-center mt-4">
                        <p className="mb-0" style={{ fontSize: 14 }}>
                            Sudah punya akun?{" "}
                            <a href="/login" className="text-purple fw-semibold">
                                Login
                            </a>
                        </p>

                        {/* Debug info link */}
                        <p className="mt-2 mb-0" style={{ fontSize: 12 }}>
                            <button
                                onClick={() => console.log("Debug info:", debugInfo)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#6c757d',
                                    textDecoration: 'underline',
                                    cursor: 'pointer',
                                    padding: 0
                                }}
                            >
                                <i className="fas fa-bug me-1"></i>
                                Tampilkan Debug Info (Console)
                            </button>
                        </p>
                    </div>
                </div>
            </div>

            {/* Debug Panel */}
            <DebugPanel />

            {/* CSS */}
            <style>{`
                .text-purple {
                    color: #7b2cbf;
                }
                .form-control:focus,
                .form-select:focus {
                    border-color: #9d4edd;
                    box-shadow: 0 0 8px rgba(157,78,221,.25);
                }
                .input-group-text {
                    background-color: #f8f5fb;
                    transition: all 0.3s ease;
                }
                .cursor-pointer {
                    cursor: pointer;
                }
                .input-group-text:hover i {
                    color: #7b2cbf;
                }
                .text-danger {
                    color: #dc3545;
                }
            `}</style>
        </>
    );
}