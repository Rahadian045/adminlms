import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2"; // ✅ TAMBAHKAN IMPORT INI
import { showAlert } from "../utils/alert";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    /**
     * 🔔 SweetAlert dari session Laravel
     */
    useEffect(() => {
        if (window.flashAlert) {
            showAlert(window.flashAlert);
        }
    }, []);

    /**
     * 🔐 Handle Login
     */
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await axios.post("login", {
                email,
                password,
            });

            showAlert({
                type: "success",
                title: "Login Berhasil",
                message: "Selamat datang di LMS FKIP",
            });

            setTimeout(() => {
                window.location.href = res.data.redirect;
            }, 1200);
        } catch (err) {
            // Cek jika error karena belum verifikasi
            if (err.response?.data?.needs_verification) {
                const unverifiedEmail = err.response.data.email;

                Swal.fire({
                    icon: 'warning',
                    title: 'Email Belum Diverifikasi',
                    html: `
                        <div style="text-align: left; padding: 10px;">
                            <p>Email <strong>${unverifiedEmail}</strong> belum diverifikasi.</p>
                            <p style="font-size: 14px; margin-bottom: 20px;">
                                <i class="fas fa-exclamation-triangle me-2"></i>
                                Anda harus verifikasi email terlebih dahulu sebelum login.
                            </p>
                            <div style="background: #f8f5fb; padding: 15px; border-radius: 10px; margin-bottom: 15px;">
                                <p style="margin-bottom: 10px; font-weight: 600; color: #7b2cbf;">
                                    <i class="fas fa-lightbulb me-2"></i>Pilihan Verifikasi:
                                </p>
                                <div style="display: flex; flex-direction: column; gap: 10px;">
                                    <button id="resendEmailBtn" class="btn" 
                                        style="background: #7b2cbf; color: white; padding: 12px; border-radius: 8px; text-align: left;">
                                        <i class="fas fa-redo me-2"></i> 
                                        <div>
                                            <div style="font-weight: 600;">Kirim Ulang Email</div>
                                            <small style="font-size: 12px; opacity: 0.9;">Kami akan kirim link verifikasi baru ke email Anda</small>
                                        </div>
                                    </button>
                                    <button id="enterCodeBtn" class="btn" 
                                        style="background: #9d4edd; color: white; padding: 12px; border-radius: 8px; text-align: left;">
                                        <i class="fas fa-key me-2"></i>
                                        <div>
                                            <div style="font-weight: 600;">Masukkan Kode Manual</div>
                                            <small style="font-size: 12px; opacity: 0.9;">Gunakan kode 6 digit dari email verifikasi</small>
                                        </div>
                                    </button>
                                </div>
                            </div>
                            <div style="margin-top: 15px; padding: 12px; background: #fff9ff; border-radius: 8px; border-left: 4px solid #9d4edd;">
                                <p style="margin: 0; font-size: 13px; color: #666;">
                                    <i class="fas fa-info-circle me-2"></i>
                                    <strong>Tips:</strong> Cek folder <strong>Spam</strong> atau <strong>Promosi</strong> jika email tidak muncul di inbox.
                                </p>
                            </div>
                        </div>
                    `,
                    confirmButtonColor: "#7b2cbf",
                    showCancelButton: true,
                    cancelButtonText: "Tutup",
                    showConfirmButton: false,
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    width: 500,
                }).then((result) => {
                    // Jika user menutup dialog, clear loading state
                    setLoading(false);
                });

                // Set up button handlers
                setTimeout(() => {
                    const resendBtn = document.getElementById('resendEmailBtn');
                    const codeBtn = document.getElementById('enterCodeBtn');

                    // Handler untuk kirim ulang email
                    if (resendBtn) {
                        resendBtn.addEventListener('click', async () => {
                            // Tampilkan loading di Swal
                            Swal.fire({
                                title: 'Mengirim email...',
                                text: 'Mohon tunggu sebentar',
                                allowOutsideClick: false,
                                didOpen: () => Swal.showLoading()
                            });

                            try {
                                const res = await axios.post('resend-verification', {
                                    email: unverifiedEmail
                                });

                                if (res.data.success) {
                                    Swal.fire({
                                        icon: 'success',
                                        title: 'Email Terkirim!',
                                        html: `
                                            <div style="text-align: left; padding: 10px;">
                                                <p>Email verifikasi telah dikirim ulang ke:</p>
                                                <p style="font-weight: bold; color: #7b2cbf;">${unverifiedEmail}</p>
                                                <div style="margin-top: 15px; padding: 12px; background: #f8f5fb; border-radius: 8px;">
                                                    <p style="margin-bottom: 8px; font-size: 14px;">
                                                        <i class="fas fa-lightbulb me-2"></i>Selanjutnya:
                                                    </p>
                                                    <ul style="padding-left: 20px; margin-bottom: 0; font-size: 13px;">
                                                        <li>Cek inbox email Anda</li>
                                                        <li>Klik link verifikasi dalam email</li>
                                                        <li>Atau gunakan kode verifikasi</li>
                                                        <li>Setelah itu Anda bisa login</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        `,
                                        confirmButtonColor: '#7b2cbf',
                                        confirmButtonText: 'OK, Saya Mengerti'
                                    }).then(() => {
                                        // Tampilkan opsi verifikasi lagi
                                        handleUnverifiedLogin(unverifiedEmail);
                                    });
                                } else {
                                    Swal.fire({
                                        icon: 'error',
                                        title: 'Gagal Mengirim',
                                        text: res.data.message || 'Terjadi kesalahan',
                                        confirmButtonColor: '#dc3545',
                                    });
                                }
                            } catch (error) {
                                console.error('Resend error:', error);
                                Swal.fire({
                                    icon: 'error',
                                    title: 'Kesalahan',
                                    text: 'Gagal mengirim email. Silakan coba lagi nanti.',
                                    confirmButtonColor: '#dc3545',
                                });
                            }
                        });
                    }

                    // Handler untuk masuk kode manual
                    if (codeBtn) {
                        codeBtn.addEventListener('click', () => {
                            Swal.close(); // Tutup dialog sebelumnya

                            // Tampilkan dialog input kode
                            Swal.fire({
                                title: 'Masukkan Kode Verifikasi',
                                html: `
                                    <div style="text-align: left; padding: 10px;">
                                        <p>Masukkan kode 6 digit dari email:</p>
                                        <p style="font-weight: bold; color: #7b2cbf; margin-bottom: 15px;">${unverifiedEmail}</p>
                                        
                                        <div style="display: flex; gap: 10px; justify-content: center; margin: 20px 0;">
                                            <input type="text" id="code1" class="code-input" maxlength="1" style="width: 50px; height: 60px; text-align: center; font-size: 24px; border: 2px solid #e8d5ff; border-radius: 8px;">
                                            <input type="text" id="code2" class="code-input" maxlength="1" style="width: 50px; height: 60px; text-align: center; font-size: 24px; border: 2px solid #e8d5ff; border-radius: 8px;">
                                            <input type="text" id="code3" class="code-input" maxlength="1" style="width: 50px; height: 60px; text-align: center; font-size: 24px; border: 2px solid #e8d5ff; border-radius: 8px;">
                                            <input type="text" id="code4" class="code-input" maxlength="1" style="width: 50px; height: 60px; text-align: center; font-size: 24px; border: 2px solid #e8d5ff; border-radius: 8px;">
                                            <input type="text" id="code5" class="code-input" maxlength="1" style="width: 50px; height: 60px; text-align: center; font-size: 24px; border: 2px solid #e8d5ff; border-radius: 8px;">
                                            <input type="text" id="code6" class="code-input" maxlength="1" style="width: 50px; height: 60px; text-align: center; font-size: 24px; border: 2px solid #e8d5ff; border-radius: 8px;">
                                        </div>
                                        
                                        <input type="hidden" id="fullCode">
                                        
                                        <div id="codeError" style="color: #dc3545; font-size: 13px; margin-top: 10px; display: none;">
                                            <i class="fas fa-exclamation-circle me-2"></i>
                                            <span id="errorText">Kode salah</span>
                                        </div>
                                        
                                        <p style="font-size: 12px; color: #666; margin-top: 15px;">
                                            <i class="fas fa-info-circle me-2"></i>
                                            Kode ini dikirim ke email Anda saat registrasi
                                        </p>
                                    </div>
                                `,
                                showCancelButton: true,
                                confirmButtonText: 'Verifikasi',
                                cancelButtonText: 'Batal',
                                confirmButtonColor: '#7b2cbf',
                                cancelButtonColor: '#6c757d',
                                allowOutsideClick: false,
                                preConfirm: async () => {
                                    // Collect code
                                    const code1 = document.getElementById('code1').value;
                                    const code2 = document.getElementById('code2').value;
                                    const code3 = document.getElementById('code3').value;
                                    const code4 = document.getElementById('code4').value;
                                    const code5 = document.getElementById('code5').value;
                                    const code6 = document.getElementById('code6').value;

                                    const fullCode = code1 + code2 + code3 + code4 + code5 + code6;

                                    if (fullCode.length !== 6) {
                                        document.getElementById('errorText').textContent = 'Kode harus 6 digit';
                                        document.getElementById('codeError').style.display = 'block';
                                        return false;
                                    }

                                    try {
                                        const response = await axios.post('verify-code', {
                                            email: unverifiedEmail,
                                            full_code: fullCode
                                        });

                                        if (response.data.success) {
                                            return response.data;
                                        } else {
                                            document.getElementById('errorText').textContent = response.data.message;
                                            document.getElementById('codeError').style.display = 'block';
                                            return false;
                                        }
                                    } catch (error) {
                                        document.getElementById('errorText').textContent = 'Terjadi kesalahan';
                                        document.getElementById('codeError').style.display = 'block';
                                        return false;
                                    }
                                }
                            }).then((result) => {
                                if (result.isConfirmed && result.value) {
                                    // Verifikasi berhasil
                                    Swal.fire({
                                        icon: 'success',
                                        title: 'Verifikasi Berhasil!',
                                        text: 'Akun Anda sekarang aktif. Anda akan diarahkan ke dashboard.',
                                        confirmButtonColor: '#7b2cbf',
                                    }).then(() => {
                                        window.location.href = '/mahasiswa';
                                    });
                                } else if (result.isDismissed) {
                                    // User membatalkan, tampilkan opsi lagi
                                    handleUnverifiedLogin(unverifiedEmail);
                                }
                            });

                            // Auto-focus logic untuk input kode
                            setTimeout(() => {
                                const codeInputs = document.querySelectorAll('.code-input');
                                codeInputs.forEach((input, index) => {
                                    input.addEventListener('input', (e) => {
                                        // Auto move to next
                                        if (e.target.value.length === 1 && index < codeInputs.length - 1) {
                                            codeInputs[index + 1].focus();
                                        }
                                    });

                                    input.addEventListener('keydown', (e) => {
                                        // Handle backspace
                                        if (e.key === 'Backspace' && !e.target.value && index > 0) {
                                            codeInputs[index - 1].focus();
                                        }
                                    });
                                });

                                // Focus first input
                                if (codeInputs[0]) {
                                    codeInputs[0].focus();
                                }
                            }, 100);
                        });
                    }
                }, 100);
            } else {
                // Error lain (bukan karena verifikasi)
                showAlert({
                    type: "error",
                    title: "Login Gagal",
                    message: err.response?.data?.message || "Email atau password salah",
                });
                setLoading(false);
            }
        } finally {
            setLoading(false);
        }
    };

    /**
     * 🔄 Handle Unverified Login (Reusable function)
     */
    const handleUnverifiedLogin = (unverifiedEmail) => {
        Swal.fire({
            icon: 'warning',
            title: 'Email Belum Diverifikasi',
            html: `
                <div style="text-align: left; padding: 10px;">
                    <p>Email <strong>${unverifiedEmail}</strong> belum diverifikasi.</p>
                    <p style="font-size: 14px; margin-bottom: 20px;">
                        Anda harus verifikasi email terlebih dahulu.
                    </p>
                    <div style="display: flex; gap: 10px;">
                        <button id="resendBtn" class="btn" 
                            style="flex: 1; background: #7b2cbf; color: white; padding: 10px; border-radius: 8px;">
                            <i class="fas fa-redo me-2"></i> Kirim Ulang
                        </button>
                        <button id="codeBtn" class="btn" 
                            style="flex: 1; background: #9d4edd; color: white; padding: 10px; border-radius: 8px;">
                            <i class="fas fa-key me-2"></i> Masukkan Kode
                        </button>
                    </div>
                </div>
            `,
            showCancelButton: true,
            cancelButtonText: 'Tutup',
            showConfirmButton: false,
            confirmButtonColor: "#7b2cbf",
            width: 450,
        }).then(() => {
            setLoading(false);
        });

        // Set up button handlers
        setTimeout(() => {
            const resendBtn = document.getElementById('resendBtn');
            const codeBtn = document.getElementById('codeBtn');

            if (resendBtn) {
                resendBtn.addEventListener('click', async () => {
                    Swal.fire({
                        title: 'Mengirim...',
                        text: 'Mohon tunggu',
                        allowOutsideClick: false,
                        didOpen: () => Swal.showLoading()
                    });

                    try {
                        const res = await axios.post('resend-verification', {
                            email: unverifiedEmail
                        });

                        Swal.close();

                        if (res.data.success) {
                            Swal.fire({
                                icon: 'success',
                                title: 'Email Terkirim!',
                                html: `
                                    <div style="text-align: left;">
                                        <p>Email verifikasi telah dikirim ulang.</p>
                                        <p style="font-weight: bold; color: #7b2cbf;">${unverifiedEmail}</p>
                                        <div style="margin-top: 15px; padding: 12px; background: #f8f5fb; border-radius: 8px; font-size: 13px;">
                                            <p><i class="fas fa-lightbulb me-2"></i>Tips:</p>
                                            <ul style="padding-left: 20px; margin-bottom: 0;">
                                                <li>Cek folder <strong>Spam/Promosi</strong></li>
                                                <li>Link berlaku <strong>24 jam</strong></li>
                                                <li>Setelah verifikasi, login kembali</li>
                                            </ul>
                                        </div>
                                    </div>
                                `,
                                confirmButtonColor: '#7b2cbf',
                                confirmButtonText: 'OK'
                            });
                        }
                    } catch (error) {
                        Swal.fire({
                            icon: 'error',
                            title: 'Gagal',
                            text: 'Gagal mengirim email',
                            confirmButtonColor: '#dc3545',
                        });
                    }
                });
            }

            if (codeBtn) {
                codeBtn.addEventListener('click', () => {
                    // Redirect ke halaman input kode
                    window.location.href = `/verify-code?email=${encodeURIComponent(unverifiedEmail)}`;
                });
            }
        }, 100);
    };

    return (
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
            {/* BLUR DECORATION */}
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

            {/* LOGIN CARD */}
            <div
                className="card border-0 p-4 position-relative"
                style={{
                    width: 420,
                    borderRadius: 20,
                    backdropFilter: "blur(15px)",
                    background: "rgba(255, 255, 255, 0.88)",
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
                                "linear-gradient(135deg, #7b2cbf, #9d4edd)",
                            color: "#fff",
                        }}
                    >
                        <i className="fas fa-user-lock fa-lg"></i>
                    </div>

                    <h4 className="fw-bold text-purple mb-1">
                        Login LMS FKIP
                    </h4>
                    <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                        Sistem Pembelajaran Digital Fakultas
                    </p>
                </div>

                {/* FORM */}
                <form onSubmit={handleLogin}>
                    {/* EMAIL */}
                    <div className="mb-3">
                        <label className="form-label fw-medium">Email</label>
                        <div className="input-group">
                            <span className="input-group-text">
                                <i className="fas fa-envelope text-muted"></i>
                            </span>
                            <input
                                type="email"
                                className="form-control"
                                placeholder="email@trunojoyo.ac.id"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>
                    </div>

                    {/* PASSWORD */}
                    <div className="mb-4">
                        <label className="form-label fw-medium">Password</label>
                        <div className="input-group">
                            <span className="input-group-text">
                                <i className="fas fa-lock text-muted"></i>
                            </span>

                            <input
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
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
                                    className={`fas ${showPassword
                                        ? "fa-eye-slash"
                                        : "fa-eye"
                                        }`}
                                ></i>
                            </span>
                        </div>
                    </div>

                    {/* VERIFICATION INFO */}
                    <div className="mb-3" style={{ fontSize: 13 }}>
                        <div className="alert alert-info py-2 mb-0" style={{ background: '#f8f5fb', borderColor: '#e8d5ff' }}>
                            <i className="fas fa-info-circle me-2"></i>
                            <span>Email harus diverifikasi sebelum login</span>
                        </div>
                    </div>

                    {/* BUTTON LOGIN */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn w-100 fw-semibold text-white d-flex align-items-center justify-content-center gap-2"
                        style={{
                            background: loading
                                ? "#b388eb"
                                : "linear-gradient(135deg, #7b2cbf, #9d4edd)",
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
                                    aria-hidden="true"
                                ></span>
                                <span>Memproses...</span>
                            </>
                        ) : (
                            "Masuk"
                        )}
                    </button>
                </form>

                {/* REGISTER & HOME */}
                <div className="text-center mt-4">
                    <p className="mb-1">
                        Belum punya akun?{" "}
                        <a
                            href="/register"
                            className="text-purple fw-semibold"
                        >
                            Registrasi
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
                        © {new Date().getFullYear()} FKIP Learning Management
                        System
                    </small>
                </div>
            </div>

            {/* INLINE CSS */}
            <style>{`
                .text-purple {
                    color: #7b2cbf;
                }
                .form-control:focus {
                    border-color: #9d4edd;
                    box-shadow: 0 0 8px rgba(157, 78, 221, 0.25);
                }
                .input-group-text {
                    background-color: #f8f5fb;
                    border-right: 0;
                }
                .input-group .form-control {
                    border-left: 0;
                }
                .cursor-pointer {
                    cursor: pointer;
                }
                .input-group-text:hover i {
                    color: #7b2cbf;
                }
                .code-input:focus {
                    border-color: #9d4edd !important;
                    box-shadow: 0 0 0 2px rgba(157, 78, 221, 0.25) !important;
                    outline: none;
                }
            `}</style>
        </div>
    );
}