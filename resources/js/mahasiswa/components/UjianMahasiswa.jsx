import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";

export default function UjianMahasiswa() {
    const app = document.getElementById("app");
    if (!app) return null;

    let soals = [];
    let tugas = {};
    let userData = {};

    try {
        soals = JSON.parse(app.dataset.soals || "[]");
        tugas = JSON.parse(app.dataset.tugas || "{}");
        userData = JSON.parse(app.dataset.user || "{}");
    } catch {
        return (
            <div className="container mt-5">
                <div className="alert alert-danger text-center">
                    Data ujian rusak
                </div>
            </div>
        );
    }

    const [jawaban, setJawaban] = useState({});
    const [fullscreenAktif, setFullscreenAktif] = useState(
        !!document.fullscreenElement
    );
    const [currentSoal, setCurrentSoal] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // 🔥 TAMBAHAN: State untuk nilai
    const [nilaiSementara, setNilaiSementara] = useState(0);
    const [totalSkor, setTotalSkor] = useState(
        soals.reduce((sum, soal) => sum + (Number(soal.skor) || 0), 0)
    );

    // 🔥 TAMBAHAN: Fungsi untuk konversi status
    const getStatusDisplay = (status) => {
        const statusMap = {
            'belum_dinilai': 'Belum Dinilai',
            'dinilai': 'Sudah Dinilai',
            'terlambat': 'Terlambat'
        };
        return statusMap[status] || status;
    };

    /* ================= FULLSCREEN ================= */
    useEffect(() => {
        const mintaFullscreen = async () => {
            const res = await Swal.fire({
                title: "Mode Layar Penuh",
                html: `
                    <div class="text-start">
                        <p><strong>Ujian:</strong> ${tugas.nama_soal || 'Ujian'}</p>
                        <p><strong>Total Skor:</strong> ${totalSkor} poin</p>
                        <p><strong>Peserta:</strong> ${userData.name || 'Mahasiswa'}</p>
                        <hr>
                        <p>Ujian <span class="text-danger fw-bold">wajib</span> dijalankan dalam mode layar penuh.</p>
                        <p class="text-danger"><i class="fas fa-exclamation-triangle me-1"></i>Keluar dari layar penuh akan menghentikan ujian secara otomatis.</p>
                    </div>
                `,
                icon: "warning",
                allowOutsideClick: false,
                allowEscapeKey: false,
                showCancelButton: true,
                confirmButtonText: "Mulai Ujian",
                cancelButtonText: "Batalkan",
                confirmButtonColor: "#4A90E2",
                cancelButtonColor: "#6c757d",
                reverseButtons: true
            });

            if (res.isConfirmed) {
                try {
                    const el = document.documentElement;
                    if (el.requestFullscreen) await el.requestFullscreen();
                    else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
                } catch (error) {
                    console.error("Fullscreen error:", error);
                }
            }
        };

        if (!fullscreenAktif) {
            mintaFullscreen();
        }

        const handleFullscreenChange = () => {
            const isFullscreen = !!document.fullscreenElement;
            setFullscreenAktif(isFullscreen);

            if (!isFullscreen) {
                keluarPaksa();
            }
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);
        document.addEventListener("webkitfullscreenchange", handleFullscreenChange);

        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
            document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
        };
    }, []);

    // 🔥 TAMBAHAN: Fungsi hitung nilai otomatis
    const hitungNilaiOtomatis = () => {
        let totalNilai = 0;
        
        soals.forEach((soal, index) => {
            const jawabanMahasiswa = jawaban[index];
            const skorSoal = soal.skor || 0;
            
            if (soal.tipe_soal === "pilihan_ganda" && jawabanMahasiswa) {
                const isCorrect = jawabanMahasiswa === soal.jawaban_benar;
                if (isCorrect) {
                    totalNilai += skorSoal;
                }
            }
            // Essay tidak dinilai otomatis
        });
        
        setNilaiSementara(totalNilai);
        return totalNilai;
    };

    // 🔥 TAMBAHAN: Update nilai setiap jawaban berubah
    useEffect(() => {
        hitungNilaiOtomatis();
    }, [jawaban]);

    const keluarPaksa = async () => {
        try {
            // Simpan jawaban terakhir sebelum keluar
            if (Object.keys(jawaban).length > 0) {
                await axios.post("/mahasiswa/ujian/keluar", {
                    id_tugas: tugas.id_tugas,
                    jawaban: jawaban
                });
            } else {
                await axios.post("/mahasiswa/ujian/keluar");
            }
            
            Swal.fire({
                icon: "error",
                title: "Ujian Dihentikan",
                html: `
                    <div class="text-start">
                        <p>Ujian telah dihentikan karena keluar dari mode layar penuh.</p>
                        <p class="text-muted small">Nilai sementara: <strong>${nilaiSementara}/${totalSkor} poin</strong></p>
                        <p class="text-muted small">Jawaban Anda telah disimpan otomatis.</p>
                    </div>
                `,
                confirmButtonColor: "#4A90E2",
            }).then(() => {
                window.location.href = `/mahasiswa/tugas/${tugas.id_kelas}`;
            });
        } catch (error) {
            console.error("Error keluar ujian:", error);
        }
    };

    const simpanJawabanOtomatis = async () => {
        try {
            if (Object.keys(jawaban).length > 0) {
                const response = await axios.post("/mahasiswa/ujian/simpan", {
                    jawaban: jawaban,
                    id_tugas: tugas.id_tugas
                });
                
                // 🔥 TAMBAHAN: Update nilai dari response
                if (response.data.data?.nilai_sementara !== undefined) {
                    setNilaiSementara(response.data.data.nilai_sementara);
                }
                
                console.log("Jawaban otomatis tersimpan");
            }
        } catch (error) {
            console.error("Gagal menyimpan otomatis:", error);
        }
    };

    const submitFinalUjian = async () => {
        if (isSubmitting) return;
        
        setIsSubmitting(true);
        
        // 🔥 TAMBAHAN: Hitung jawaban kosong
        const jawabanKosong = soals.reduce((count, soal, index) => {
            return count + (!jawaban[index] ? 1 : 0);
        }, 0);
        
        const result = await Swal.fire({
            title: "Akhiri dan Simpan Ujian?",
            html: `
                <div class="text-start">
                    <p><strong>Ringkasan Jawaban:</strong></p>
                    <ul class="text-start mb-3">
                        <li>Total soal: ${soals.length}</li>
                        <li>Telah dijawab: ${soals.length - jawabanKosong}</li>
                        <li>Belum dijawab: ${jawabanKosong}</li>
                        <li>Nilai sementara: <strong>${nilaiSementara}/${totalSkor} poin</strong></li>
                    </ul>
                    <p class="text-danger fw-semibold">Ujian tidak dapat dibuka kembali setelah diakhiri.</p>
                </div>
            `,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Ya, Akhiri dan Simpan Ujian",
            cancelButtonText: "Periksa Kembali",
            confirmButtonColor: "#dc3545",
            cancelButtonColor: "#6c757d",
            reverseButtons: true,
            showLoaderOnConfirm: true,
            preConfirm: async () => {
                try {
                    const response = await axios.post("/mahasiswa/ujian/submit", {
                        jawaban: jawaban,
                        id_tugas: tugas.id_tugas
                    });
                    
                    return response.data;
                } catch (error) {
                    Swal.showValidationMessage(`Gagal: ${error.response?.data?.message || error.message}`);
                    return false;
                }
            }
        });

        if (result.isConfirmed && result.value) {
            const data = result.value;
            const nilaiAkhir = data.data?.nilai_otomatis || nilaiSementara;
            const statusDb = data.data?.status || 'belum_dinilai';
            const statusDisplay = getStatusDisplay(statusDb);
            
            Swal.fire({
                icon: "success",
                title: "Ujian Berakhir",
                html: `
                    <div class="text-start">
                        <p>Tugas berhasil dikumpulkan!</p>
                        <p class="mb-2"><strong>Status:</strong> ${statusDisplay}</p>
                        ${typeof nilaiAkhir === 'number' ? 
                            `<p class="mb-2"><strong>Nilai Otomatis:</strong> <span class="fw-bold ${nilaiAkhir >= 70 ? 'text-success' : nilaiAkhir >= 50 ? 'text-warning' : 'text-danger'}">${nilaiAkhir} poin</span></p>` :
                            `<p class="mb-2"><strong>Catatan:</strong> ${data.data?.hanya_essay ? 'Soal essay menunggu penilaian dosen' : 'Menunggu penilaian akhir'}</p>`
                        }
                        <p class="mb-2"><strong>Waktu Pengumpulan:</strong> ${new Date(data.data.waktu_pengumpulan).toLocaleString('id-ID')}</p>
                        ${statusDb === 'terlambat' ? 
                            '<p class="text-danger"><i class="fas fa-exclamation-triangle me-1"></i>Tugas dikumpulkan terlambat</p>' : 
                            ''}
                    </div>
                `,
                confirmButtonColor: "#4A90E2",
                timer: 3000,
                timerProgressBar: true
            }).then(() => {
                window.location.href = `/mahasiswa/tugas/${tugas.id_kelas}`;
            });
        }
        
        setIsSubmitting(false);
    };

    // Simpan jawaban otomatis setiap 30 detik
    useEffect(() => {
        const autoSaveInterval = setInterval(simpanJawabanOtomatis, 30000);
        return () => clearInterval(autoSaveInterval);
    }, [jawaban]);

    // Cek deadline tugas
    useEffect(() => {
        if (tugas.deadline) {
            const deadline = new Date(tugas.deadline);
            const now = new Date();
            
            if (now > deadline) {
                Swal.fire({
                    icon: "error",
                    title: "Waktu Habis",
                    text: "Waktu pengerjaan ujian sudah habis",
                    confirmButtonColor: "#4A90E2",
                }).then(() => {
                    window.location.href = `/mahasiswa/tugas/${tugas.id_kelas}`;
                });
            }
        }
    }, []);

    if (!soals.length) {
        return (
            <div className="container mt-5 text-center">
                <div className="alert alert-warning">
                    Soal belum tersedia
                </div>
            </div>
        );
    }

    /* ================= RENDER ================= */
    return (
        <section className="ujian-section">
            <div className="container-fluid">
                {/* 🔥 TAMBAHAN: Panel nilai sementara */}
                <div className="ujian-score-panel">
                    <div className="container">
                        <div className="row align-items-center">
                            <div className="col-md-8">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="score-icon">
                                        <i className="fas fa-chart-line"></i>
                                    </div>
                                    <div>
                                        <div className="score-label">Nilai Sementara</div>
                                        <div className="score-value">
                                            <span className="score-number">{nilaiSementara}</span>
                                            <span className="score-divider">/</span>
                                            <span className="score-total">{totalSkor} poin</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 text-end">
                                <div className="score-progress">
                                    <div className="progress" style={{height: "6px"}}>
                                        <div 
                                            className={`progress-bar ${nilaiSementara >= totalSkor * 0.7 ? 'bg-success' : nilaiSementara >= totalSkor * 0.5 ? 'bg-warning' : 'bg-danger'}`}
                                            style={{width: `${totalSkor > 0 ? (nilaiSementara / totalSkor) * 100 : 0}%`}}
                                        ></div>
                                    </div>
                                    <small className="text-muted">
                                        {totalSkor > 0 ? Math.round((nilaiSementara / totalSkor) * 100) : 0}% tercapai
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* MAIN CONTENT */}
                <div className="ujian-container">
                    <div className="row">
                        {/* SOAL NAVIGATION */}
                        <div className="col-lg-3 col-xl-2">
                            <div className="ujian-sidebar">
                                <h6 className="ujian-sidebar-title">
                                    <i className="fas fa-list-ol me-2"></i>
                                    Daftar Soal
                                </h6>
                                <div className="ujian-nav-buttons">
                                    {soals.map((soal, index) => {
                                        const isAnswered = jawaban[index];
                                        const isCorrect = soal.tipe_soal === "pilihan_ganda" && 
                                                         jawaban[index] === soal.jawaban_benar;
                                        
                                        return (
                                            <button
                                                key={index}
                                                className={`ujian-nav-btn ${currentSoal === index ? 'active' : ''} 
                                                          ${isAnswered ? 'answered' : ''}
                                                          ${isCorrect ? 'correct-answered' : ''}`}
                                                onClick={() => setCurrentSoal(index)}
                                                title={`Soal ${index + 1} - ${soal.skor || 0} poin`}
                                            >
                                                {index + 1}
                                            </button>
                                        );
                                    })}
                                </div>
                                
                                <div className="ujian-sidebar-info mt-4">
                                    <div className="ujian-info-item">
                                        <span className="ujian-info-label">Total Soal:</span>
                                        <span className="ujian-info-value">{soals.length}</span>
                                    </div>
                                    <div className="ujian-info-item">
                                        <span className="ujian-info-label">Terjawab:</span>
                                        <span className="ujian-info-value">{Object.keys(jawaban).length}</span>
                                    </div>
                                    <div className="ujian-info-item">
                                        <span className="ujian-info-label">Tipe:</span>
                                        <span className="ujian-info-value">{soals[0]?.tipe_soal === 'pilihan_ganda' ? 'Pilihan Ganda' : 'Essay'}</span>
                                    </div>
                                    {/* 🔥 TAMBAHAN: Info skor */}
                                    <div className="ujian-info-item">
                                        <span className="ujian-info-label">Skor/Soal:</span>
                                        <span className="ujian-info-value">
                                            {soals[currentSoal]?.skor || 0} poin
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SOAL CONTENT */}
                        <div className="col-lg-9 col-xl-10">
                            <div className="ujian-main-card">
                                {/* SOAL HEADER */}
                                <div className="ujian-soal-header">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <h4 className="ujian-soal-number">
                                            Soal {currentSoal + 1} dari {soals.length}
                                        </h4>
                                        <div className="d-flex align-items-center gap-2">
                                            {/* 🔥 TAMBAHAN: Badge skor per soal */}
                                            <span className="soal-skorbadge">
                                                <i className="fas fa-star me-1"></i>
                                                {soals[currentSoal]?.skor || 0} poin
                                            </span>
                                            <span className="ujian-soal-type">
                                                {soals[currentSoal]?.tipe_soal === 'pilihan_ganda' ? 
                                                    <i className="fas fa-dot-circle me-1"></i> : 
                                                    <i className="fas fa-align-left me-1"></i>
                                                }
                                                {soals[currentSoal]?.tipe_soal === 'pilihan_ganda' ? 'Pilihan Ganda' : 'Essay'}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {/* 🔥 TAMBAHAN: Feedback jawaban */}
                                    {soals[currentSoal]?.tipe_soal === "pilihan_ganda" && jawaban[currentSoal] && (
                                        <div className={`jawaban-feedback ${jawaban[currentSoal] === soals[currentSoal]?.jawaban_benar ? 'feedback-correct' : 'feedback-incorrect'}`}>
                                            <i className={`fas ${jawaban[currentSoal] === soals[currentSoal]?.jawaban_benar ? 'fa-check-circle' : 'fa-times-circle'} me-2`}></i>
                                            {jawaban[currentSoal] === soals[currentSoal]?.jawaban_benar ? 
                                                `Benar! +${soals[currentSoal]?.skor || 0} poin` : 
                                                `Salah! Jawaban benar: ${soals[currentSoal]?.jawaban_benar || '-'}`
                                            }
                                        </div>
                                    )}
                                </div>

                                {/* SOAL CONTENT */}
                                <div className="ujian-soal-content">
                                    <h5 className="ujian-soal-text mb-4">
                                        {soals[currentSoal]?.soal}
                                    </h5>

                                    {/* PILIHAN GANDA */}
                                    {soals[currentSoal]?.tipe_soal === "pilihan_ganda" && (
                                        <div className="ujian-options">
                                            {Object.entries(soals[currentSoal].opsi_jawaban).map(
                                                ([key, value]) => {
                                                    const isSelected = jawaban[currentSoal] === key;
                                                    const isCorrectAnswer = key === soals[currentSoal].jawaban_benar;
                                                    const hasAnswer = jawaban[currentSoal];
                                                    
                                                    return (
                                                        <div 
                                                            key={key} 
                                                            className={`ujian-option ${isSelected ? 'selected' : ''} 
                                                                      ${hasAnswer && isCorrectAnswer ? 'correct-answer' : ''}`}
                                                            onClick={() => {
                                                                if (!hasAnswer) {
                                                                    setJawaban({
                                                                        ...jawaban,
                                                                        [currentSoal]: key,
                                                                    });
                                                                }
                                                            }}
                                                            style={{
                                                                cursor: hasAnswer ? 'default' : 'pointer',
                                                                opacity: hasAnswer && !isSelected ? 0.7 : 1
                                                            }}
                                                        >
                                                            <div className={`ujian-option-circle ${isSelected ? 'selected' : ''} 
                                                                          ${hasAnswer && isCorrectAnswer ? 'correct' : ''}`}>
                                                                {isSelected ? (
                                                                    <i className="fas fa-check"></i>
                                                                ) : (
                                                                    <span>{key}</span>
                                                                )}
                                                            </div>
                                                            <div className="ujian-option-text">
                                                                <span className="ujian-option-label">{key}.</span>
                                                                <span className="ujian-option-content">{value}</span>
                                                            </div>
                                                            
                                                            {/* 🔥 TAMBAHAN: Indikator jawaban benar */}
                                                            {hasAnswer && isCorrectAnswer && !isSelected && (
                                                                <span className="jawaban-benar-indicator">
                                                                    <i className="fas fa-check-circle me-1"></i>
                                                                    Jawaban benar
                                                                </span>
                                                            )}
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    )}

                                    {/* ESSAY */}
                                    {soals[currentSoal]?.tipe_soal === "essay" && (
                                        <div className="ujian-essay">
                                            <textarea
                                                className="ujian-essay-input"
                                                rows="8"
                                                placeholder="Tulis jawaban Anda di sini..."
                                                value={jawaban[currentSoal] || ""}
                                                onChange={(e) =>
                                                    setJawaban({
                                                        ...jawaban,
                                                        [currentSoal]: e.target.value,
                                                    })
                                                }
                                            />
                                            <div className="ujian-essay-info">
                                                <i className="fas fa-info-circle me-1"></i>
                                                Jawaban essay akan dinilai oleh dosen secara manual
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* NAVIGATION BUTTONS */}
                                <div className="ujian-navigation">
                                    <div className="row align-items-center">
                                        <div className="col-6">
                                            <button
                                                className="btn btn-outline-primary"
                                                disabled={currentSoal === 0}
                                                onClick={() => setCurrentSoal(currentSoal - 1)}
                                            >
                                                <i className="fas fa-arrow-left me-2"></i>
                                                Sebelumnya
                                            </button>
                                        </div>
                                        <div className="col-6 text-end">
                                            {currentSoal < soals.length - 1 ? (
                                                <button
                                                    className="btn btn-primary"
                                                    onClick={() => setCurrentSoal(currentSoal + 1)}
                                                >
                                                    Selanjutnya
                                                    <i className="fas fa-arrow-right ms-2"></i>
                                                </button>
                                            ) : (
                                                <button
                                                    className="btn btn-danger"
                                                    onClick={submitFinalUjian}
                                                    disabled={isSubmitting}
                                                >
                                                    {isSubmitting ? (
                                                        <>
                                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                                            Mengirim...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="fas fa-flag-checkered me-2"></i>
                                                            Akhiri dan Simpan Ujian
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* SAVE INFO */}
                            <div className="ujian-save-info">
                                <div className="d-flex justify-content-between align-items-center w-100">
                                    <div>
                                        <i className="fas fa-save me-2"></i>
                                        Jawaban disimpan otomatis setiap 30 detik
                                    </div>
                                    {/* 🔥 TAMBAHAN: Info sistem penilaian */}
                                    <div className="text-muted small">
                                        <i className="fas fa-calculator me-1"></i>
                                        Sistem otomatis menghitung nilai soal pilihan ganda
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* WARNING BANNER */}
                <div className="ujian-warning">
                    <div className="container">
                        <div className="d-flex align-items-center gap-3">
                            <div className="ujian-warning-icon">
                                <i className="fas fa-exclamation-triangle"></i>
                            </div>
                            <div className="ujian-warning-content">
                                <strong>PERHATIAN:</strong>
                                Jangan keluar dari halaman ini atau menekan tombol kembali browser.
                                Sistem akan otomatis menyimpan jawaban Anda dan menghitung nilai untuk soal pilihan ganda.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <style jsx>{`
                /* 🔥 TAMBAHAN STYLES - TIDAK MERUSAK LAYOUT YANG ADA */
                
                /* Panel Nilai */
                .ujian-score-panel {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 0.75rem 0;
                    margin-bottom: 1rem;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                }
                
                .score-icon {
                    font-size: 1.5rem;
                    opacity: 0.9;
                }
                
                .score-label {
                    font-size: 0.85rem;
                    opacity: 0.9;
                    margin-bottom: 0.25rem;
                }
                
                .score-value {
                    display: flex;
                    align-items: center;
                    gap: 0.25rem;
                }
                
                .score-number {
                    font-size: 1.5rem;
                    font-weight: 700;
                }
                
                .score-divider {
                    opacity: 0.7;
                }
                
                .score-total {
                    font-size: 1rem;
                    opacity: 0.9;
                }
                
                .score-progress {
                    max-width: 300px;
                    margin-left: auto;
                }
                
                /* Badge Skor Soal */
                .soal-skorbadge {
                    background: rgba(255, 193, 7, 0.2);
                    color: #856404;
                    padding: 0.3rem 0.6rem;
                    border-radius: 12px;
                    font-size: 0.8rem;
                    font-weight: 600;
                    display: inline-flex;
                    align-items: center;
                }
                
                /* Feedback Jawaban */
                .jawaban-feedback {
                    padding: 0.5rem 0.75rem;
                    border-radius: 6px;
                    margin-top: 0.5rem;
                    font-size: 0.85rem;
                    font-weight: 500;
                }
                
                .feedback-correct {
                    background: rgba(40, 167, 69, 0.1);
                    border: 1px solid rgba(40, 167, 69, 0.3);
                    color: #155724;
                }
                
                .feedback-incorrect {
                    background: rgba(220, 53, 69, 0.1);
                    border: 1px solid rgba(220, 53, 69, 0.3);
                    color: #721c24;
                }
                
                /* Opsi Jawaban yang Benar */
                .correct-answer {
                    border-color: rgba(40, 167, 69, 0.5) !important;
                    background: rgba(40, 167, 69, 0.05) !important;
                }
                
                .ujian-option-circle.correct {
                    background: #28A745 !important;
                    color: white !important;
                }
                
                /* Indikator Jawaban Benar */
                .jawaban-benar-indicator {
                    background: rgba(40, 167, 69, 0.1);
                    color: #28A745;
                    padding: 0.25rem 0.5rem;
                    border-radius: 4px;
                    font-size: 0.75rem;
                    margin-left: auto;
                    white-space: nowrap;
                }
                
                /* Nav Button untuk Jawaban Benar */
                .ujian-nav-btn.correct-answered {
                    background: rgba(40, 167, 69, 0.15);
                    border-color: rgba(40, 167, 69, 0.4);
                    color: #28A745;
                }
                
                .ujian-nav-btn.correct-answered.active {
                    background: #28A745;
                    color: white;
                    border-color: #28A745;
                }
                
                /* Responsive */
                @media (max-width: 768px) {
                    .ujian-score-panel {
                        padding: 0.5rem 0;
                    }
                    
                    .score-value {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 0;
                    }
                    
                    .ujian-save-info > div {
                        flex-direction: column;
                        gap: 0.5rem;
                    }
                }
                
                /* KEEP ALL EXISTING STYLES BELOW */
                /* BACKGROUND PATTERN */
                .ujian-section {
                    background: 
                        radial-gradient(circle at 50% 50%, rgba(74, 144, 226, 0.05) 1px, transparent 1px),
                        radial-gradient(circle at 25% 25%, rgba(108, 117, 125, 0.03) 1px, transparent 1px),
                        linear-gradient(135deg, #F8FAFC 0%, #FFFFFF 100%);
                    background-size: 40px 40px, 80px 80px, auto;
                    min-height: 100vh;
                    padding-top: 80px;
                }
                
                .ujian-container {
                    padding: 2rem 0;
                    min-height: calc(100vh - 80px);
                }
                
                /* SIDEBAR */
                .ujian-sidebar {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    border-radius: 16px;
                    padding: 1.5rem;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                    border: 1px solid rgba(74, 144, 226, 0.1);
                    height: 100%;
                }
                
                .ujian-sidebar-title {
                    color: #2C5282;
                    font-weight: 600;
                    margin-bottom: 1rem;
                    font-size: 0.95rem;
                    display: flex;
                    align-items: center;
                }
                
                .ujian-nav-buttons {
                    display: grid;
                    grid-template-columns: repeat(5, 1fr);
                    gap: 0.5rem;
                }
                
                .ujian-nav-btn {
                    width: 36px;
                    height: 36px;
                    border-radius: 6px;
                    border: 1px solid rgba(74, 144, 226, 0.2);
                    background: white;
                    color: #4A90E2;
                    font-weight: 500;
                    font-size: 0.85rem;
                    transition: all 0.2s ease;
                }
                
                .ujian-nav-btn:hover {
                    border-color: #4A90E2;
                    background: rgba(74, 144, 226, 0.05);
                    transform: translateY(-1px);
                }
                
                .ujian-nav-btn.active {
                    background: #4A90E2;
                    color: white;
                    border-color: #4A90E2;
                    box-shadow: 0 2px 6px rgba(74, 144, 226, 0.3);
                }
                
                .ujian-nav-btn.answered {
                    background: rgba(40, 167, 69, 0.1);
                    border-color: rgba(40, 167, 69, 0.3);
                    color: #28A745;
                }
                
                .ujian-nav-btn.answered.active {
                    background: #28A745;
                    color: white;
                    border-color: #28A745;
                }
                
                .ujian-sidebar-info {
                    padding-top: 1rem;
                    border-top: 1px solid rgba(74, 144, 226, 0.1);
                }
                
                .ujian-info-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 0.5rem 0;
                    border-bottom: 1px solid rgba(74, 144, 226, 0.05);
                }
                
                .ujian-info-item:last-child {
                    border-bottom: none;
                }
                
                .ujian-info-label {
                    color: #6B7280;
                    font-size: 0.85rem;
                }
                
                .ujian-info-value {
                    color: #2C5282;
                    font-weight: 600;
                    font-size: 0.9rem;
                }
                
                /* MAIN CARD */
                .ujian-main-card {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    border-radius: 12px;
                    padding: 2rem;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                    border: 1px solid rgba(74, 144, 226, 0.1);
                    min-height: 500px;
                }
                
                .ujian-soal-header {
                    margin-bottom: 2rem;
                    padding-bottom: 1rem;
                    border-bottom: 1px solid rgba(74, 144, 226, 0.1);
                }
                
                .ujian-soal-number {
                    color: #2C5282;
                    font-weight: 600;
                    margin: 0;
                    font-size: 1.1rem;
                }
                
                .ujian-soal-type {
                    background: rgba(74, 144, 226, 0.1);
                    color: #2C5282;
                    padding: 0.4rem 0.8rem;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    font-weight: 500;
                    display: inline-flex;
                    align-items: center;
                }
                
                .ujian-soal-content {
                    flex: 1;
                }
                
                .ujian-soal-text {
                    color: #374151;
                    font-weight: 500;
                    line-height: 1.6;
                    font-size: 1rem;
                    margin-bottom: 1.5rem;
                }
                
                /* OPTIONS */
                .ujian-options {
                    margin-top: 1rem;
                }
                
                .ujian-option {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 0.75rem;
                    margin-bottom: 0.5rem;
                    border-radius: 8px;
                    border: 1px solid rgba(74, 144, 226, 0.2);
                    background: white;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }
                
                .ujian-option:hover {
                    border-color: rgba(74, 144, 226, 0.4);
                    background: rgba(74, 144, 226, 0.02);
                    transform: translateX(3px);
                }
                
                .ujian-option.selected {
                    border-color: #4A90E2;
                    background: rgba(74, 144, 226, 0.05);
                    box-shadow: 0 2px 6px rgba(74, 144, 226, 0.1);
                }
                
                .ujian-option-circle {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: rgba(74, 144, 226, 0.1);
                    color: #4A90E2;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 600;
                    font-size: 0.9rem;
                    flex-shrink: 0;
                }
                
                .ujian-option.selected .ujian-option-circle {
                    background: #4A90E2;
                    color: white;
                }
                
                .ujian-option-text {
                    flex: 1;
                    display: flex;
                    gap: 0.5rem;
                }
                
                .ujian-option-label {
                    color: #4A90E2;
                    font-weight: 600;
                    min-width: 20px;
                }
                
                .ujian-option-content {
                    color: #374151;
                    line-height: 1.5;
                }
                
                /* ESSAY */
                .ujian-essay-input {
                    width: 100%;
                    border: 1px solid rgba(74, 144, 226, 0.2);
                    border-radius: 8px;
                    padding: 1rem;
                    font-size: 0.95rem;
                    transition: all 0.2s ease;
                    resize: vertical;
                    background: white;
                    font-family: inherit;
                }
                
                .ujian-essay-input:focus {
                    outline: none;
                    border-color: #4A90E2;
                    box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.1);
                }
                
                .ujian-essay-info {
                    margin-top: 0.5rem;
                    color: #6B7280;
                    font-size: 0.85rem;
                    display: flex;
                    align-items: center;
                }
                
                /* NAVIGATION */
                .ujian-navigation {
                    margin-top: 2rem;
                    padding-top: 2rem;
                    border-top: 1px solid rgba(74, 144, 226, 0.1);
                }
                
                .btn-outline-primary {
                    color: #4A90E2;
                    border-color: #4A90E2;
                }
                
                .btn-outline-primary:hover {
                    background-color: #4A90E2;
                    border-color: #4A90E2;
                    color: white;
                }
                
                .btn-primary {
                    background-color: #4A90E2;
                    border-color: #4A90E2;
                    color: white;
                }
                
                .btn-primary:hover {
                    background-color: #357ABD;
                    border-color: #357ABD;
                }
                
                .btn-danger {
                    background-color: #dc3545;
                    border-color: #dc3545;
                }
                
                /* SAVE INFO */
                .ujian-save-info {
                    margin-top: 1rem;
                    text-align: center;
                    color: #28A745;
                    font-size: 0.85rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                /* WARNING BANNER */
                .ujian-warning {
                    background: linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%);
                    color: white;
                    padding: 0.75rem 0;
                    position: fixed;
                    bottom: 0;
                    left: 0;
                    right: 0;
                    z-index: 1000;
                    border-top: 1px solid rgba(255, 255, 255, 0.2);
                }
                
                .ujian-warning-icon {
                    font-size: 1.25rem;
                    opacity: 0.9;
                }
                
                .ujian-warning-content {
                    flex: 1;
                    font-size: 0.9rem;
                }
                
                /* SPINNER */
                .spinner-border {
                    vertical-align: middle;
                }
                
                /* RESPONSIVE */
                @media (max-width: 768px) {
                    .ujian-section {
                        padding-top: 60px;
                    }
                    
                    .ujian-container {
                        padding: 1rem 0;
                    }
                    
                    .ujian-nav-buttons {
                        grid-template-columns: repeat(3, 1fr);
                    }
                    
                    .ujian-main-card {
                        padding: 1.25rem;
                    }
                    
                    .ujian-warning {
                        position: relative;
                        margin-top: 1rem;
                        border-radius: 8px;
                    }
                }
                
                @media (max-width: 576px) {
                    .ujian-nav-buttons {
                        grid-template-columns: repeat(2, 1fr);
                    }
                    
                    .ujian-main-card {
                        padding: 1rem;
                    }
                    
                    .ujian-navigation {
                        flex-direction: column;
                        gap: 1rem;
                    }
                    
                    .ujian-navigation .col-6 {
                        width: 100%;
                        text-align: center !important;
                    }
                }
            `}</style>
        </section>
    );
}