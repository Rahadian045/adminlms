import React, { useMemo } from 'react';

// FUNGSI UTAMA: HITUNG SEMESTER OTOMATIS
function hitungSemesterOtomatis(angkatan) {
    const sekarang = new Date();
    const tahunSekarang = sekarang.getFullYear(); // Akan otomatis: 2024, 2025, 2026, dst
    const bulanSekarang = sekarang.getMonth() + 1; // 1-12 (Jan=1, Des=12)
    const tanggalSekarang = sekarang.getDate();
    
    // Validasi angkatan
    if (!angkatan || angkatan < 2000 || angkatan > tahunSekarang + 1) {
        angkatan = tahunSekarang - 1; // Default: tahun sebelumnya
    }
    
    const tahunMasuk = parseInt(angkatan);
    
    // Tentukan jenis semester berdasarkan bulan
    // Agustus(8)-Januari(1): Semester Ganjil
    // Februari(2)-Juli(7): Semester Genap
    let isSemesterGanjil;
    if (bulanSekarang >= 8 || bulanSekarang <= 1) {
        isSemesterGanjil = true; // Semester Ganjil
    } else {
        isSemesterGanjil = false; // Semester Genap
    }
    
    // Hitung selisih tahun
    let tahunBerjalan = tahunSekarang - tahunMasuk;
    
    console.log(`Perhitungan: Angkatan ${tahunMasuk}, Tahun ${tahunSekarang}, Selisih ${tahunBerjalan} tahun`);
    
    // LOGIKA PERHITUNGAN SEMESTER
    let semester;
    
    if (tahunBerjalan === 0) {
        // MAHASISWA BARU TAHUN INI
        if (bulanSekarang >= 8) {
            semester = 1; // Semester 1 Ganjil
            isSemesterGanjil = true;
        } else if (bulanSekarang >= 2 && bulanSekarang <= 7) {
            semester = 2; // Semester 2 Genap (tahun berikutnya)
            isSemesterGanjil = false;
        } else {
            semester = 1; // Januari: masih Semester 1 Ganjil
            isSemesterGanjil = true;
        }
    } else {
        // MAHASISWA TAHUN KEDUA DAN SETERUSNYA
        
        // RUMUS DASAR:
        // Semester Ganjil = (tahunBerjalan × 2) + 1
        // Semester Genap = tahunBerjalan × 2
        
        if (isSemesterGanjil) {
            semester = (tahunBerjalan * 2) + 1;
            
            // Penyesuaian untuk Januari
            if (bulanSekarang === 1) {
                // Januari masih semester ganjil tahun sebelumnya
                semester = (tahunBerjalan * 2) + 1;
            }
        } else {
            semester = tahunBerjalan * 2;
            
            // Penyesuaian untuk awal Agustus
            if (bulanSekarang === 8 && tanggalSekarang < 15) {
                // 1-14 Agustus masih semester genap sebelumnya
                semester = Math.max(2, (tahunBerjalan - 1) * 2);
            }
        }
    }
    
    // Validasi semester maksimal
    const maxSemester = 8;
    semester = Math.min(semester, maxSemester);
    
    // Tentukan tahun ke-
    const tahunKe = Math.ceil(semester / 2);
    
    // Hitung tahun ajaran
    let tahunAjaran;
    if (bulanSekarang >= 8) {
        tahunAjaran = `${tahunSekarang}/${tahunSekarang + 1}`;
    } else {
        tahunAjaran = `${tahunSekarang - 1}/${tahunSekarang}`;
    }
    
    // Hitung periode semester
    let periode;
    const tahunPeriode = tahunMasuk + Math.floor((semester - 1) / 2);
    
    if (isSemesterGanjil) {
        periode = `Agustus ${tahunPeriode} - Januari ${tahunPeriode + 1}`;
    } else {
        periode = `Februari ${tahunPeriode} - Juli ${tahunPeriode}`;
    }
    
    // Status kuliah
    let statusKuliah;
    if (semester >= 8) {
        statusKuliah = 'Semester Akhir';
    } else if (semester >= 6) {
        statusKuliah = 'Tingkat Akhir';
    } else if (semester >= 4) {
        statusKuliah = 'Tingkat Menengah';
    } else {
        statusKuliah = 'Tingkat Awal';
    }
    
    return {
        semester: semester,
        jenis: isSemesterGanjil ? 'Ganjil' : 'Genap',
        label: `Semester ${semester} (${isSemesterGanjil ? 'Ganjil' : 'Genap'})`,
        tahunAjaran: tahunAjaran,
        tahunMasuk: tahunMasuk,
        tahunSekarang: tahunSekarang,
        bulanSekarang: bulanSekarang,
        statusKuliah: statusKuliah,
        tahunKe: tahunKe,
        periode: periode,
        rumus: isSemesterGanjil 
            ? `(${tahunSekarang} - ${tahunMasuk}) × 2 + 1 = ${semester}`
            : `(${tahunSekarang} - ${tahunMasuk}) × 2 = ${semester}`
    };
}

