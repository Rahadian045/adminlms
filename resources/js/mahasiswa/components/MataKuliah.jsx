import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";

export default function MataKuliah() {
    const initialKelas = JSON.parse(
        document.getElementById("app").dataset.kelas || "[]"
    );

    const [kelas, setKelas] = useState(initialKelas);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterProdi, setFilterProdi] = useState("");
    const [filterAngkatan, setFilterAngkatan] = useState("");
    const [filterDosen, setFilterDosen] = useState("");

    // Extract unique values for filters
    const prodiList = [...new Set(initialKelas.map(k => k.program_studi || k.prodi).filter(Boolean))];
    const angkatanList = [...new Set(initialKelas.map(k => k.angkatan).filter(Boolean))].sort((a, b) => b - a);
    const dosenList = [...new Set(initialKelas.map(k => k.dosen?.nama).filter(Boolean))].sort();

    const menus = [
        { 
            icon: "fa-book-open", 
            title: "Materi", 
            desc: "Modul & bahan ajar",
            color: "#4A90E2",
            available: true
        },
        { 
            icon: "fa-video", 
            title: "Pembelajaran", 
            desc: "Video perkuliahan",
            color: "#FF6B6B",
            available: true
        },
        { 
            icon: "fa-tasks", 
            title: "Tugas", 
            desc: "Pengumpulan tugas",
            color: "#28A745",
            available: true
        },
        { 
            icon: "fa-user-check", 
            title: "Presensi", 
            desc: "Kehadiran mahasiswa",
            color: "#FFC107",
            available: true
        },
        { 
            icon: "fa-comments", 
            title: "Diskusi", 
            desc: "Forum mata kuliah",
            color: "#6F42C1",
            available: true
        },
        { 
            icon: "fa-user-graduate", 
            title: "Perwalian", 
            desc: "Monitoring akademik",
            color: "#17A2B8",
            available: false
        },
        { 
            icon: "fa-pencil-alt", 
            title: "UTS", 
            desc: "Ujian Tengah Semester",
            color: "#FD7E14",
            available: false
        },
        { 
            icon: "fa-file-alt", 
            title: "UAS", 
            desc: "Ujian Akhir Semester",
            color: "#E83E8C",
            available: false
        },
        { 
            icon: "fa-video", 
            title: "Meet/Zoom", 
            desc: "Video conference",
            color: "#20C997",
            available: false
        }
    ];

    // Filter kelas berdasarkan kriteria
    useEffect(() => {
        let filtered = initialKelas;

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(k => 
                k.nama_mata_kuliah.toLowerCase().includes(searchTerm.toLowerCase()) ||
                k.kode_mata_kuliah.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (k.dosen?.nama && k.dosen.nama.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (k.nama_kelas && k.nama_kelas.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        // Filter by prodi
        if (filterProdi) {
            filtered = filtered.filter(k => 
                (k.program_studi || k.prodi) === filterProdi
            );
        }

        // Filter by angkatan
        if (filterAngkatan) {
            filtered = filtered.filter(k => 
                String(k.angkatan) === filterAngkatan
            );
        }

        // Filter by dosen
        if (filterDosen) {
            filtered = filtered.filter(k => 
                k.dosen?.nama === filterDosen
            );
        }

        setKelas(filtered);
    }, [searchTerm, filterProdi, filterAngkatan, filterDosen, initialKelas]);

    // Fungsi untuk menghitung progress berdasarkan semester
    const calculateSemesterProgress = () => {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        
        let semester, semesterStart, semesterEnd, totalDays, daysPassed, progress;
        
        if (currentMonth >= 2 && currentMonth <= 7) {
            semester = "Ganjil";
            semesterStart = new Date(currentYear, 1, 1);
            semesterEnd = new Date(currentYear, 6, 31);
        } else {
            semester = "Genap";
            if (currentMonth >= 8) {
                semesterStart = new Date(currentYear, 7, 1);
                semesterEnd = new Date(currentYear + 1, 0, 31);
            } else {
                semesterStart = new Date(currentYear - 1, 7, 1);
                semesterEnd = new Date(currentYear, 0, 31);
            }
        }
        
        totalDays = Math.floor((semesterEnd - semesterStart) / (1000 * 60 * 60 * 24));
        daysPassed = Math.floor((now - semesterStart) / (1000 * 60 * 60 * 24));
        progress = Math.min(Math.round((daysPassed / totalDays) * 100), 100);
        
        const formatDate = (date) => {
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        };
        
        return {
            semester,
            semesterName: `Semester ${semester} ${currentYear}`,
            progress,
            startDate: formatDate(semesterStart),
            endDate: formatDate(semesterEnd),
            daysPassed,
            totalDays,
            currentDate: now.toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            })
        };
    };

    const semesterInfo = calculateSemesterProgress();

    const getProgressColor = (percent) => {
        if (percent < 30) return "#FF6B6B";
        if (percent < 60) return "#FFC107";
        if (percent < 85) return "#4A90E2";
        return "#28A745";
    };

    const handleMenuClick = (menu, idKelas, kodeMatkul) => {
        if (!menu.available) {
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    title: 'Fitur Belum Tersedia',
                    html: `
                        <div style="text-align: center;">
                            <i class="fas fa-lock" style="font-size: 3rem; color: #ff6b6b; margin-bottom: 1rem;"></i>
                            <h4 style="color: #2C5282; margin-bottom: 0.5rem;">${menu.title}</h4>
                            <p style="color: #6B7280;">${menu.desc}</p>
                            <div style="
                                display: inline-block;
                                background: rgba(255, 107, 107, 0.1);
                                color: #ff6b6b;
                                padding: 0.3rem 0.8rem;
                                border-radius: 20px;
                                font-size: 0.85rem;
                                font-weight: 600;
                                margin-top: 1rem;
                                border: 1px solid rgba(255, 107, 107, 0.2);
                            ">
                                <i class="fas fa-tools me-1"></i>
                                Dalam Pengembangan
                            </div>
                        </div>
                    `,
                    showConfirmButton: true,
                    confirmButtonText: 'Mengerti',
                    confirmButtonColor: '#6f42c1'
                });
            } else {
                alert(`Fitur "${menu.title}" sedang dalam pengembangan.`);
            }
            return;
        }

        const routes = {
            "Materi": `/mahasiswa/materi/${idKelas}`,
            "Presensi": `/mahasiswa/presensi/${idKelas}`,
            "Pembelajaran": `/mahasiswa/pembelajaran/${idKelas}`,
            "Tugas": `/mahasiswa/tugas/${idKelas}`,
            "Diskusi": `/mahasiswa/chat/${kodeMatkul}`,
            "Perwalian": `/mahasiswa/perwalian/${idKelas}`,
            "Meet/Zoom": `/mahasiswa/video-conference/${idKelas}`
        };

        if (routes[menu.title]) {
            window.location.href = routes[menu.title];
        }
    };

    const handleImageError = (e, defaultSrc = '/images/default-avatar.png') => {
        console.error("❌ Error loading image:", e.target.src);
        e.target.src = defaultSrc;
    };

    const resetFilters = () => {
        setSearchTerm("");
        setFilterProdi("");
        setFilterAngkatan("");
        setFilterDosen("");
    };

    return (
        <section className="matkul-section mk-section">
            <div className="container-fluid">
                
                {/* HEADER SECTION */}
                <div className="matkul-header">
                    <div className="container">
                        <div className="d-flex align-items-center gap-3">
                            <div className="matkul-header-icon">
                                <i className="fas fa-book-open"></i>
                            </div>
                            <div>
                                <h1 className="matkul-title mb-1">Mata Kuliah Saya</h1>
                                <p className="matkul-subtitle mb-0">
                                    Daftar mata kuliah sesuai kelas yang Anda ikuti
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FILTER SECTION */}
                <div className="container mb-4">
                    <div className="matkul-filter-card">
                        <div className="row g-3">
                            <div className="col-md-12">
                                <div className="input-group">
                                    <span className="input-group-text bg-white border-end-0">
                                        <i className="fas fa-search text-muted"></i>
                                    </span>
                                    <input
                                        type="text"
                                        className="form-control border-start-0"
                                        placeholder="Cari mata kuliah, kode, dosen, atau kelas..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                    {(searchTerm || filterProdi || filterAngkatan || filterDosen) && (
                                        <button
                                            className="btn btn-outline-secondary"
                                            type="button"
                                            onClick={resetFilters}
                                            title="Reset semua filter"
                                        >
                                            <i className="fas fa-times"></i>
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="col-md-3">
                                <div className="input-group">
                                    <span className="input-group-text bg-white">
                                        <i className="fas fa-graduation-cap text-muted"></i>
                                    </span>
                                    <select 
                                        className="form-select"
                                        value={filterProdi}
                                        onChange={(e) => setFilterProdi(e.target.value)}
                                    >
                                        <option value="">Semua Program Studi</option>
                                        {prodiList.map((prodi, index) => (
                                            <option key={index} value={prodi}>{prodi}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="col-md-3">
                                <div className="input-group">
                                    <span className="input-group-text bg-white">
                                        <i className="fas fa-calendar text-muted"></i>
                                    </span>
                                    <select 
                                        className="form-select"
                                        value={filterAngkatan}
                                        onChange={(e) => setFilterAngkatan(e.target.value)}
                                    >
                                        <option value="">Semua Angkatan</option>
                                        {angkatanList.map((angkatan, index) => (
                                            <option key={index} value={angkatan}>{angkatan}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="col-md-3">
                                <div className="input-group">
                                    <span className="input-group-text bg-white">
                                        <i className="fas fa-user-tie text-muted"></i>
                                    </span>
                                    <select 
                                        className="form-select"
                                        value={filterDosen}
                                        onChange={(e) => setFilterDosen(e.target.value)}
                                    >
                                        <option value="">Semua Dosen</option>
                                        {dosenList.map((dosen, index) => (
                                            <option key={index} value={dosen}>{dosen}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="col-md-3">
                                <div className="d-flex align-items-center h-100">
                                    <span className="badge bg-primary me-2">
                                        {kelas.length} Mata Kuliah
                                    </span>
                                    <span className="badge bg-secondary">
                                        {initialKelas.length} Total
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* MAIN CONTENT */}
                <div className="matkul-container">
                    <div className="container">
                        {kelas.length === 0 ? (
                            <div className="matkul-empty-state">
                                <div className="matkul-empty-icon">
                                    <i className="fas fa-search"></i>
                                </div>
                                <h5 className="matkul-empty-title">
                                    {searchTerm || filterProdi || filterAngkatan || filterDosen 
                                        ? "Mata Kuliah tidak ditemukan" 
                                        : "Belum ada mata kuliah"}
                                </h5>
                                <p className="matkul-empty-desc">
                                    {searchTerm || filterProdi || filterAngkatan || filterDosen 
                                        ? "Coba ubah kata kunci pencarian atau filter yang Anda gunakan" 
                                        : "Saat ini belum ada mata kuliah yang tersedia untuk kelas Anda"}
                                </p>
                                {(searchTerm || filterProdi || filterAngkatan || filterDosen) && (
                                    <button 
                                        className="btn btn-primary mt-3"
                                        onClick={resetFilters}
                                    >
                                        <i className="fas fa-redo me-2"></i>
                                        Reset Pencarian
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="row g-4">
                                {kelas.map((k, index) => (
                                    <div key={index} className="col-12">
                                        <div className="matkul-card">
                                            {/* CARD HEADER */}
                                            <div className="matkul-card-header">
                                                <div className="d-flex justify-content-between align-items-start">
                                                    <div>
                                                        <div className="d-flex align-items-center gap-2 mb-2">
                                                            <h3 className="matkul-card-title mb-0">
                                                                {k.nama_mata_kuliah}
                                                            </h3>
                                                            <span className="matkul-class-badge">
                                                                <i className="fas fa-chalkboard-teacher me-1"></i>
                                                                {k.nama_kelas || `Kelas ${index + 1}`}
                                                            </span>
                                                        </div>
                                                        <div className="matkul-card-meta">
                                                            <span className="matkul-meta-item">
                                                                <i className="fas fa-hashtag me-1"></i>
                                                                {k.kode_mata_kuliah}
                                                            </span>
                                                            <span className="matkul-meta-divider">•</span>
                                                            <span className="matkul-meta-item">
                                                                <i className="fas fa-users me-1"></i>
                                                                {k.program_studi || k.prodi}
                                                            </span>
                                                            <span className="matkul-meta-divider">•</span>
                                                            <span className="matkul-meta-item">
                                                                <i className="fas fa-calendar me-1"></i>
                                                                Angkatan {k.angkatan}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="matkul-status-badge">
                                                        <i className="fas fa-circle me-1"></i>
                                                        Aktif
                                                    </div>
                                                </div>
                                                
                                                {/* DOSEN INFO SECTION */}
                                                {k.dosen && (
                                                    <div className="matkul-dosen-info mt-3 pt-3 border-top">
                                                        <div className="d-flex align-items-center gap-3">
                                                            <div className="matkul-dosen-photo">
                                                                <img
                                                                    src={k.dosen.foto || '/images/default-avatar.png'}
                                                                    alt={`Foto ${k.dosen.nama}`}
                                                                    className="rounded-circle"
                                                                    style={{
                                                                        width: '50px',
                                                                        height: '50px',
                                                                        objectFit: 'cover',
                                                                        border: '3px solid rgba(74, 144, 226, 0.2)'
                                                                    }}
                                                                    onError={(e) => handleImageError(e)}
                                                                />
                                                                <div className="matkul-dosen-status"></div>
                                                            </div>
                                                            
                                                            <div className="flex-grow-1">
                                                                <div className="d-flex align-items-center mb-1">
                                                                    <h5 className="matkul-dosen-name mb-0 me-2">
                                                                        {k.dosen.nama}
                                                                    </h5>
                                                                    <span className="matkul-dosen-badge">
                                                                        Dosen Pengampu
                                                                    </span>
                                                                </div>
                                                                <div className="d-flex flex-wrap gap-2">
                                                                    <span className="matkul-dosen-detail">
                                                                        <i className="fas fa-id-card me-1"></i>
                                                                        NIP: {k.dosen.nip || "Tidak tersedia"}
                                                                    </span>
                                                                    <span className="matkul-dosen-detail">
                                                                        <i className="fas fa-graduation-cap me-1"></i>
                                                                        Program Studi: {k.dosen.prodi || "Tidak tersedia"}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* CARD BODY */}
                                            <div className="matkul-card-body">
                                                {/* PROGRESS SECTION */}
                                                <div className="matkul-progress-section mb-4">
                                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                                        <div>
                                                            <h6 className="matkul-progress-title mb-1">
                                                                <i className="fas fa-calendar-alt me-2"></i>
                                                                {semesterInfo.semesterName}
                                                            </h6>
                                                            <p className="matkul-progress-subtitle mb-0">
                                                                {semesterInfo.startDate} - {semesterInfo.endDate}
                                                            </p>
                                                            <small className="text-muted">
                                                                Hari ini: {semesterInfo.currentDate}
                                                            </small>
                                                        </div>
                                                        <div className="text-end">
                                                            <h3 className="matkul-progress-value mb-1" style={{ color: getProgressColor(semesterInfo.progress) }}>
                                                                {semesterInfo.progress}%
                                                            </h3>
                                                            <small className="text-muted">
                                                                {semesterInfo.daysPassed} dari {semesterInfo.totalDays} hari
                                                            </small>
                                                        </div>
                                                    </div>
                                                    <div className="matkul-progress">
                                                        <div 
                                                            className="matkul-progress-bar"
                                                            style={{ 
                                                                width: `${semesterInfo.progress}%`,
                                                                backgroundColor: getProgressColor(semesterInfo.progress)
                                                            }}
                                                        ></div>
                                                    </div>
                                                    <div className="d-flex justify-content-between mt-2">
                                                        <small className="text-muted">Awal Semester</small>
                                                        <small className="text-muted">Akhir Semester</small>
                                                    </div>
                                                </div>

                                                {/* INFORMASI TAMBAHAN */}
                                                <div className="row mb-4">
                                                    <div className="col-md-6">
                                                        <div className="matkul-info-card">
                                                            <div className="matkul-info-icon">
                                                                <i className="fas fa-clock" style={{ color: '#4A90E2' }}></i>
                                                            </div>
                                                            <div className="matkul-info-content">
                                                                <h6 className="matkul-info-title">Status Perkuliahan</h6>
                                                                <p className="matkul-info-desc">
                                                                    {semesterInfo.progress < 30 ? "Perkuliahan Awal" : 
                                                                     semesterInfo.progress < 60 ? "Perkuliahan Tengah Semester" :
                                                                     semesterInfo.progress < 85 ? "Mendekati Ujian" :
                                                                     "Perkuliahan Berakhir"}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <div className="matkul-info-card">
                                                            <div className="matkul-info-icon">
                                                                <i className="fas fa-chart-line" style={{ color: '#28A745' }}></i>
                                                            </div>
                                                            <div className="matkul-info-content">
                                                                <h6 className="matkul-info-title">Estimasi Waktu</h6>
                                                                <p className="matkul-info-desc">
                                                                    {100 - semesterInfo.progress}% tersisa ({semesterInfo.totalDays - semesterInfo.daysPassed} hari)
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* MENU GRID */}
                                                <h6 className="matkul-menu-title mb-3">
                                                    <i className="fas fa-th-large me-2"></i>
                                                    Menu Perkuliahan
                                                </h6>
                                                <div className="row g-3">
                                                    {menus.map((item, i) => (
                                                        <div key={i} className="col-6 col-md-4 col-lg-2">
                                                            <div
                                                                className={`matkul-menu-item ${!item.available ? 'matkul-menu-disabled' : ''}`}
                                                                role="button"
                                                                onClick={() => handleMenuClick(item, k.id_kelas, k.kode_mata_kuliah)}
                                                                style={{ position: 'relative' }}
                                                            >
                                                                <div 
                                                                    className="matkul-menu-icon"
                                                                    style={{ 
                                                                        backgroundColor: `${item.color}15`,
                                                                        position: 'relative'
                                                                    }}
                                                                >
                                                                    <i 
                                                                        className={`fas ${item.icon}`}
                                                                        style={{ color: item.color }}
                                                                    ></i>
                                                                    
                                                                    {!item.available && (
                                                                        <div className="matkul-menu-lock">
                                                                            <i className="fas fa-lock"></i>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <h6 className="matkul-menu-label">
                                                                    {item.title}
                                                                </h6>
                                                                <p className="matkul-menu-desc">
                                                                    {item.desc}
                                                                </p>
                                                                
                                                                {!item.available && (
                                                                    <div className="matkul-dev-badge">
                                                                        <i className="fas fa-tools me-1"></i>
                                                                        Dalam Pengembangan
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>

            <style jsx>{`
                /* HEADER */
                .matkul-header {
                    background-color: #6f42c1 !important;
                    background-image: radial-gradient(
                        rgba(74, 144, 226, 0.18) 1px,
                        transparent 1px
                    );
                    color: white;
                    padding: 2rem 0;
                    margin-bottom: 2rem;
                    border-radius: 50px;
                    padding: 2rem 2rem;
                    background-size: 20px 20px;
                }
                
                .matkul-header-icon {
                    width: 50px;
                    height: 50px;
                    background: rgba(255, 255, 255, 0.15);
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                    backdrop-filter: blur(10px);
                }
                
                .matkul-title {
                    font-size: 1.75rem;
                    font-weight: 700;
                    margin: 0;
                }
                
                .matkul-subtitle {
                    opacity: 0.85;
                    font-size: 0.95rem;
                }
                
                /* FILTER CARD */
                .matkul-filter-card {
                    background: white;
                    border-radius: 16px;
                    padding: 1.5rem;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
                    border: 1px solid rgba(74, 144, 226, 0.1);
                    margin-bottom: 2rem;
                }
                
                .matkul-filter-card .form-control,
                .matkul-filter-card .form-select {
                    border-color: rgba(74, 144, 226, 0.2);
                }
                
                .matkul-filter-card .form-control:focus,
                .matkul-filter-card .form-select:focus {
                    border-color: #6f42c1;
                    box-shadow: 0 0 0 0.2rem rgba(111, 66, 193, 0.25);
                }
                
                /* CLASS BADGE */
                .matkul-class-badge {
                    background: rgba(255, 107, 107, 0.1);
                    color: #ff6b6b;
                    font-size: 0.8rem;
                    padding: 0.3rem 0.8rem;
                    border-radius: 20px;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                }
                
                /* EMPTY STATE */
                .matkul-empty-state {
                    text-align: center;
                    padding: 4rem 1rem;
                    background: white;
                    border-radius: 16px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
                    border: 1px solid rgba(74, 144, 226, 0.1);
                }
                
                .matkul-empty-icon {
                    width: 80px;
                    height: 80px;
                    background: rgba(74, 144, 226, 0.1);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 1.5rem;
                    font-size: 2rem;
                    color: #6f42c1;
                }
                
                .matkul-empty-title {
                    color: #2C5282;
                    font-weight: 600;
                    margin-bottom: 0.5rem;
                }
                
                .matkul-empty-desc {
                    color: #6B7280;
                    max-width: 400px;
                    margin: 0 auto;
                }
                
                /* CARD */
                .matkul-card {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    border-radius: 16px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
                    border: 1px solid rgba(74, 144, 226, 0.1);
                    overflow: hidden;
                    transition: transform 0.3s ease, box-shadow 0.3s ease;
                }
                
                .matkul-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
                }
                
                .matkul-card-header {
                    background: linear-gradient(135deg, rgba(74, 144, 226, 0.05) 0%, rgba(74, 144, 226, 0.02) 100%);
                    padding: 1.5rem;
                    border-bottom: 1px solid rgba(74, 144, 226, 0.1);
                }
                
                .matkul-card-title {
                    color: #2C5282;
                    font-weight: 700;
                    margin: 0 0 0.5rem 0;
                    font-size: 1.5rem;
                }
                
                .matkul-card-meta {
                    display: flex;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 0.5rem;
                }
                
                .matkul-meta-item {
                    color: #6B7280;
                    font-size: 0.9rem;
                    display: flex;
                    align-items: center;
                    background: rgba(74, 144, 226, 0.05);
                    padding: 0.3rem 0.8rem;
                    border-radius: 20px;
                }
                
                .matkul-meta-divider {
                    color: rgba(107, 114, 128, 0.3);
                }
                
                .matkul-status-badge {
                    background: rgba(40, 167, 69, 0.1);
                    color: #28A745;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    font-size: 0.9rem;
                    font-weight: 500;
                    display: flex;
                    align-items: center;
                }
                
                .matkul-status-badge i {
                    font-size: 0.5rem;
                }
                
                /* DOSEN INFO SECTION */
                .matkul-dosen-info {
                    background: rgba(255, 255, 255, 0.9);
                    border-radius: 12px;
                    padding: 1rem;
                    backdrop-filter: blur(5px);
                    border: 1px solid rgba(74, 144, 226, 0.1);
                }
                
                .matkul-dosen-photo {
                    position: relative;
                }
                
                .matkul-dosen-status {
                    position: absolute;
                    bottom: 0;
                    right: 0;
                    width: 12px;
                    height: 12px;
                    background-color: #28a745;
                    border: 2px solid white;
                    border-radius: 50%;
                }
                
                .matkul-dosen-name {
                    color: #2C5282;
                    font-weight: 700;
                    font-size: 1.1rem;
                    margin: 0;
                }
                
                .matkul-dosen-badge {
                    background: rgba(111, 66, 193, 0.1);
                    color: #6f42c1;
                    font-size: 0.7rem;
                    padding: 0.2rem 0.6rem;
                    border-radius: 12px;
                    font-weight: 600;
                }
                
                .matkul-dosen-detail {
                    color: #6B7280;
                    font-size: 0.85rem;
                    display: flex;
                    align-items: center;
                    background: rgba(74, 144, 226, 0.05);
                    padding: 0.4rem 0.8rem;
                    border-radius: 20px;
                }
                
                /* CARD BODY */
                .matkul-card-body {
                    padding: 1.5rem;
                }
                
                /* PROGRESS SECTION */
                .matkul-progress-section {
                    background: rgba(74, 144, 226, 0.03);
                    padding: 1.5rem;
                    border-radius: 12px;
                    border: 1px solid rgba(74, 144, 226, 0.1);
                }
                
                .matkul-progress-title {
                    color: #2C5282;
                    font-weight: 600;
                    font-size: 1rem;
                    margin: 0;
                }
                
                .matkul-progress-subtitle {
                    color: #6B7280;
                    font-size: 0.9rem;
                    margin: 0;
                }
                
                .matkul-progress-value {
                    font-weight: 700;
                    font-size: 2rem;
                    margin: 0;
                }
                
                .matkul-progress {
                    height: 10px;
                    background: rgba(74, 144, 226, 0.1);
                    border-radius: 5px;
                    overflow: hidden;
                    margin: 1rem 0;
                }
                
                .matkul-progress-bar {
                    height: 100%;
                    border-radius: 5px;
                    transition: width 1s ease;
                }
                
                /* INFO CARDS */
                .matkul-info-card {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1rem;
                    background: rgba(255, 255, 255, 0.7);
                    border-radius: 12px;
                    border: 1px solid rgba(74, 144, 226, 0.1);
                    height: 100%;
                }
                
                .matkul-info-icon {
                    width: 40px;
                    height: 40px;
                    background: rgba(74, 144, 226, 0.1);
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.2rem;
                }
                
                .matkul-info-content {
                    flex: 1;
                }
                
                .matkul-info-title {
                    color: #2C5282;
                    font-weight: 600;
                    font-size: 0.9rem;
                    margin: 0 0 0.25rem 0;
                }
                
                .matkul-info-desc {
                    color: #6B7280;
                    font-size: 0.8rem;
                    margin: 0;
                }
                
                /* MENU TITLE */
                .matkul-menu-title {
                    color: #2C5282;
                    font-weight: 600;
                    font-size: 1.1rem;
                    display: flex;
                    align-items: center;
                }
                
                /* MENU ITEMS */
                .matkul-menu-item {
                    text-align: center;
                    padding: 1rem 0.5rem;
                    border-radius: 12px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    position: relative;
                }
                
                .matkul-menu-item:hover:not(.matkul-menu-disabled) {
                    background: rgba(74, 144, 226, 0.03);
                    transform: translateY(-2px);
                }
                
                .matkul-menu-disabled {
                    cursor: not-allowed;
                    opacity: 0.7;
                }
                
                .matkul-menu-disabled:hover {
                    transform: none;
                    background: none;
                }
                
                .matkul-menu-icon {
                    width: 48px;
                    height: 48px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 0.75rem;
                    font-size: 1.25rem;
                    transition: all 0.3s ease;
                    position: relative;
                }
                
                .matkul-menu-item:hover:not(.matkul-menu-disabled) .matkul-menu-icon {
                    transform: scale(1.1);
                }
                
                /* LOCK OVERLAY */
                .matkul-menu-lock {
                    position: absolute;
                    top: -6px;
                    right: -6px;
                    width: 20px;
                    height: 20px;
                    background: #ff6b6b;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.6rem;
                    color: white;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                    z-index: 2;
                }
                
                .matkul-menu-label {
                    color: #2C5282;
                    font-weight: 600;
                    font-size: 0.9rem;
                    margin-bottom: 0.25rem;
                }
                
                .matkul-menu-desc {
                    color: #6B7280;
                    font-size: 0.75rem;
                    line-height: 1.3;
                    margin: 0 0 0.5rem 0;
                }
                
                /* BADGE DALAM PENGEMBANGAN */
                .matkul-dev-badge {
                    background: rgba(255, 107, 107, 0.1);
                    color: #ff6b6b;
                    font-size: 0.6rem;
                    padding: 0.15rem 0.4rem;
                    border-radius: 10px;
                    font-weight: 600;
                    margin-top: 0.25rem;
                    border: 1px solid rgba(255, 107, 107, 0.2);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    white-space: nowrap;
                }
                
                /* RESPONSIVE DESIGN */
                @media (max-width: 768px) {
                    .matkul-header {
                        padding: 1.5rem 0;
                    }
                    
                    .matkul-title {
                        font-size: 1.5rem;
                    }
                    
                    .matkul-card-header {
                        padding: 1.25rem;
                    }
                    
                    .matkul-card-title {
                        font-size: 1.25rem;
                    }
                    
                    .matkul-card-meta {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 0.5rem;
                    }
                    
                    .matkul-meta-divider {
                        display: none;
                    }
                    
                    .matkul-dosen-info .d-flex {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 1rem;
                    }
                    
                    .matkul-card-body {
                        padding: 1.25rem;
                    }
                    
                    .matkul-info-card {
                        margin-bottom: 1rem;
                    }
                    
                    .matkul-menu-item {
                        padding: 0.75rem 0.25rem;
                    }
                    
                    .matkul-menu-icon {
                        width: 40px;
                        height: 40px;
                        font-size: 1rem;
                    }
                    
                    .matkul-dev-badge {
                        font-size: 0.55rem;
                        padding: 0.1rem 0.3rem;
                    }
                }
            `}</style>
        </section>
    );
}