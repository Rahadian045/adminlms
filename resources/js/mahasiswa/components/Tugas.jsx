import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";

export default function Tugas() {
    const [tugasData, setTugasData] = useState([]);
    const [kelasData, setKelasData] = useState(null);
    const [userData, setUserData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadingTask, setLoadingTask] = useState(null);

    useEffect(() => {
        const app = document.getElementById("app");
        
        if (app) {
            try {
                const tugas = JSON.parse(app.dataset.tugas || "[]");
                const user = JSON.parse(app.dataset.user || "{}");
                const tugasDikerjakan = JSON.parse(app.dataset.tugasDikerjakan || "{}");
                
                // Format data tugas dengan status pengerjaan
                const processedTugas = tugas.map(t => {
                    const simpanTugas = tugasDikerjakan[t.id_tugas];
                    const isTerlambat = isTugasTerlambat(t.deadline, simpanTugas?.waktu_pengumpulan);
                    
                    return {
                        ...t,
                        formatted_deadline: formatTanggal(t.deadline),
                        formatted_waktu_pengumpulan: simpanTugas?.waktu_pengumpulan 
                            ? formatTanggalWaktu(simpanTugas.waktu_pengumpulan) 
                            : null,
                        time_left: calculateTimeLeft(t.deadline),
                        days_left: calculateDaysLeft(t.deadline),
                        simpan_tugas: simpanTugas,
                        status: getTugasStatus(simpanTugas, t.deadline),
                        is_expired: new Date() > new Date(t.deadline),
                        is_terlambat: isTerlambat,
                        nilai: simpanTugas?.nilai || null,
                        catatan_dosen: simpanTugas?.catatan_dosen || null
                    };
                });
                
                setTugasData(processedTugas);
                setUserData(user);
                
                const kelas = window.kelasData || {
                    nama_mata_kuliah: app.dataset.namamatkul || "Mata Kuliah",
                    kode_mata_kuliah: app.dataset.kodematkul || null,
                    dosen: window.dosenData || null,
                    prodi: window.prodiData || null
                };
                setKelasData(kelas);
            } catch (error) {
                console.error("Error parsing tugas data:", error);
            }
        }
        
        setIsLoading(false);
    }, []);

    const isTugasTerlambat = (deadlineTugas, waktuPengumpulan) => {
        if (!deadlineTugas || !waktuPengumpulan) return false;
        return new Date(waktuPengumpulan) > new Date(deadlineTugas);
    };

    const getTugasStatus = (simpanTugas, deadline) => {
        if (!simpanTugas) return "belum_dikerjakan";
        
        if (simpanTugas.status === "dinilai") return "dinilai";
        if (simpanTugas.status === "terlambat") return "terlambat";
        if (simpanTugas.waktu_pengumpulan) {
            return isTugasTerlambat(deadline, simpanTugas.waktu_pengumpulan) 
                ? "terlambat" 
                : "dikumpulkan";
        }
        return "draft";
    };

    const calculateDaysLeft = (deadline) => {
        if (!deadline) return null;
        const now = new Date();
        const deadlineDate = new Date(deadline);
        const diffTime = deadlineDate - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const calculateTimeLeft = (deadline) => {
        if (!deadline) return "";
        const now = new Date();
        const deadlineDate = new Date(deadline);
        const diffTime = deadlineDate - now;
        
        if (diffTime < 0) return "Waktu Habis";
        
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        if (diffDays > 0) return `${diffDays} hari ${diffHours} jam`;
        if (diffHours > 0) return `${diffHours} jam`;
        
        const diffMinutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));
        return `${diffMinutes} menit`;
    };

    const formatTanggal = (tanggal) => {
        if (!tanggal) return "-";
        return new Date(tanggal).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatTanggalWaktu = (tanggal) => {
        if (!tanggal) return "-";
        return new Date(tanggal).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "dinilai": return "success";
            case "terlambat": return "danger";
            case "dikumpulkan": return "primary";
            case "draft": return "warning";
            case "belum_dikerjakan": return "secondary";
            default: return "secondary";
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case "dinilai": return "Sudah Dinilai";
            case "terlambat": return "Terlambat";
            case "dikumpulkan": return "Sudah Dikumpulkan";
            case "draft": return "Draft (Belum Submit)";
            case "belum_dikerjakan": return "Belum Dikerjakan";
            default: return "Tidak Diketahui";
        }
    };

    const getTimeLeftColor = (daysLeft) => {
        if (daysLeft === null) return "text-muted";
        if (daysLeft <= 0) return "text-danger fw-bold";
        if (daysLeft <= 3) return "text-warning fw-semibold";
        return "text-success";
    };

    const getBadgeStatus = (tugas) => {
        if (tugas.status === "dinilai") return "success";
        if (tugas.status === "terlambat") return "danger";
        if (tugas.status === "dikumpulkan") return "primary";
        if (tugas.status === "draft") return "warning";
        if (tugas.is_expired) return "secondary";
        return "success"; // aktif
    };

    const getBadgeText = (tugas) => {
        if (tugas.status === "dinilai") return "Sudah Dinilai";
        if (tugas.status === "terlambat") return "Terlambat";
        if (tugas.status === "dikumpulkan") return "Sudah Dikumpulkan";
        if (tugas.status === "draft") return "Draft";
        if (tugas.is_expired) return "Waktu Habis";
        return "Aktif";
    };

    const mulaiTugas = async (idTugas, tugasName) => {
        const confirm = await Swal.fire({
            title: "Mulai Kerjakan Tugas?",
            html: `
                <div class="text-start">
                    <p><strong>Peserta:</strong> ${userData?.name || 'Mahasiswa'}</p>
                    <p><strong>Tugas:</strong> ${tugasName}</p>
                    <p class="text-muted small">Pastikan koneksi internet stabil sebelum memulai.</p>
                </div>
            `,
            icon: "info",
            showCancelButton: true,
            confirmButtonText: "Mulai Sekarang",
            cancelButtonText: "Nanti Saja",
            confirmButtonColor: "#6f42c1",
            cancelButtonColor: "#6c757d",
            reverseButtons: true
        });

        if (!confirm.isConfirmed) return;

        setLoadingTask(idTugas);
        
        try {
            // Request fullscreen mode
            const el = document.documentElement;
            if (el.requestFullscreen) {
                await el.requestFullscreen();
            } else if (el.webkitRequestFullscreen) {
                await el.webkitRequestFullscreen();
            }

            const res = await axios.post("/mahasiswa/ujian/mulai", {
                id_tugas: idTugas,
            });

            window.location.href = res.data.redirect;
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Gagal Memulai",
                text: error.response?.data?.message || "Tidak dapat memulai tugas",
                confirmButtonColor: "#6f42c1"
            });
        } finally {
            setLoadingTask(null);
        }
    };

    const lihatHasil = (tugas) => {
        const simpanTugas = tugas.simpan_tugas;
        
        let html = `
            <div class="text-start">
                <p><strong>Tugas:</strong> ${tugas.nama_soal}</p>
                <p><strong>Status:</strong> <span class="badge bg-${getStatusColor(tugas.status)}">${getStatusText(tugas.status)}</span></p>
        `;
        
        if (simpanTugas?.waktu_pengumpulan) {
            html += `<p><strong>Waktu Pengumpulan:</strong> ${tugas.formatted_waktu_pengumpulan}</p>`;
            
            if (tugas.is_terlambat) {
                html += `<p class="text-danger"><i class="fas fa-exclamation-triangle me-1"></i>Dikumpulkan terlambat</p>`;
            }
        }
        
        if (tugas.nilai) {
            html += `<p><strong>Nilai:</strong> <span class="fw-bold text-primary">${tugas.nilai}</span></p>`;
        }
        
        if (tugas.catatan_dosen) {
            html += `<p><strong>Catatan Dosen:</strong><br>${tugas.catatan_dosen}</p>`;
        }
        
        if (!simpanTugas) {
            html += `<p class="text-muted"><i class="fas fa-info-circle me-1"></i>Belum mengerjakan tugas ini</p>`;
        }
        
        html += `</div>`;
        
        Swal.fire({
            title: "Detail Tugas",
            html: html,
            icon: "info",
            confirmButtonColor: "#6f42c1",
            width: "600px"
        });
    };

    const getButtonText = (tugas) => {
        if (tugas.status === "belum_dikerjakan" && !tugas.is_expired) return "Mulai";
        if (tugas.status === "draft") return "Lanjutkan";
        if (tugas.status === "dinilai" || tugas.status === "dikumpulkan" || tugas.status === "terlambat") return "Lihat Hasil";
        if (tugas.is_expired) return "Waktu Habis";
        return "Mulai";
    };

    const getButtonAction = (tugas) => {
        if (tugas.status === "belum_dikerjakan" && !tugas.is_expired) {
            return () => mulaiTugas(tugas.id_tugas, tugas.nama_soal);
        }
        if (tugas.status === "draft") {
            return () => mulaiTugas(tugas.id_tugas, tugas.nama_soal);
        }
        return () => lihatHasil(tugas);
    };

    const getButtonDisabled = (tugas, loadingTask) => {
        if (tugas.is_expired && tugas.status === "belum_dikerjakan") return true;
        return loadingTask === tugas.id_tugas;
    };

    if (isLoading) {
        return (
            <section className="mk-section pt-5">
                <div className="container text-center py-5">
                    <div className="spinner-border text-purple" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Memuat data tugas...</p>
                </div>
            </section>
        );
    }

    const tugasSudahDikumpulkan = tugasData.filter(t => 
        ["dinilai", "dikumpulkan", "terlambat"].includes(t.status)
    ).length;

    const tugasBelumDikerjakan = tugasData.filter(t => 
        t.status === "belum_dikerjakan" && !t.is_expired
    ).length;

    const tugasDraft = tugasData.filter(t => 
        t.status === "draft"
    ).length;

    const tugasExpired = tugasData.filter(t => 
        t.is_expired && t.status === "belum_dikerjakan"
    ).length;

    return (
        <section className="mk-section">
            <div className="container">
                {/* HEADER BANNER */}
                <div className="mk-card mb-5" style={{
                    background: 'linear-gradient(135deg, #6f42c1 0%, #8a2be2 100%)',
                    borderRadius: '24px',
                    padding: '2.5rem',
                    color: 'white',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 15px 35px rgba(111, 66, 193, 0.2)'
                }}>
                    <div className="row align-items-center">
                        <div className="col-lg-8">
                            <div className="d-flex align-items-center mb-3">
                                <div style={{
                                    width: '70px',
                                    height: '70px',
                                    background: 'rgba(255, 255, 255, 0.15)',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '28px',
                                    backdropFilter: 'blur(10px)',
                                    marginRight: '1rem'
                                }}>
                                    <i className="fas fa-file-alt"></i>
                                </div>
                                <div>
                                    <h1 className="h2 fw-bold mb-2 text-white">
                                        {kelasData?.nama_mata_kuliah || "Mata Kuliah"}
                                    </h1>
                                    <div className="d-flex align-items-center gap-4">
                                        <span style={{
                                            background: 'rgba(255, 255, 255, 0.15)',
                                            padding: '0.5rem 1rem',
                                            borderRadius: '50px',
                                            fontSize: '0.9rem',
                                            backdropFilter: 'blur(10px)'
                                        }}>
                                            <i className="fas fa-hashtag me-1"></i>
                                            {kelasData?.kode_mata_kuliah || "Kode tidak tersedia"}
                                        </span>
                                        {kelasData?.dosen?.nama && (
                                            <span style={{ opacity: 0.85 }}>
                                                <i className="fas fa-user-tie me-1"></i>
                                                {kelasData.dosen.nama}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <p style={{ opacity: 0.85, marginBottom: 0, maxWidth: '600px' }}>
                                <i className="fas fa-info-circle me-2"></i>
                                Kerjakan tugas dan ujian yang aktif sesuai jadwal
                            </p>
                        </div>
                        <div className="col-lg-4 text-lg-end">
                            <div style={{
                                background: 'rgba(255, 255, 255, 0.15)',
                                padding: '1.5rem',
                                borderRadius: '20px',
                                backdropFilter: 'blur(10px)',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                display: 'inline-block',
                                minWidth: '150px',
                                textAlign: 'center'
                            }}>
                                <h2 className="fw-bold mb-0 text-white">{tugasData.length}</h2>
                                <p style={{ margin: '0.5rem 0 0', opacity: 0.85 }}>Total Tugas</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* STATS CARD */}
                <div className="mk-card mb-5">
                    <div className="row">
                        <div className="col-6 col-md-3">
                            <div className="text-center p-3">
                                <h3 className="text-purple fw-bold">{tugasBelumDikerjakan}</h3>
                                <small className="text-muted">Belum Dikerjakan</small>
                            </div>
                        </div>
                        <div className="col-6 col-md-3">
                            <div className="text-center p-3">
                                <h3 className="text-success fw-bold">{tugasSudahDikumpulkan}</h3>
                                <small className="text-muted">Sudah Dikumpulkan</small>
                            </div>
                        </div>
                        <div className="col-6 col-md-3">
                            <div className="text-center p-3">
                                <h3 className="text-warning fw-bold">{tugasDraft}</h3>
                                <small className="text-muted">Draft</small>
                            </div>
                        </div>
                        <div className="col-6 col-md-3">
                            <div className="text-center p-3">
                                <h3 className="text-danger fw-bold">{tugasExpired}</h3>
                                <small className="text-muted">Waktu Habis</small>
                            </div>
                        </div>
                    </div>
                </div>

                {/* INFO CARD */}
                <div className="mk-card mb-5">
                    <div className="row align-items-center">
                        <div className="col-md-8">
                            <h5 className="fw-bold text-purple mb-2">
                                <i className="fas fa-bell me-2"></i>
                                Informasi Tugas
                            </h5>
                            <p className="text-muted mb-0">
                                Setiap tugas hanya dapat dikerjakan satu kali. Pastikan untuk menyelesaikan sebelum deadline.
                            </p>
                        </div>
                        <div className="col-md-4 text-md-end">
                            <span className="badge bg-purple-light text-purple px-3 py-2">
                                <i className="fas fa-user-graduate me-1"></i>
                                {userData?.name || 'Mahasiswa'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* TUGAS LIST */}
                <div className="mk-card">
                    {tugasData.length === 0 ? (
                        <div className="text-center py-5">
                            <div className="mb-4">
                                <i className="fas fa-clipboard-list fa-4x text-muted opacity-50"></i>
                            </div>
                            <h4 className="fw-semibold text-muted mb-3">
                                Tidak ada tugas aktif
                            </h4>
                            <p className="text-muted mb-4">
                                Saat ini belum ada tugas atau ujian yang aktif untuk dikerjakan
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                                <div>
                                    <h5 className="fw-bold text-purple mb-0">
                                        <i className="fas fa-list me-2"></i>
                                        Daftar Tugas & Ujian
                                    </h5>
                                    <small className="text-muted">
                                        {tugasData.length} tugas tersedia
                                    </small>
                                </div>
                                <div className="d-flex gap-2">
                                    <span className="badge bg-purple-light text-purple px-3 py-2">
                                        <i className="fas fa-user-graduate me-1"></i>
                                        {userData?.name || 'Mahasiswa'}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="tugas-list">
                                {tugasData.map((t, index) => (
                                    <div
                                        key={index}
                                        className="tugas-item p-4 mb-3"
                                        style={{
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            borderLeft: `5px solid ${getStatusColor(t.status) === 'success' ? '#28a745' : 
                                                       getStatusColor(t.status) === 'danger' ? '#dc3545' : 
                                                       getStatusColor(t.status) === 'primary' ? '#007bff' : 
                                                       getStatusColor(t.status) === 'warning' ? '#ffc107' : '#6f42c1'}`,
                                            background: 'white',
                                            border: '1px solid rgba(111, 66, 193, 0.1)'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.boxShadow = '0 5px 20px rgba(111, 66, 193, 0.1)';
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.boxShadow = 'none';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                        }}
                                    >
                                        <div className="d-flex justify-content-between align-items-start">
                                            <div className="d-flex align-items-start gap-4 flex-grow-1">
                                                <div className="flex-shrink-0">
                                                    <div style={{
                                                        width: '50px',
                                                        height: '50px',
                                                        background: t.status === 'belum_dikerjakan' ? 'rgba(111, 66, 193, 0.1)' :
                                                                   t.status === 'dinilai' ? 'rgba(40, 167, 69, 0.1)' :
                                                                   t.status === 'terlambat' ? 'rgba(220, 53, 69, 0.1)' :
                                                                   t.status === 'dikumpulkan' ? 'rgba(0, 123, 255, 0.1)' :
                                                                   'rgba(255, 193, 7, 0.1)',
                                                        borderRadius: '12px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: '1.5rem',
                                                        color: t.status === 'belum_dikerjakan' ? '#6f42c1' :
                                                               t.status === 'dinilai' ? '#28a745' :
                                                               t.status === 'terlambat' ? '#dc3545' :
                                                               t.status === 'dikumpulkan' ? '#007bff' : '#ffc107'
                                                    }}>
                                                        <i className={`fas fa-${
                                                            t.status === 'dinilai' ? 'star' : 
                                                            t.status === 'terlambat' ? 'exclamation-triangle' :
                                                            t.status === 'dikumpulkan' ? 'paper-plane' :
                                                            t.status === 'draft' ? 'edit' : 'clipboard-list'
                                                        }`}></i>
                                                    </div>
                                                </div>
                                                
                                                <div className="flex-grow-1">
                                                    <div className="d-flex align-items-start justify-content-between mb-2">
                                                        <h6 className="fw-bold text-dark mb-0">
                                                            {t.nama_soal}
                                                        </h6>
                                                        <div className="d-flex gap-2">
                                                            <span className={`badge bg-${getBadgeStatus(t)}`}>
                                                                <i className={`fas fa-${
                                                                    t.status === 'dinilai' ? 'star' : 
                                                                    t.status === 'terlambat' ? 'exclamation-triangle' :
                                                                    t.status === 'dikumpulkan' ? 'check-circle' :
                                                                    t.status === 'draft' ? 'edit' : 'clock'
                                                                } me-1`}></i>
                                                                {getBadgeText(t)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    
                                                    {t.deskripsi && (
                                                        <p className="text-muted mb-3">
                                                            {t.deskripsi.length > 120 
                                                                ? t.deskripsi.substring(0, 120) + '...' 
                                                                : t.deskripsi}
                                                        </p>
                                                    )}
                                                    
                                                    <div className="d-flex flex-wrap gap-4 text-muted small">
                                                        <span className={getTimeLeftColor(t.days_left)}>
                                                            <i className="fas fa-clock me-1"></i>
                                                            Sisa waktu: {t.time_left}
                                                        </span>
                                                        
                                                        <span>
                                                            <i className="fas fa-calendar-alt me-1"></i>
                                                            Deadline: {t.formatted_deadline}
                                                        </span>
                                                        
                                                        {t.formatted_waktu_pengumpulan && (
                                                            <span>
                                                                <i className="fas fa-paper-plane me-1"></i>
                                                                Dikumpulkan: {t.formatted_waktu_pengumpulan}
                                                            </span>
                                                        )}
                                                        
                                                        {t.nilai && (
                                                            <span className="text-success fw-semibold">
                                                                <i className="fas fa-star me-1"></i>
                                                                Nilai: {t.nilai}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="flex-shrink-0 ms-4">
                                                <div className="d-flex flex-column gap-2">
                                                    <button 
                                                        className={`btn btn-sm rounded-pill px-4 ${
                                                            t.status === 'belum_dikerjakan' && !t.is_expired ? 'btn-purple' :
                                                            t.status === 'draft' ? 'btn-warning' :
                                                            t.status === 'dinilai' || t.status === 'dikumpulkan' || t.status === 'terlambat' ? 'btn-outline-purple' :
                                                            'btn-secondary'
                                                        }`}
                                                        disabled={getButtonDisabled(t, loadingTask)}
                                                        onClick={getButtonAction(t)}
                                                    >
                                                        {loadingTask === t.id_tugas ? (
                                                            <>
                                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                                Memulai...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <i className={`fas fa-${
                                                                    t.status === 'belum_dikerjakan' && !t.is_expired ? 'play' :
                                                                    t.status === 'draft' ? 'edit' :
                                                                    'eye'
                                                                } me-1`}></i>
                                                                {getButtonText(t)}
                                                            </>
                                                        )}
                                                    </button>
                                                    
                                                    {t.status === 'dinilai' && t.nilai && (
                                                        <span className="text-center text-success small">
                                                            <i className="fas fa-check-circle me-1"></i>
                                                            Sudah dinilai
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* LEGENDA STATUS */}
                <div className="mk-card mt-4">
                    <h5 className="fw-bold text-purple mb-3">
                        <i className="fas fa-info-circle me-2"></i>
                        Legenda Status Tugas
                    </h5>
                    <div className="row">
                        <div className="col-md-6">
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <span className="badge bg-success" style={{width: '20px', height: '20px'}}></span>
                                <small className="text-muted">Sudah Dinilai - Tugas sudah dinilai dosen</small>
                            </div>
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <span className="badge bg-primary" style={{width: '20px', height: '20px'}}></span>
                                <small className="text-muted">Sudah Dikumpulkan - Tugas sudah dikumpulkan</small>
                            </div>
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <span className="badge bg-danger" style={{width: '20px', height: '20px'}}></span>
                                <small className="text-muted">Terlambat - Dikumpulkan melewati deadline</small>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <span className="badge bg-warning" style={{width: '20px', height: '20px'}}></span>
                                <small className="text-muted">Draft - Sudah mulai tapi belum submit</small>
                            </div>
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <span className="badge bg-success" style={{width: '20px', height: '20px'}}></span>
                                <small className="text-muted">Aktif - Belum dikerjakan, deadline masih berlaku</small>
                            </div>
                            <div className="d-flex align-items-center gap-2 mb-2">
                                <span className="badge bg-secondary" style={{width: '20px', height: '20px'}}></span>
                                <small className="text-muted">Waktu Habis - Deadline sudah lewat</small>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <div className="text-center mt-5 pt-4 border-top">
                    <p className="text-muted mb-3">
                        <i className="fas fa-shield-alt me-2"></i>
                        Kerjakan tugas dengan integritas akademik yang tinggi
                    </p>
                    <div className="d-flex justify-content-center gap-4 flex-wrap">
                        <small className="text-muted">
                            <i className="fas fa-user-graduate me-1"></i>
                            Peserta: {userData?.name || 'Mahasiswa'}
                        </small>
                        <small className="text-muted">
                            <i className="fas fa-calendar me-1"></i>
                            {new Date().toLocaleDateString('id-ID')}
                        </small>
                        <small className="text-muted">
                            <i className="fas fa-clipboard-list me-1"></i>
                            {tugasData.length} tugas • {tugasSudahDikumpulkan} selesai
                        </small>
                    </div>
                </div>
            </div>

            <style jsx>{`
                /* BACKGROUND PATTERN SAMA SEPERTI HALAMAN LAINNYA */
                .mk-section {
                    padding-top: 120px;
                    padding-bottom: 80px;
                    background:
                        radial-gradient(circle at 1px 1px, rgba(111, 66, 193, 0.12) 1px, transparent 0),
                        linear-gradient(180deg, rgba(111, 66, 193, 0.08) 0%, rgba(111, 66, 193, 0.02) 100%);
                    background-size: 22px 22px, cover;
                    min-height: 100vh;
                }
                
                .mk-card {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    border-radius: 20px;
                    padding: 30px;
                    box-shadow: 0 15px 35px rgba(111, 66, 193, 0.15);
                    border: 1px solid rgba(111, 66, 193, 0.1);
                    margin-bottom: 24px;
                }
                
                .tugas-item {
                    position: relative;
                }
                
                .tugas-item:hover {
                    cursor: pointer;
                }
                
                .bg-purple-light {
                    background-color: rgba(111, 66, 193, 0.1) !important;
                }
                
                .text-purple {
                    color: #6f42c1 !important;
                }
                
                .btn-purple {
                    background-color: #6f42c1 !important;
                    border-color: #6f42c1 !important;
                    color: white !important;
                    transition: all 0.3s ease;
                }
                
                .btn-purple:hover {
                    background-color: #59339d !important;
                    transform: translateY(-2px);
                }
                
                .btn-outline-purple {
                    border-color: #6f42c1 !important;
                    color: #6f42c1 !important;
                    transition: all 0.3s ease;
                }
                
                .btn-outline-purple:hover {
                    background-color: #6f42c1 !important;
                    color: white !important;
                    transform: translateY(-2px);
                }
                
                @media (max-width: 992px) {
                    .mk-section {
                        padding-top: 100px;
                        padding-bottom: 60px;
                    }
                    
                    .mk-card {
                        padding: 24px;
                    }
                }
                
                @media (max-width: 768px) {
                    .mk-section {
                        padding-top: 90px;
                    }
                    
                    .tugas-item {
                        flex-direction: column;
                        gap: 20px;
                    }
                }
            `}</style>
        </section>
    );
}