// ============ CONTOH PERHITUNGAN TAHUN 2026 ============

// Simulasi tanggal: 15 Februari 2026
/*
CONTOH PERHITUNGAN:
1. Angkatan 2021:
   - Tahun 2026 - 2021 = 5 tahun
   - Februari = Semester Genap
   - Semester = 5 × 2 = 10 → tapi maksimal 8
   - Hasil: Semester 8 (Genap)

2. Angkatan 2022:
   - Tahun 2026 - 2022 = 4 tahun
   - Februari = Semester Genap
   - Semester = 4 × 2 = 8
   - Hasil: Semester 8 (Genap)

3. Angkatan 2023:
   - Tahun 2026 - 2023 = 3 tahun
   - Februari = Semester Genap
   - Semester = 3 × 2 = 6
   - Hasil: Semester 6 (Genap)

4. Angkatan 2024:
   - Tahun 2026 - 2024 = 2 tahun
   - Februari = Semester Genap
   - Semester = 2 × 2 = 4
   - Hasil: Semester 4 (Genap)

5. Angkatan 2025:
   - Tahun 2026 - 2025 = 1 tahun
   - Februari = Semester Genap
   - Semester = 1 × 2 = 2
   - Hasil: Semester 2 (Genap)
*/

export default function HeaderMahasiswa({ stats, user }) {
    const dashboardStats = stats || {
        totalMataKuliah: 0,
        totalDosen: 0,
        totalTugasDikerjakan: 0,
        totalTugas: 0,
        totalPresensi: 0,
        totalMateri: 0,
        totalProgress: 0
    };

    // Gunakan data dari props atau dari window
    const userData = user || window.dashboardData?.user || window.authUser || { 
        name: 'Mahasiswa', 
        prodi: 'FKIP',
        nim: '12345678',
        angkatan: '2023' // Default angkatan 2023
    };

    // Hitung semester otomatis
    const semesterInfo = useMemo(() => {
        const angkatan = userData.angkatan || '2023';
        return hitungSemesterOtomatis(angkatan);
    }, [userData.angkatan]);

    // Tampilkan info debug di console
    console.log(`Angkatan: ${userData.angkatan}`);
    console.log('Hasil perhitungan semester:', semesterInfo);

    // Hitung persentase tugas
    const tugasPercentage = dashboardStats.totalTugas > 0 
        ? Math.round((dashboardStats.totalTugasDikerjakan / dashboardStats.totalTugas) * 100)
        : 0;

    return (
        <header
            className="mk-dashboard-header"
            style={{
                minHeight: "75vh",
                paddingTop: "140px",
                marginTop: "-80px",
                position: "relative",
                overflow: "hidden",
                background: "linear-gradient(135deg, #f8f5ff 0%, #f1ecff 50%, #e9e0ff 100%)"
            }}
        >
            {/* Background Elements */}
            <div className="mk-background-elements">
                <div className="mk-dots-pattern"></div>
                <div className="mk-gradient-blur mk-gradient-1"></div>
                <div className="mk-gradient-blur mk-gradient-2"></div>
                <div className="mk-floating-shape mk-shape-1"></div>
                <div className="mk-floating-shape mk-shape-2"></div>
                <div className="mk-floating-shape mk-shape-3"></div>
            </div>

            <div className="container position-relative" style={{ zIndex: 2 }}>
                <div className="row align-items-center">
                    {/* Left Column */}
                    <div className="col-lg-6 mb-5 mb-lg-0">
                        <div className="mb-5">
                            <div className="d-flex align-items-center gap-2 mb-3">
                                <div className="mk-brand-badge">
                                    <i className="fa-solid fa-graduation-cap"></i>
                                    LMS FKIP • {semesterInfo.tahunAjaran}
                                </div>
                                <span className="mk-welcome-badge">
                                    👋 Halo, <strong>{userData.name?.split(' ')[0] || 'Mahasiswa'}</strong>
                                </span>
                            </div>
                            
                            <h1 className="fw-bold mk-title-gradient mb-4">
                                Pantau Perjalanan <br/> Akademik Anda
                            </h1>
                            
                            <div className="mk-semester-info-large mb-4">
                                <div className="mk-current-semester">
                                    <i className="fa-solid fa-calendar-alt me-2"></i>
                                    <span className="mk-semester-number">{semesterInfo.semester}</span>
                                    <span className="mk-semester-text">
                                        Semester {semesterInfo.semester} • {semesterInfo.jenis}
                                    </span>
                                </div>
                                <p className="mk-subtitle mb-4">
                                    Angkatan {userData.angkatan} • Tahun ke-{semesterInfo.tahunKe}
                                    <br/>
                                    Periode: {semesterInfo.periode}
                                </p>
                            </div>
                            
                            <div className="d-flex gap-3 mt-4">
                                <button 
                                    className="mk-primary-btn"
                                    onClick={() => window.location.href = '/mahasiswa/mata-kuliah'}
                                >
                                    <i className="fa-solid fa-book-open"></i>
                                    Lihat Mata Kuliah
                                </button>
                                <button 
                                    className="mk-secondary-btn"
                                    onClick={() => window.location.href = '/mahasiswa/mata-kuliah'}
                                >
                                    <i className="fa-solid fa-list-check me-2"></i>
                                    Tugas Saya
                                </button>
                            </div>
                        </div>
                        
                        {/* Quick Stats Grid */}
                        <div className="row g-4 mb-5">
                            {[
                                {
                                    icon: 'fa-book-open',
                                    value: dashboardStats.totalMataKuliah,
                                    label: 'Mata Kuliah',
                                    color: '#7c3aed',
                                    suffix: 'Matkul'
                                },
                                {
                                    icon: 'fa-chalkboard-user',
                                    value: dashboardStats.totalDosen,
                                    label: 'Dosen Pengampu',
                                    color: '#0ea5e9',
                                    suffix: 'Orang'
                                },
                                {
                                    icon: 'fa-circle-check',
                                    value: `${dashboardStats.totalTugasDikerjakan}/${dashboardStats.totalTugas}`,
                                    label: 'Tugas Selesai',
                                    color: '#10b981',
                                    progress: tugasPercentage,
                                    suffix: `(${tugasPercentage}%)`
                                },
                                {
                                    icon: 'fa-calendar-check',
                                    value: dashboardStats.totalPresensi,
                                    label: 'Kehadiran',
                                    color: '#f59e0b',
                                    suffix: 'Hadir'
                                }
                            ].map((stat, index) => (
                                <div className="col-sm-6" key={index}>
                                    <div className="mk-stat-card-improved">
                                        <div 
                                            className="mk-stat-icon-improved"
                                            style={{ background: `${stat.color}15`, borderColor: `${stat.color}30` }}
                                        >
                                            <i className={`fa-solid ${stat.icon}`} style={{ color: stat.color }}></i>
                                        </div>
                                        <div className="mk-stat-content">
                                            <div className="d-flex align-items-end gap-2">
                                                <h3 className="mk-stat-number-improved">{stat.value}</h3>
                                                {stat.suffix && (
                                                    <span className="mk-stat-suffix">{stat.suffix}</span>
                                                )}
                                            </div>
                                            <p className="mk-stat-label-improved">{stat.label}</p>
                                            {stat.progress && (
                                                <div className="mk-mini-progress">
                                                    <div 
                                                        className="mk-mini-progress-fill"
                                                        style={{ 
                                                            width: `${stat.progress}%`,
                                                            background: stat.color
                                                        }}
                                                    ></div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        {/* Academic Progress */}
                        <div className="mk-progress-card">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <div>
                                    <h4 className="mk-progress-title">Progress Akademik</h4>
                                    <p className="mk-progress-subtitle">
                                        Semester {semesterInfo.semester} • {semesterInfo.statusKuliah}
                                    </p>
                                </div>
                                <div className="mk-progress-percent-circle">
                                    <svg width="60" height="60" viewBox="0 0 120 120">
                                        <circle 
                                            cx="60" 
                                            cy="60" 
                                            r="54" 
                                            fill="none" 
                                            stroke="#e5e7eb" 
                                            strokeWidth="12"
                                        />
                                        <circle 
                                            cx="60" 
                                            cy="60" 
                                            r="54" 
                                            fill="none" 
                                            stroke="url(#progressGradient)" 
                                            strokeWidth="12"
                                            strokeLinecap="round"
                                            strokeDasharray={`${dashboardStats.totalProgress * 3.39} 339`}
                                            transform="rotate(-90 60 60)"
                                        />
                                        <defs>
                                            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#7c3aed" />
                                                <stop offset="100%" stopColor="#a78bfa" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                    <span className="mk-progress-percent-value">
                                        {dashboardStats.totalProgress}%
                                    </span>
                                </div>
                            </div>
                            
                            <div className="mk-progress-bar-improved">
                                <div 
                                    className="mk-progress-fill-improved" 
                                    style={{ width: `${dashboardStats.totalProgress}%` }}
                                ></div>
                            </div>
                            
                            <div className="d-flex justify-content-between mt-3">
                                <span className="mk-progress-start">Awal Semester</span>
                                <span className="mk-progress-end">Target Lulus</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Dashboard Card */}
                    <div className="col-lg-6">
                        <div className="mk-dashboard-card-improved">
                            <div className="mk-dashboard-card-header-improved">
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <h3 className="mk-dashboard-title-improved">Dashboard Mahasiswa</h3>
                                        <p className="mk-dashboard-subtitle-improved">
                                            Tahun {semesterInfo.tahunSekarang} • {semesterInfo.tahunAjaran}
                                        </p>
                                    </div>
                                    <div className="mk-user-status">
                                        <div className="mk-status-indicator"></div>
                                        <span>{semesterInfo.statusKuliah}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mk-dashboard-card-body-improved">
                                {/* Profile Section */}
                                <div className="mk-profile-section">
                                    <div className="mk-profile-avatar-placeholder">
                                        <div className="mk-initial-circle">
                                            {userData.name?.charAt(0).toUpperCase() || 'M'}
                                        </div>
                                    </div>
                                    <div className="mk-profile-info">
                                        <h4 className="mk-profile-name">{userData.name || 'Mahasiswa'}</h4>
                                        <div className="mk-profile-details">
                                            <span className="mk-profile-prodi">
                                                <i className="fa-solid fa-graduation-cap me-1"></i>
                                                {userData.prodi || 'FKIP'}
                                            </span>
                                            <span className="mk-profile-nim">
                                                <i className="fa-solid fa-id-card me-1"></i>
                                                NIM: {userData.nim || '12345678'}
                                            </span>
                                        </div>
                                        <div className="mt-3">
                                            <div className="mk-semester-badge-large">
                                                <i className="fa-solid fa-calendar-week me-1"></i>
                                                {semesterInfo.label}
                                            </div>
                                            <div className="mt-2 mk-angkatan-badge">
                                                <i className="fa-solid fa-calendar-alt me-1"></i>
                                                Angkatan: {userData.angkatan || '2023'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Divider */}
                                <div className="mk-divider">
                                    <span>Detail Semester</span>
                                </div>
                                
                                {/* Semester Calculation Info */}
                                <div className="mk-calculation-info">
                                    <div className="mk-calculation-card">
                                        <div className="mk-calculation-header">
                                            <i className="fa-solid fa-calculator me-2"></i>
                                            Perhitungan Semester Otomatis
                                        </div>
                                        <div className="mk-calculation-body">
                                            <div className="row">
                                                <div className="col-6">
                                                    <div className="mk-calculation-item">
                                                        <small>Tahun Masuk</small>
                                                        <div className="mk-calculation-value">
                                                            {semesterInfo.tahunMasuk}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-6">
                                                    <div className="mk-calculation-item">
                                                        <small>Tahun Sekarang</small>
                                                        <div className="mk-calculation-value">
                                                            {semesterInfo.tahunSekarang}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mk-calculation-formula mt-3">
                                                <code>
                                                    {semesterInfo.rumus}
                                                </code>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Divider */}
                                <div className="mk-divider">
                                    <span>Ringkasan Aktivitas</span>
                                </div>
                                
                                {/* Activity Summary */}
                                <div className="row g-3 mb-4">
                                    <div className="col-6">
                                        <div className="mk-activity-card">
                                            <div className="mk-activity-icon" style={{ background: '#f0f9ff' }}>
                                                <i className="fa-solid fa-book"></i>
                                            </div>
                                            <div className="mk-activity-content">
                                                <h5>{dashboardStats.totalMateri}</h5>
                                                <p>Materi Tersedia</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="mk-activity-card">
                                            <div className="mk-activity-icon" style={{ background: '#fef2f2' }}>
                                                <i className="fa-solid fa-clock-rotate-left"></i>
                                            </div>
                                            <div className="mk-activity-content">
                                                <h5>{dashboardStats.totalPresensi}</h5>
                                                <p>Kehadiran</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Semester Timeline */}
                                <div className="mk-semester-timeline">
                                    <h6 className="mk-semester-timeline-title">
                                        Perjalanan Akademik (Maksimal 8 Semester)
                                    </h6>
                                    <div className="mk-timeline-progress">
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
                                            const tahunSemester = semesterInfo.tahunMasuk + Math.ceil(sem / 2) - 1;
                                            const jenisSemester = sem % 2 === 1 ? 'Ganjil' : 'Genap';
                                            
                                            return (
                                                <div 
                                                    key={sem} 
                                                    className={`mk-timeline-item ${
                                                        sem < semesterInfo.semester ? 'mk-timeline-item-completed' :
                                                        sem === semesterInfo.semester ? 'mk-timeline-item-current' :
                                                        'mk-timeline-item-upcoming'
                                                    }`}
                                                    title={`Semester ${sem} (${jenisSemester} ${tahunSemester})`}
                                                >
                                                    <div className="mk-timeline-dot"></div>
                                                    {sem < 8 && <div className="mk-timeline-line"></div>}
                                                    <div className="mk-timeline-label">S{sem}</div>
                                                    <div className="mk-timeline-year">T{Math.ceil(sem / 2)}</div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="mt-3 text-center">
                                        <small className="text-muted">
                                            Sistem menghitung otomatis berdasarkan tanggal: {new Date().toLocaleDateString('id-ID')}
                                        </small>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mk-dashboard-card-footer-improved">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div className="mk-last-login">
                                        <i className="fa-solid fa-clock me-1"></i>
                                        Terakhir login: {new Date().toLocaleDateString('id-ID', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </div>
                                    <button className="mk-floating-action-btn" 
                                        onClick={() => window.location.href = '/mahasiswa/profile'}>
                                        <i className="fa-solid fa-user"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                /* Base Styles */
                .mk-dashboard-header {
                    position: relative;
                }
                
                /* Background Elements */
                .mk-background-elements {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    overflow: hidden;
                    z-index: 0;
                }
                
                .mk-dots-pattern {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-image: radial-gradient(circle at 25% 25%, rgba(124, 58, 237, 0.1) 2px, transparent 2px);
                    background-size: 40px 40px;
                    opacity: 0.5;
                }
                
                .mk-gradient-blur {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(80px);
                    opacity: 0.3;
                }
                
                .mk-gradient-1 {
                    width: 300px;
                    height: 300px;
                    background: linear-gradient(135deg, #7c3aed, #a78bfa);
                    top: -150px;
                    right: -100px;
                }
                
                .mk-gradient-2 {
                    width: 400px;
                    height: 400px;
                    background: linear-gradient(135deg, #0ea5e9, #38bdf8);
                    bottom: -200px;
                    left: -200px;
                }
                
                .mk-floating-shape {
                    position: absolute;
                    border-radius: 20px;
                    background: rgba(255, 255, 255, 0.2);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                }
                
                .mk-shape-1 {
                    width: 60px;
                    height: 60px;
                    top: 20%;
                    right: 15%;
                    animation: float 20s infinite ease-in-out;
                }
                
                .mk-shape-2 {
                    width: 40px;
                    height: 40px;
                    bottom: 30%;
                    left: 10%;
                    animation: float 25s infinite ease-in-out reverse;
                }
                
                .mk-shape-3 {
                    width: 30px;
                    height: 30px;
                    top: 50%;
                    left: 20%;
                    animation: float 15s infinite ease-in-out;
                }
                
                /* Brand Badge */
                .mk-brand-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    background: rgba(124, 58, 237, 0.1);
                    color: #7c3aed;
                    padding: 6px 12px;
                    border-radius: 8px;
                    font-size: 0.75rem;
                    font-weight: 600;
                    border: 1px solid rgba(124, 58, 237, 0.2);
                }
                
                /* Welcome Badge */
                .mk-welcome-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    background: white;
                    color: #4b5563;
                    padding: 6px 12px;
                    border-radius: 8px;
                    font-size: 0.875rem;
                    border: 1px solid #e5e7eb;
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
                }
                
                /* Semester Info Large */
                .mk-semester-info-large {
                    background: white;
                    border-radius: 16px;
                    padding: 1.5rem;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
                    border: 1px solid rgba(124, 58, 237, 0.2);
                }
                
                .mk-current-semester {
                    display: flex;
                    align-items: center;
                    margin-bottom: 0.5rem;
                }
                
                .mk-semester-number {
                    font-size: 2.5rem;
                    font-weight: 800;
                    color: #7c3aed;
                    margin-right: 0.75rem;
                    line-height: 1;
                }
                
                .mk-semester-text {
                    font-size: 1.25rem;
                    font-weight: 600;
                    color: #1f2937;
                }
                
                .mk-subtitle {
                    font-size: 1rem;
                    color: #6b7280;
                    line-height: 1.7;
                }
                
                /* Buttons */
                .mk-primary-btn, .mk-secondary-btn {
                    padding: 0.75rem 1.5rem;
                    border-radius: 10px;
                    font-weight: 600;
                    font-size: 0.875rem;
                    display: inline-flex;
                    align-items: center;
                    border: none;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                
                .mk-primary-btn {
                    background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
                    color: white;
                    box-shadow: 0 4px 15px rgba(124, 58, 237, 0.3);
                }
                
                .mk-primary-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(124, 58, 237, 0.4);
                }
                
                .mk-secondary-btn {
                    background: white;
                    color: #4b5563;
                    border: 2px solid #e5e7eb;
                }
                
                .mk-secondary-btn:hover {
                    background: #f9fafb;
                    border-color: #7c3aed;
                    color: #7c3aed;
                }
                
                /* Improved Stat Cards */
                .mk-stat-card-improved {
                    background: white;
                    border-radius: 16px;
                    padding: 1.25rem;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
                    border: 1px solid rgba(229, 231, 235, 0.8);
                    transition: all 0.3s ease;
                    height: 100%;
                }
                
                .mk-stat-card-improved:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
                    border-color: rgba(124, 58, 237, 0.2);
                }
                
                .mk-stat-icon-improved {
                    width: 56px;
                    height: 56px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                    border: 2px solid;
                    flex-shrink: 0;
                }
                
                .mk-stat-content {
                    flex: 1;
                    min-width: 0;
                }
                
                .mk-stat-number-improved {
                    font-size: 1.75rem;
                    font-weight: 800;
                    color: #1f2937;
                    margin: 0;
                    line-height: 1;
                }
                
                .mk-stat-suffix {
                    font-size: 0.75rem;
                    color: #9ca3af;
                    font-weight: 500;
                    margin-bottom: 4px;
                }
                
                .mk-stat-label-improved {
                    font-size: 0.875rem;
                    color: #6b7280;
                    margin: 0.25rem 0 0.5rem;
                }
                
                .mk-mini-progress {
                    height: 4px;
                    background: rgba(229, 231, 235, 0.8);
                    border-radius: 2px;
                    overflow: hidden;
                }
                
                .mk-mini-progress-fill {
                    height: 100%;
                    border-radius: 2px;
                    transition: width 0.6s ease;
                }
                
                /* Progress Card */
                .mk-progress-card {
                    background: white;
                    border-radius: 20px;
                    padding: 1.5rem;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
                    border: 1px solid rgba(229, 231, 235, 0.8);
                }
                
                .mk-progress-title {
                    font-size: 1.125rem;
                    font-weight: 700;
                    color: #1f2937;
                    margin: 0;
                }
                
                .mk-progress-subtitle {
                    font-size: 0.875rem;
                    color: #6b7280;
                    margin: 0.25rem 0 0;
                }
                
                .mk-progress-percent-circle {
                    position: relative;
                    width: 60px;
                    height: 60px;
                }
                
                .mk-progress-percent-value {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    font-size: 1rem;
                    font-weight: 700;
                    color: #7c3aed;
                }
                
                .mk-progress-bar-improved {
                    height: 8px;
                    background: rgba(229, 231, 235, 0.8);
                    border-radius: 4px;
                    overflow: hidden;
                    margin: 1rem 0;
                }
                
                .mk-progress-fill-improved {
                    height: 100%;
                    background: linear-gradient(90deg, #7c3aed, #a78bfa);
                    border-radius: 4px;
                    transition: width 1s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                
                .mk-progress-start, .mk-progress-end {
                    font-size: 0.75rem;
                    color: #9ca3af;
                    font-weight: 500;
                }
                
                /* Improved Dashboard Card */
                .mk-dashboard-card-improved {
                    background: white;
                    border-radius: 24px;
                    overflow: hidden;
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
                    border: 1px solid rgba(229, 231, 235, 0.8);
                    transition: transform 0.4s ease;
                    height: 100%;
                }
                
                .mk-dashboard-card-improved:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.12);
                }
                
                .mk-dashboard-card-header-improved {
                    background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
                    padding: 1.75rem 2rem;
                    color: white;
                    position: relative;
                    overflow: hidden;
                }
                
                .mk-dashboard-card-header-improved::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    right: 0;
                    width: 150px;
                    height: 150px;
                    background: linear-gradient(135deg, rgba(124, 58, 237, 0.2), transparent);
                    border-radius: 50%;
                    transform: translate(30%, -30%);
                }
                
                .mk-dashboard-title-improved {
                    font-size: 1.5rem;
                    font-weight: 800;
                    margin: 0 0 0.25rem;
                    color: white;
                }
                
                .mk-dashboard-subtitle-improved {
                    font-size: 0.875rem;
                    opacity: 0.8;
                    margin: 0;
                    color: #d1d5db;
                }
                
                .mk-user-status {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    background: rgba(255, 255, 255, 0.1);
                    padding: 4px 8px;
                    border-radius: 6px;
                    font-size: 0.75rem;
                    font-weight: 500;
                    backdrop-filter: blur(10px);
                }
                
                .mk-status-indicator {
                    width: 6px;
                    height: 6px;
                    background: #10b981;
                    border-radius: 50%;
                    animation: pulse 2s infinite;
                }
                
                .mk-dashboard-card-body-improved {
                    padding: 2rem;
                    background: linear-gradient(to bottom, #faf5ff, #ffffff);
                }
                
                /* Profile Section */
                .mk-profile-section {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                }
                
                .mk-profile-avatar-placeholder {
                    position: relative;
                    width: 80px;
                    height: 80px;
                    flex-shrink: 0;
                }
                
                .mk-initial-circle {
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 2rem;
                    font-weight: 700;
                    border: 4px solid white;
                    box-shadow: 0 8px 25px rgba(124, 58, 237, 0.2);
                }
                
                .mk-profile-info {
                    flex: 1;
                    min-width: 0;
                }
                
                .mk-profile-name {
                    font-size: 1.25rem;
                    font-weight: 700;
                    color: #1f2937;
                    margin: 0 0 0.5rem;
                }
                
                .mk-profile-details {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 1rem;
                    font-size: 0.875rem;
                    color: #6b7280;
                }
                
                .mk-profile-prodi, .mk-profile-nim {
                    display: flex;
                    align-items: center;
                }
                
                .mk-semester-badge-large {
                    display: inline-flex;
                    align-items: center;
                    background: rgba(124, 58, 237, 0.1);
                    color: #7c3aed;
                    padding: 8px 16px;
                    border-radius: 10px;
                    font-size: 1rem;
                    font-weight: 600;
                    border: 2px solid rgba(124, 58, 237, 0.2);
                }
                
                .mk-angkatan-badge {
                    display: inline-flex;
                    align-items: center;
                    background: rgba(14, 165, 233, 0.1);
                    color: #0ea5e9;
                    padding: 6px 12px;
                    border-radius: 8px;
                    font-size: 0.875rem;
                    font-weight: 600;
                }
                
                /* Divider */
                .mk-divider {
                    position: relative;
                    text-align: center;
                    margin: 2rem 0;
                }
                
                .mk-divider::before {
                    content: '';
                    position: absolute;
                    top: 50%;
                    left: 0;
                    right: 0;
                    height: 1px;
                    background: #e5e7eb;
                }
                
                .mk-divider span {
                    position: relative;
                    display: inline-block;
                    background: white;
                    padding: 0 1rem;
                    color: #6b7280;
                    font-size: 0.875rem;
                    font-weight: 600;
                }
                
                /* Calculation Info */
                .mk-calculation-info {
                    margin-bottom: 1.5rem;
                }
                
                .mk-calculation-card {
                    background: #f8fafc;
                    border-radius: 12px;
                    border: 1px solid #e5e7eb;
                    overflow: hidden;
                }
                
                .mk-calculation-header {
                    background: rgba(124, 58, 237, 0.05);
                    padding: 0.75rem 1rem;
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #7c3aed;
                    border-bottom: 1px solid #e5e7eb;
                }
                
                .mk-calculation-body {
                    padding: 1rem;
                }
                
                .mk-calculation-item small {
                    font-size: 0.75rem;
                    color: #6b7280;
                }
                
                .mk-calculation-value {
                    font-size: 1.25rem;
                    font-weight: 700;
                    color: #1f2937;
                }
                
                .mk-calculation-formula {
                    background: white;
                    padding: 0.75rem;
                    border-radius: 8px;
                    border: 1px solid #e5e7eb;
                }
                
                .mk-calculation-formula code {
                    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
                    font-size: 0.875rem;
                    color: #7c3aed;
                }
                
                /* Activity Cards */
                .mk-activity-card {
                    background: white;
                    border-radius: 12px;
                    padding: 1rem;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    border: 1px solid #e5e7eb;
                    transition: all 0.3s ease;
                }
                
                .mk-activity-card:hover {
                    border-color: #7c3aed;
                    transform: translateY(-2px);
                }
                
                .mk-activity-icon {
                    width: 40px;
                    height: 40px;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.25rem;
                }
                
                .mk-activity-content h5 {
                    font-size: 1.25rem;
                    font-weight: 700;
                    color: #1f2937;
                    margin: 0;
                }
                
                .mk-activity-content p {
                    font-size: 0.75rem;
                    color: #6b7280;
                    margin: 0;
                }
                
                /* Semester Timeline */
                .mk-semester-timeline {
                    margin-top: 2rem;
                    padding: 1rem;
                    background: #f8fafc;
                    border-radius: 12px;
                    border: 1px solid #e5e7eb;
                }
                
                .mk-semester-timeline-title {
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #4b5563;
                    margin-bottom: 1.5rem;
                    text-align: center;
                }
                
                .mk-timeline-progress {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    position: relative;
                }
                
                .mk-timeline-item {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    position: relative;
                    z-index: 2;
                    flex: 1;
                }
                
                .mk-timeline-dot {
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: #e5e7eb;
                    border: 2px solid white;
                    transition: all 0.3s ease;
                }
                
                .mk-timeline-item-completed .mk-timeline-dot {
                    background: #10b981;
                    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
                }
                
                .mk-timeline-item-current .mk-timeline-dot {
                    background: #7c3aed;
                    transform: scale(1.2);
                    box-shadow: 0 0 0 4px rgba(124, 58, 237, 0.3);
                    animation: pulse 2s infinite;
                }
                
                .mk-timeline-line {
                    position: absolute;
                    top: 7px;
                    left: 50%;
                    width: 100%;
                    height: 2px;
                    background: #e5e7eb;
                    z-index: 1;
                }
                
                .mk-timeline-label {
                    font-size: 0.75rem;
                    color: #9ca3af;
                    margin-top: 4px;
                    font-weight: 500;
                }
                
                .mk-timeline-item-current .mk-timeline-label {
                    color: #7c3aed;
                    font-weight: 600;
                }
                
                .mk-timeline-item-completed .mk-timeline-label {
                    color: #374151;
                    font-weight: 600;
                }
                
                .mk-timeline-year {
                    font-size: 0.625rem;
                    color: #9ca3af;
                    margin-top: 2px;
                }
                
                /* Footer */
                .mk-dashboard-card-footer-improved {
                    padding: 1.25rem 2rem;
                    background: #f9fafb;
                    border-top: 1px solid #e5e7eb;
                }
                
                .mk-last-login {
                    font-size: 0.75rem;
                    color: #6b7280;
                    display: flex;
                    align-items: center;
                }
                
                .mk-floating-action-btn {
                    width: 44px;
                    height: 44px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
                    color: white;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.25rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(124, 58, 237, 0.3);
                }
                
                .mk-floating-action-btn:hover {
                    transform: rotate(90deg) scale(1.1);
                    box-shadow: 0 6px 20px rgba(124, 58, 237, 0.4);
                }
                
                /* Animations */
                @keyframes float {
                    0%, 100% { 
                        transform: translateY(0) rotate(0deg); 
                    }
                    33% { 
                        transform: translateY(-20px) rotate(120deg); 
                    }
                    66% { 
                        transform: translateY(10px) rotate(240deg); 
                    }
                }
                
                @keyframes pulse {
                    0%, 100% { 
                        opacity: 1; 
                        transform: scale(1);
                    }
                    50% { 
                        opacity: 0.5; 
                        transform: scale(0.8);
                    }
                }
                
                /* Responsive Design */
                @media (max-width: 992px) {
                    .mk-semester-number {
                        font-size: 2rem;
                    }
                    
                    .mk-semester-text {
                        font-size: 1rem;
                    }
                    
                    .mk-profile-section {
                        flex-direction: column;
                        text-align: center;
                        gap: 1rem;
                    }
                    
                    .mk-profile-details {
                        justify-content: center;
                    }
                    
                    .mk-timeline-progress {
                        gap: 8px;
                    }
                }
                
                @media (max-width: 768px) {
                    .mk-semester-info-large {
                        padding: 1rem;
                    }
                    
                    .mk-semester-number {
                        font-size: 1.75rem;
                    }
                    
                    .mk-dashboard-card-improved {
                        margin-top: 2rem;
                    }
                    
                    .mk-primary-btn, .mk-secondary-btn {
                        padding: 0.625rem 1.25rem;
                        font-size: 0.8125rem;
                    }
                    
                    .mk-stat-card-improved {
                        padding: 1rem;
                    }
                    
                    .mk-stat-number-improved {
                        font-size: 1.5rem;
                    }
                    
                    .mk-timeline-progress {
                        flex-wrap: wrap;
                        gap: 4px;
                    }
                    
                    .mk-timeline-item {
                        flex: 0 0 calc(25% - 4px);
                        margin-bottom: 1rem;
                    }
                    
                    .mk-timeline-dot {
                        width: 12px;
                        height: 12px;
                    }
                    
                    .mk-timeline-label {
                        font-size: 0.65rem;
                    }
                    
                    .mk-timeline-year {
                        display: none;
                    }
                }
                
                @media (max-width: 576px) {
                    .mk-semester-number {
                        font-size: 1.5rem;
                    }
                    
                    .mk-semester-text {
                        font-size: 0.875rem;
                    }
                    
                    .mk-dashboard-title-improved {
                        font-size: 1.25rem;
                    }
                    
                    .mk-profile-name {
                        font-size: 1.125rem;
                    }
                    
                    .mk-timeline-item {
                        flex: 0 0 calc(50% - 4px);
                    }
                }
            `}</style>
        </header>
    );
}