import React, { useState, useEffect } from "react";

export default function DashboardDosen() {
    const [stats, setStats] = useState({
        jumlahMateri: 0,
        jumlahKelas: 0,
        jumlahPresensi: 0,
        jumlahTugas: 0,
        tugasBelumDinilai: 0,
        tugasSudahDinilai: 0,
        userData: {},
        kelasSaya: [],
        kelasAkses: [],
        jumlahKelasSaya: 0,
        jumlahKelasAkses: 0,
        viewMode: 'all', // 'all', 'mine', 'shared'
        loading: true
    });

    // Fungsi untuk mendapatkan URL gambar
    const getProfileImage = (gambarPath) => {
        if (!gambarPath) {
            return '/images/default-avatar.png';
        }
        
        // Cek apakah path sudah lengkap
        if (gambarPath.startsWith('http') || gambarPath.startsWith('/')) {
            return gambarPath;
        }
        
        // Jika path relatif storage
        if (gambarPath.startsWith('storage/')) {
            return `/${gambarPath}`;
        }
        
        // Jika hanya nama file
        return `/storage/${gambarPath}`;
    };

    useEffect(() => {
        const root = document.getElementById("app");
        
        if (root) {
            console.log("🔍 All dataset attributes:", {
                materi: root.dataset.materi,
                kelas: root.dataset.kelas,
                presensi: root.dataset.presensi,
                tugas: root.dataset.tugas,
                tugasBelumDinilai: root.dataset.tugasBelumDinilai,
                tugasSudahDinilai: root.dataset.tugasSudahDinilai,
                user: root.dataset.user
            });

            const userData = JSON.parse(root.dataset.user || '{}');
            
            // Proses gambar user
            const processedUserData = {
                ...userData,
                gambar: getProfileImage(userData.gambar)
            };

            const newStats = {
                jumlahMateri: Number(root.dataset.materi || 0),
                jumlahKelas: Number(root.dataset.kelas || 0),
                jumlahPresensi: Number(root.dataset.presensi || 0),
                jumlahTugas: Number(root.dataset.tugas || 0),
                tugasBelumDinilai: Number(root.dataset.tugasBelumDinilai || 0),
                tugasSudahDinilai: Number(root.dataset.tugasSudahDinilai || 0),
                userData: processedUserData,
                kelasSaya: JSON.parse(root.dataset.kelasSaya || '[]'),
                kelasAkses: JSON.parse(root.dataset.kelasAkses || '[]'),
                jumlahKelasSaya: Number(root.dataset.jumlahKelasSaya || 0),
                jumlahKelasAkses: Number(root.dataset.jumlahKelasAkses || 0),
                viewMode: 'all',
                loading: false
            };

            console.log("📊 Parsed stats:", newStats);
            console.log("🏫 Kelas Akses Detail:", newStats.kelasAkses);
            setStats(newStats);
        }
    }, []);

    // Fungsi untuk toggle view
    const toggleViewMode = (mode) => {
        setStats(prev => ({ ...prev, viewMode: mode }));
    };

    // Filter data berdasarkan view mode
    const getFilteredData = () => {
        switch(stats.viewMode) {
            case 'mine':
                return {
                    jumlahKelas: stats.jumlahKelasSaya,
                    jumlahMateri: stats.jumlahMateri - calculateMateriAkses(),
                    jumlahTugas: stats.jumlahTugas - calculateTugasAkses(),
                    description: "Hanya menampilkan kelas yang Anda miliki",
                    badge: "Kelas Saya",
                    color: "primary",
                    icon: "fas fa-user"
                };
            case 'shared':
                return {
                    jumlahKelas: stats.jumlahKelasAkses,
                    jumlahMateri: calculateMateriAkses(),
                    jumlahTugas: calculateTugasAkses(),
                    description: "Kelas yang dibagikan dosen lain kepada Anda",
                    badge: "Kelas Berbagi Akses",
                    color: "success",
                    icon: "fas fa-share-alt"
                };
            default: // 'all'
                return {
                    jumlahKelas: stats.jumlahKelas,
                    jumlahMateri: stats.jumlahMateri,
                    jumlahTugas: stats.jumlahTugas,
                    description: "Semua kelas yang bisa Anda akses",
                    badge: "Semua Akses",
                    color: "info",
                    icon: "fas fa-layer-group"
                };
        }
    };

    // Hitung materi dari kelas akses
    const calculateMateriAkses = () => {
        let total = 0;
        stats.kelasAkses.forEach(akses => {
            if (akses.hak_akses && akses.hak_akses.materi) {
                // Ini contoh, bisa diganti dengan hitungan real dari API
                total += 5; // Anggap rata-rata 5 materi per kelas
            }
        });
        return total;
    };

    // Hitung tugas dari kelas akses
    const calculateTugasAkses = () => {
        let total = 0;
        stats.kelasAkses.forEach(akses => {
            if (akses.hak_akses && akses.hak_akses.tugas) {
                // Ini contoh, bisa diganti dengan hitungan real dari API
                total += 3; // Anggap rata-rata 3 tugas per kelas
            }
        });
        return total;
    };

    const filteredData = getFilteredData();

    if (stats.loading) {
        return (
            <div className="container-fluid py-4">
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Memuat dashboard...</p>
                </div>
            </div>
        );
    }

    // Data untuk statistik cards
    const statsCards = [
        {
            title: "Kelas Diampu",
            value: filteredData.jumlahKelas,
            icon: "fas fa-chalkboard-teacher",
            color: `bg-${filteredData.color}`,
            link: "/dosen/kelas",
            description: filteredData.description,
            badge: (
                <span className={`badge bg-${filteredData.color} ms-2`}>
                    <i className={`${filteredData.icon} me-1`}></i>
                    {stats.viewMode === 'all' ? 'Total' : 
                     stats.viewMode === 'mine' ? 'Milik Saya' : 'Berbagi Akses'}
                </span>
            )
        },
        {
            title: "Total Presensi",
            value: stats.jumlahPresensi,
            icon: "fas fa-calendar-check",
            color: "bg-success",
            link: "/dosen/presensi",
            description: `${stats.jumlahPresensi} data presensi`,
            badge: null
        },
        {
            title: "Materi",
            value: filteredData.jumlahMateri,
            icon: "fas fa-book",
            color: "bg-info",
            link: "/dosen/materi",
            description: `${filteredData.jumlahMateri} materi diupload`,
            badge: null
        },
        {
            title: "Tugas",
            value: filteredData.jumlahTugas,
            icon: "fas fa-tasks",
            color: "bg-warning",
            link: "/dosen/tugas",
            description: `${stats.tugasBelumDinilai} tugas belum dinilai`,
            badge: null
        }
    ];

    // Data untuk menu cepat
    const quickMenus = [
        {
            title: "Upload Materi Baru",
            icon: "fas fa-upload",
            link: "/dosen/materi/create",
            color: "text-primary",
            bgColor: "bg-primary-light"
        },
        {
            title: "Buat Tugas",
            icon: "fas fa-plus-circle",
            link: "/dosen/tugas/create",
            color: "text-success",
            bgColor: "bg-success-light"
        },
        {
            title: "Lihat Mahasiswa",
            icon: "fas fa-users",
            link: "/dosen/mahasiswa",
            color: "text-warning",
            bgColor: "bg-warning-light"
        },
        {
            title: "Rekap Nilai",
            icon: "fas fa-chart-bar",
            link: "/dosen/rekap-penilaian",
            color: "text-info",
            bgColor: "bg-info-light"
        },
        {
            title: "Kelola Akses Kelas",
            icon: "fas fa-shield-alt",
            link: "/dosen/kelas/akses",
            color: "text-purple",
            bgColor: "bg-purple-light"
        },
        {
            title: "Kelas Berbagi",
            icon: "fas fa-hands-helping",
            link: "#",
            color: "text-teal",
            bgColor: "bg-teal-light",
            onClick: () => toggleViewMode('shared')
        }
    ];

    // Fallback image jika gambar gagal load
    const handleImageError = (e) => {
        console.log('🖼️ Image failed to load, using fallback');
        e.target.src = '/images/default-avatar.png';
        e.target.onerror = null; // Prevent infinite loop
    };

    // Komponen View Toggle
    const ViewToggle = () => (
        <div className="card shadow-sm mb-4">
            <div className="card-body py-2">
                <div className="d-flex justify-content-between align-items-center">
                    <div>
                        <span className="badge bg-primary me-2">
                            <i className="fas fa-filter me-1"></i> Filter Tampilan
                        </span>
                        <small className="text-muted">Pilih data yang ingin ditampilkan</small>
                    </div>
                    <div className="btn-group btn-group-sm" role="group">
                        <button
                            type="button"
                            className={`btn ${stats.viewMode === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => toggleViewMode('all')}
                        >
                            <i className="fas fa-layer-group me-1"></i> Semua
                        </button>
                        <button
                            type="button"
                            className={`btn ${stats.viewMode === 'mine' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => toggleViewMode('mine')}
                        >
                            <i className="fas fa-user me-1"></i> Kelas Saya
                        </button>
                        {stats.jumlahKelasAkses > 0 && (
                            <button
                                type="button"
                                className={`btn ${stats.viewMode === 'shared' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => toggleViewMode('shared')}
                            >
                                <i className="fas fa-share-alt me-1"></i> Kelas Berbagi
                                <span className="badge bg-warning ms-1">{stats.jumlahKelasAkses}</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    // Komponen Daftar Kelas Berbagi Akses
    const KelasBerbagiAkses = () => {
        if (stats.kelasAkses.length === 0) return null;
        
        return (
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-white border-0 d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                        <i className="fas fa-share-alt text-success me-2"></i>
                        Kelas Berbagi Akses
                        <span className="badge bg-success ms-2">{stats.kelasAkses.length}</span>
                    </h5>
                    <small className="text-muted">
                        {stats.kelasAkses.length} kelas dari {new Set(stats.kelasAkses.map(a => a.dari_dosen)).size} dosen
                    </small>
                </div>
                <div className="card-body">
                    <div className="row g-3">
                        {stats.kelasAkses.map((akses, index) => (
                            <div key={index} className="col-12 col-md-6 col-lg-4">
                                <div className="card border border-success-subtle h-100 hover-shadow">
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <h6 className="mb-0 text-truncate" title={akses.kelas.nama_kelas}>
                                                {akses.kelas.nama_kelas}
                                            </h6>
                                            <span className="badge bg-success">
                                                <i className="fas fa-share-square"></i>
                                            </span>
                                        </div>
                                        
                                        <p className="small text-muted mb-1">
                                            <i className="fas fa-user-tie me-1"></i>
                                            Dari: <strong className="text-success">{akses.dari_dosen}</strong>
                                        </p>
                                        
                                        <p className="small text-muted mb-2">
                                            <i className="fas fa-book me-1"></i>
                                            {akses.kelas.kode_mata_kuliah || 'Tanpa Kode'} - {akses.kelas.nama_mata_kuliah || 'Tanpa Nama'}
                                        </p>
                                        
                                        <p className="small text-muted mb-2">
                                            <i className="fas fa-calendar-alt me-1"></i>
                                            Angkatan: {akses.kelas.angkatan || '-'}
                                        </p>
                                        
                                        {/* Badge Hak Akses */}
                                        <div className="d-flex flex-wrap gap-1 mb-3">
                                            {akses.hak_akses.materi && (
                                                <span className="badge bg-info" title="Akses ke materi">
                                                    <i className="fas fa-book me-1"></i> Materi
                                                </span>
                                            )}
                                            {akses.hak_akses.tugas && (
                                                <span className="badge bg-warning" title="Akses ke tugas">
                                                    <i className="fas fa-tasks me-1"></i> Tugas
                                                </span>
                                            )}
                                            {akses.hak_akses.presensi && (
                                                <span className="badge bg-success" title="Akses ke presensi">
                                                    <i className="fas fa-calendar-check me-1"></i> Presensi
                                                </span>
                                            )}
                                            {akses.hak_akses.nilai && (
                                                <span className="badge bg-danger" title="Akses ke nilai">
                                                    <i className="fas fa-chart-bar me-1"></i> Nilai
                                                </span>
                                            )}
                                            {akses.hak_akses.bisa_edit && (
                                                <span className="badge bg-purple" title="Bisa edit data">
                                                    <i className="fas fa-edit me-1"></i> Edit
                                                </span>
                                            )}
                                        </div>
                                        
                                        {/* Tombol Akses */}
                                        <div className="d-grid gap-2">
                                            <a 
                                                href={`/dosen/kelas/${akses.kelas.id_kelas}`}
                                                className="btn btn-outline-success btn-sm"
                                            >
                                                <i className="fas fa-eye me-1"></i> Lihat Kelas
                                            </a>
                                            
                                            {/* Tombol spesifik berdasarkan hak akses */}
                                            <div className="btn-group btn-group-sm" role="group">
                                                {akses.hak_akses.materi && (
                                                    <a 
                                                        href={`/dosen/materi?kelas=${akses.kelas.id_kelas}`}
                                                        className="btn btn-outline-info"
                                                        title="Lihat Materi"
                                                    >
                                                        <i className="fas fa-book"></i>
                                                    </a>
                                                )}
                                                {akses.hak_akses.tugas && (
                                                    <a 
                                                        href={`/dosen/tugas?kelas=${akses.kelas.id_kelas}`}
                                                        className="btn btn-outline-warning"
                                                        title="Lihat Tugas"
                                                    >
                                                        <i className="fas fa-tasks"></i>
                                                    </a>
                                                )}
                                                {akses.hak_akses.presensi && (
                                                    <a 
                                                        href={`/dosen/presensi?kelas=${akses.kelas.id_kelas}`}
                                                        className="btn btn-outline-success"
                                                        title="Lihat Presensi"
                                                    >
                                                        <i className="fas fa-calendar-check"></i>
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Footer dengan info waktu */}
                                    <div className="card-footer bg-transparent border-top-0 pt-0">
                                        <small className="text-muted">
                                            <i className="fas fa-clock me-1"></i>
                                            Akses diberikan: {new Date().toLocaleDateString('id-ID')}
                                        </small>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    // Komponen Ringkasan Hak Akses
    const HakAksesSummary = () => {
        if (stats.kelasAkses.length === 0) return null;
        
        // Hitung total hak akses
        const summary = {
            materi: stats.kelasAkses.filter(a => a.hak_akses.materi).length,
            tugas: stats.kelasAkses.filter(a => a.hak_akses.tugas).length,
            presensi: stats.kelasAkses.filter(a => a.hak_akses.presensi).length,
            nilai: stats.kelasAkses.filter(a => a.hak_akses.nilai).length,
            edit: stats.kelasAkses.filter(a => a.hak_akses.bisa_edit).length,
        };
        
        return (
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-white border-0">
                    <h5 className="mb-0">
                        <i className="fas fa-key text-purple me-2"></i>
                        Ringkasan Hak Akses Anda
                    </h5>
                </div>
                <div className="card-body">
                    <div className="row text-center">
                        <div className="col">
                            <div className="p-3 rounded bg-info-light">
                                <h3 className="mb-0">{summary.materi}</h3>
                                <small className="text-muted">Akses Materi</small>
                            </div>
                        </div>
                        <div className="col">
                            <div className="p-3 rounded bg-warning-light">
                                <h3 className="mb-0">{summary.tugas}</h3>
                                <small className="text-muted">Akses Tugas</small>
                            </div>
                        </div>
                        <div className="col">
                            <div className="p-3 rounded bg-success-light">
                                <h3 className="mb-0">{summary.presensi}</h3>
                                <small className="text-muted">Akses Presensi</small>
                            </div>
                        </div>
                        <div className="col">
                            <div className="p-3 rounded bg-danger-light">
                                <h3 className="mb-0">{summary.nilai}</h3>
                                <small className="text-muted">Akses Nilai</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="container-fluid py-4">
            {/* Header Dashboard dengan Mode */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center flex-wrap">
                        <div className="mb-2 mb-md-0">
                            <h2 className="h3 mb-1">Dashboard Dosen</h2>
                            <p className="text-muted mb-0">
                                Selamat datang, <strong>{stats.userData.nama || 'Dosen'}</strong> | 
                                <span className={`badge bg-${filteredData.color} ms-2`}>
                                    <i className={`${filteredData.icon} me-1`}></i>
                                    {filteredData.badge}
                                </span>
                            </p>
                        </div>
                        <div className="text-end">
                            <span className="badge bg-info me-2">
                                <i className="fas fa-chalkboard-teacher me-1"></i>
                                {stats.jumlahKelasSaya} Kelas Saya
                            </span>
                            {stats.jumlahKelasAkses > 0 && (
                                <span className="badge bg-success">
                                    <i className="fas fa-share-alt me-1"></i>
                                    {stats.jumlahKelasAkses} Kelas Berbagi
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* View Toggle */}
            <ViewToggle />

            {/* Tampilkan Ringkasan Hak Akses jika ada */}
            <HakAksesSummary />

            {/* Tampilkan Kelas Berbagi Akses jika ada */}
            <KelasBerbagiAkses />

            {/* Statistik Cards */}
            <div className="row g-4 mb-4">
                {statsCards.map((stat, index) => (
                    <div key={index} className="col-12 col-sm-6 col-xl-3">
                        <div className={`card border-0 shadow-sm h-100 border-start border-${filteredData.color}`} 
                             style={{ borderLeftWidth: '4px' }}>
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div>
                                        <div className="d-flex align-items-center mb-1">
                                            <h6 className="card-subtitle text-muted mb-0">{stat.title}</h6>
                                            {stat.badge}
                                        </div>
                                        <h3 className="card-title mb-0">{stat.value}</h3>
                                    </div>
                                    <div className={`p-3 rounded-circle ${stat.color} text-white`}>
                                        <i className={`${stat.icon} fa-lg`}></i>
                                    </div>
                                </div>
                                <p className="card-text small text-muted mb-3">{stat.description}</p>
                                <a href={stat.link} className="btn btn-sm btn-outline-primary w-100">
                                    <i className="fas fa-arrow-right me-1"></i> Kelola
                                </a>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="row g-4">
                {/* Kolom Kiri - Progress dan Aktivitas */}
                <div className="col-12 col-lg-8">
                    {/* Progress Statistik */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-white border-0 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">Statistik Aktivitas</h5>
                            <small className="text-muted">
                                Mode: <span className={`badge bg-${filteredData.color}`}>{filteredData.badge}</span>
                            </small>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6 mb-3 mb-md-0">
                                    <h6>Progress Keseluruhan</h6>
                                    <div className="progress mb-2" style={{ height: '10px' }}>
                                        <div 
                                            className={`progress-bar bg-${filteredData.color}`}
                                            style={{ 
                                                width: `${Math.min((filteredData.jumlahMateri + filteredData.jumlahKelas + stats.jumlahPresensi) * 5, 100)}%` 
                                            }}
                                        ></div>
                                    </div>
                                    <small className="text-muted">
                                        {Math.min((filteredData.jumlahMateri + filteredData.jumlahKelas + stats.jumlahPresensi) * 5, 100)}% aktivitas tercapai
                                    </small>
                                    
                                    {/* Breakdown Aktivitas */}
                                    <div className="mt-3">
                                        <small className="d-block mb-1">Detail Aktivitas:</small>
                                        <div className="d-flex flex-column gap-1">
                                            <div className="d-flex justify-content-between">
                                                <small>Kelas</small>
                                                <small className="fw-bold">{filteredData.jumlahKelas} kelas</small>
                                            </div>
                                            <div className="d-flex justify-content-between">
                                                <small>Materi</small>
                                                <small className="fw-bold">{filteredData.jumlahMateri} materi</small>
                                            </div>
                                            <div className="d-flex justify-content-between">
                                                <small>Tugas</small>
                                                <small className="fw-bold">{filteredData.jumlahTugas} tugas</small>
                                            </div>
                                            <div className="d-flex justify-content-between">
                                                <small>Presensi</small>
                                                <small className="fw-bold">{stats.jumlahPresensi} data</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="col-md-6">
                                    <h6>Distribusi Akses</h6>
                                    {stats.kelasAkses.length > 0 ? (
                                        <div className="d-flex flex-column gap-2">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <small>Kelas Milik Sendiri</small>
                                                <span className="badge bg-info">{stats.jumlahKelasSaya}</span>
                                            </div>
                                            <div className="d-flex justify-content-between align-items-center">
                                                <small>Kelas Berbagi Akses</small>
                                                <span className="badge bg-success">{stats.jumlahKelasAkses}</span>
                                            </div>
                                            <div className="d-flex justify-content-between align-items-center">
                                                <small>Total Kelas</small>
                                                <span className="badge bg-primary">{stats.jumlahKelas}</span>
                                            </div>
                                            
                                            <div className="mt-2 pt-2 border-top">
                                                <small className="text-muted">Sumber Kelas Berbagi:</small>
                                                {Array.from(new Set(stats.kelasAkses.map(a => a.dari_dosen))).map((dosen, idx) => (
                                                    <div key={idx} className="d-flex justify-content-between mt-1">
                                                        <small className="text-truncate" style={{ maxWidth: '70%' }}>
                                                            <i className="fas fa-user-tie me-1 text-success"></i>
                                                            {dosen}
                                                        </small>
                                                        <small className="text-muted">
                                                            {stats.kelasAkses.filter(a => a.dari_dosen === dosen).length}
                                                        </small>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-3">
                                            <i className="fas fa-share-alt fa-2x text-muted mb-2"></i>
                                            <p className="text-muted mb-0">Belum ada kelas berbagi akses</p>
                                            <small className="text-muted">Dosen lain dapat membagikan kelas mereka kepada Anda</small>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Menu Cepat */}
                    <div className="card shadow-sm">
                        <div className="card-header bg-white border-0">
                            <h5 className="mb-0">Aksi Cepat</h5>
                        </div>
                        <div className="card-body">
                            <div className="row g-3">
                                {quickMenus.map((menu, index) => (
                                    <div key={index} className="col-6 col-md-4 col-lg-3">
                                        {menu.onClick ? (
                                            <button 
                                                onClick={menu.onClick}
                                                className="btn btn-light w-100 h-100 p-3 border-0 shadow-sm text-start hover-lift"
                                            >
                                                <div className={`${menu.bgColor} rounded-circle p-3 mb-2 mx-auto`} 
                                                     style={{ width: '60px', height: '60px' }}>
                                                    <i className={`${menu.icon} fa-lg ${menu.color}`}></i>
                                                </div>
                                                <h6 className="mb-0 text-center">{menu.title}</h6>
                                            </button>
                                        ) : (
                                            <a 
                                                href={menu.link} 
                                                className="text-decoration-none"
                                            >
                                                <div className="card border-0 shadow-sm h-100 text-center p-3 hover-lift">
                                                    <div className={`${menu.bgColor} rounded-circle p-3 mb-2 mx-auto`} 
                                                         style={{ width: '60px', height: '60px' }}>
                                                        <i className={`${menu.icon} fa-lg ${menu.color}`}></i>
                                                    </div>
                                                    <h6 className="mb-0">{menu.title}</h6>
                                                </div>
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan - Profil dan Info */}
                <div className="col-12 col-lg-4">
                    {/* Profil Dosen */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-body text-center">
                            <div className="mb-3 position-relative">
                                <img 
                                    src={stats.userData.gambar || '/images/default-avatar.png'} 
                                    alt="Profile" 
                                    className="rounded-circle border border-3 border-primary"
                                    style={{ 
                                        width: '100px', 
                                        height: '100px', 
                                        objectFit: 'cover',
                                        backgroundColor: '#f8f9fa'
                                    }}
                                    onError={handleImageError}
                                />
                                {stats.jumlahKelasAkses > 0 && (
                                    <span className="position-absolute top-0 end-0 translate-middle badge bg-success rounded-pill">
                                        +{stats.jumlahKelasAkses}
                                        <span className="visually-hidden">kelas berbagi akses</span>
                                    </span>
                                )}
                            </div>
                            <h5 className="mb-1">{stats.userData.nama || 'Dosen'}</h5>
                            <p className="text-muted mb-1">
                                <i className="fas fa-id-card me-1"></i> NIP: {stats.userData.nip || '-'}
                            </p>
                            <p className="text-muted mb-3">
                                <i className="fas fa-book me-1"></i> {stats.userData.matkul || '-'}
                            </p>
                            
                            {/* Info Hak Akses */}
                            {stats.jumlahKelasAkses > 0 && (
                                <div className="alert alert-success alert-dismissible fade show py-2 mb-3" role="alert">
                                    <small>
                                        <i className="fas fa-shield-alt me-1"></i>
                                        Anda memiliki akses ke <strong>{stats.jumlahKelasAkses} kelas</strong> dari dosen lain
                                    </small>
                                    <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                                </div>
                            )}
                            
                            <div className="d-grid gap-2">
                                <a href="/dosen/profile" className="btn btn-outline-primary btn-sm">
                                    <i className="fas fa-user-edit me-1"></i> Edit Profil
                                </a>
                               <a href="/dosen/kelola-akses-kelas" className="btn btn-outline-success btn-sm">
                                    <i className="fas fa-shield-alt me-1"></i> Kelola Hak Akses
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Info Penting */}
                    <div className="card shadow-sm">
                        <div className="card-header bg-white border-0">
                            <h5 className="mb-0">
                                <i className="fas fa-bell me-2"></i> Pemberitahuan
                            </h5>
                        </div>
                        <div className="card-body">
                            <div className="list-group list-group-flush">
                                <div className="list-group-item border-0 px-0 py-2">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-info rounded-circle p-2 me-3">
                                            <i className="fas fa-tasks text-white"></i>
                                        </div>
                                        <div>
                                            <small className="fw-bold">Tugas yang perlu dinilai</small>
                                            <p className="mb-0 small text-muted">
                                                {stats.tugasBelumDinilai > 0 
                                                    ? `Ada ${stats.tugasBelumDinilai} tugas belum dinilai`
                                                    : "Semua tugas sudah dinilai"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                
                                {stats.kelasAkses.length > 0 && (
                                    <div className="list-group-item border-0 px-0 py-2">
                                        <div className="d-flex align-items-center">
                                            <div className="bg-success rounded-circle p-2 me-3">
                                                <i className="fas fa-share-alt text-white"></i>
                                            </div>
                                            <div>
                                                <small className="fw-bold">Kelas Berbagi Akses</small>
                                                <p className="mb-0 small text-muted">
                                                    Anda bisa akses {stats.kelasAkses.length} kelas dari dosen lain
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                <div className="list-group-item border-0 px-0 py-2">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-warning rounded-circle p-2 me-3">
                                            <i className="fas fa-calendar-alt text-white"></i>
                                        </div>
                                        <div>
                                            <small className="fw-bold">Presensi hari ini</small>
                                            <p className="mb-0 small text-muted">Lihat data presensi terkini</p>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="list-group-item border-0 px-0 py-2">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-primary rounded-circle p-2 me-3">
                                            <i className="fas fa-chart-line text-white"></i>
                                        </div>
                                        <div>
                                            <small className="fw-bold">Statistik bulan ini</small>
                                            <p className="mb-0 small text-muted">
                                                {stats.viewMode === 'shared' 
                                                    ? 'Menampilkan statistik kelas berbagi'
                                                    : 'Aktivitas meningkat 15%'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Info */}
            <div className="row mt-4">
                <div className="col-12">
                    <div className="card border-0 bg-light">
                        <div className="card-body py-3">
                            <div className="d-flex justify-content-between align-items-center">
                                <small className="text-muted">
                                    <i className="fas fa-info-circle me-1"></i>
                                    Dashboard menampilkan data berdasarkan hak akses Anda
                                </small>
                                <small className="text-muted">
                                    Total Akses: <span className="fw-bold">{stats.jumlahKelas} kelas</span>
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .hover-lift {
                    transition: transform 0.2s ease, box-shadow 0.2s ease;
                }
                .hover-lift:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
                }
                .bg-primary-light {
                    background-color: rgba(13, 110, 253, 0.1);
                }
                .bg-success-light {
                    background-color: rgba(25, 135, 84, 0.1);
                }
                .bg-warning-light {
                    background-color: rgba(255, 193, 7, 0.1);
                }
                .bg-info-light {
                    background-color: rgba(13, 202, 240, 0.1);
                }
                .bg-danger-light {
                    background-color: rgba(220, 53, 69, 0.1);
                }
                .bg-purple-light {
                    background-color: rgba(111, 66, 193, 0.1);
                }
                .bg-teal-light {
                    background-color: rgba(32, 201, 151, 0.1);
                }
                .text-purple {
                    color: #6f42c1;
                }
                .text-teal {
                    color: #20c997;
                }
                .border-success-subtle {
                    border-color: #d1e7dd !important;
                }
                .hover-shadow {
                    transition: box-shadow 0.2s ease;
                }
                .hover-shadow:hover {
                    box-shadow: 0 5px 15px rgba(25, 135, 84, 0.1) !important;
                }
                
                /* Badge glow effect */
                .badge.bg-success {
                    animation: pulse 2s infinite;
                }
                @keyframes pulse {
                    0% { box-shadow: 0 0 0 0 rgba(25, 135, 84, 0.4); }
                    70% { box-shadow: 0 0 0 6px rgba(25, 135, 84, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(25, 135, 84, 0); }
                }
            `}</style>
        </div>
    );
}