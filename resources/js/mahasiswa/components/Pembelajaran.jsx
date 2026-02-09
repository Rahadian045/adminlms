import React, { useState, useEffect } from "react";

export default function Pembelajaran() {
    const [videos, setVideos] = useState([]);
    const [kelasData, setKelasData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("terbaru");
    const [activePertemuan, setActivePertemuan] = useState("semua");
    const [pertemuanList, setPertemuanList] = useState([]);
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        const app = document.getElementById("app");
        
        if (app && app.dataset.videos) {
            try {
                const videosData = JSON.parse(app.dataset.videos || "[]");
                setVideos(videosData);
                
                // Parse pertemuan list
                const pertemuanListData = JSON.parse(app.dataset.pertemuanlist || "[]");
                setPertemuanList(pertemuanListData);
                
                const kelas = window.kelasData || {
                    nama_mata_kuliah: app.dataset.namamatkul || "Mata Kuliah",
                    kode_mata_kuliah: app.dataset.kodematkul || null,
                    dosen: window.dosenData || null,
                    prodi: window.prodiData || null
                };
                setKelasData(kelas);
            } catch (error) {
                console.error("Error parsing videos data:", error);
            }
        }
        
        setIsLoading(false);
    }, []);

    // Filter video berdasarkan search dan pertemuan
    const filteredVideos = videos.filter(v => {
        const matchesSearch = v.judul_materi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             v.deskripsi_materi?.toLowerCase().includes(searchQuery.toLowerCase());
        
        let matchesPertemuan = true;
        if (activePertemuan !== "semua") {
            matchesPertemuan = v.pertemuan === parseInt(activePertemuan);
        }
        
        return matchesSearch && matchesPertemuan;
    });

    // Sort video
    const sortedVideos = [...filteredVideos].sort((a, b) => {
        if (sortBy === "terbaru") {
            return new Date(b.uploaded_at || 0) - new Date(a.uploaded_at || 0);
        } else if (sortBy === "terlama") {
            return new Date(a.uploaded_at || 0) - new Date(b.uploaded_at || 0);
        } else if (sortBy === "a-z") {
            return (a.judul_materi || "").localeCompare(b.judul_materi || "");
        } else if (sortBy === "z-a") {
            return (b.judul_materi || "").localeCompare(a.judul_materi || "");
        } else if (sortBy === "pertemuan-asc") {
            return (a.pertemuan || 99) - (b.pertemuan || 99);
        } else {
            return (b.pertemuan || 0) - (a.pertemuan || 0);
        }
    });

    const formatTanggal = (tanggal) => {
        if (!tanggal) return "-";
        return new Date(tanggal).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const formatWaktu = (tanggal) => {
        if (!tanggal) return "";
        return new Date(tanggal).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getVideoDuration = (video) => {
        // Simulasi durasi video berdasarkan judul atau deskripsi
        const durations = ["5:30", "12:45", "25:20", "8:15", "17:30", "35:45", "45:00", "15:25"];
        const hash = video.judul_materi?.length || 0;
        return durations[hash % durations.length];
    };

    const getVideoViews = () => {
        // Simulasi jumlah penonton
        return Math.floor(Math.random() * 1000) + 50;
    };

    const handlePlayVideo = (video) => {
        setSelectedVideo(video);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedVideo(null);
    };

    const resetFilters = () => {
        setSearchQuery("");
        setActivePertemuan("semua");
        setSortBy("terbaru");
    };

    if (isLoading) {
        return (
            <section className="mk-section pt-5">
                <div className="container text-center py-5">
                    <div className="spinner-border text-purple" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Memuat video pembelajaran...</p>
                </div>
            </section>
        );
    }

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
                                    <i className="fas fa-video"></i>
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
                                <i className="fas fa-play-circle me-2"></i>
                                Akses video perkuliahan, tutorial, dan materi pembelajaran visual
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
                                <h2 className="fw-bold mb-0 text-white">{videos.length}</h2>
                                <p style={{ margin: '0.5rem 0 0', opacity: 0.85 }}>Total Video</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FILTER CONTROLS */}
                <div className="mk-card mb-4">
                    <div className="row g-4">
                        {/* SEARCH */}
                        <div className="col-lg-4">
                            <div className="input-group">
                                <span className="input-group-text bg-light border-0">
                                    <i className="fas fa-search text-purple"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-0 bg-light"
                                    placeholder="Cari video pembelajaran..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                {searchQuery && (
                                    <button 
                                        className="btn btn-outline-secondary"
                                        onClick={() => setSearchQuery("")}
                                    >
                                        <i className="fas fa-times"></i>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* SORT BY */}
                        <div className="col-lg-3">
                            <div className="d-flex align-items-center">
                                <span className="text-muted me-3">
                                    <i className="fas fa-sort me-2"></i>
                                    Urutkan:
                                </span>
                                <select 
                                    className="form-select border-0 bg-light"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                >
                                    <option value="terbaru">Terbaru</option>
                                    <option value="terlama">Terlama</option>
                                    <option value="pertemuan-asc">Pertemuan (Awal)</option>
                                    <option value="pertemuan-desc">Pertemuan (Akhir)</option>
                                    <option value="a-z">A - Z</option>
                                    <option value="z-a">Z - A</option>
                                </select>
                            </div>
                        </div>

                        {/* RESET FILTER */}
                        <div className="col-lg-2">
                            <button 
                                className="btn btn-outline-purple w-100"
                                onClick={resetFilters}
                                disabled={searchQuery === "" && activePertemuan === "semua"}
                            >
                                <i className="fas fa-redo me-2"></i>
                                Reset Filter
                            </button>
                        </div>

                        {/* COUNT */}
                        <div className="col-lg-3">
                            <div className="text-end text-purple fw-bold">
                                <i className="fas fa-filter me-2"></i>
                                {sortedVideos.length} dari {videos.length} video ditemukan
                            </div>
                        </div>
                    </div>
                </div>

                {/* PERTEMUAN FILTER */}
                <div className="mk-card mb-5">
                    <h6 className="fw-bold text-purple mb-3">
                        <i className="fas fa-calendar-alt me-2"></i>
                        Filter Berdasarkan Pertemuan
                    </h6>
                    <div className="d-flex flex-wrap gap-3">
                        <button
                            className={`btn ${activePertemuan === 'semua' ? 'btn-purple' : 'btn-outline-purple'} rounded-pill px-4`}
                            onClick={() => setActivePertemuan('semua')}
                        >
                            Semua Pertemuan
                        </button>
                        {pertemuanList.map((pertemuan) => {
                            const count = videos.filter(v => v.pertemuan === pertemuan).length;
                            return (
                                <button
                                    key={pertemuan}
                                    className={`btn ${activePertemuan === pertemuan.toString() ? 'btn-purple' : 'btn-outline-purple'} rounded-pill px-4`}
                                    onClick={() => setActivePertemuan(pertemuan.toString())}
                                >
                                    Pertemuan {pertemuan} ({count})
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* VIDEO LIST */}
                <div className="row">
                    <div className="col-lg-8">
                        <div className="mk-card">
                            {sortedVideos.length === 0 ? (
                                <div className="text-center py-5">
                                    <div className="mb-4">
                                        <i className="fas fa-video-slash fa-4x text-muted opacity-50"></i>
                                    </div>
                                    <h4 className="fw-semibold text-muted mb-3">
                                        {searchQuery || activePertemuan !== "semua" 
                                            ? "Video tidak ditemukan" 
                                            : "Belum ada video"}
                                    </h4>
                                    <p className="text-muted mb-4">
                                        {searchQuery || activePertemuan !== "semua"
                                            ? "Tidak ada video yang sesuai dengan filter yang Anda pilih"
                                            : "Dosen belum mengupload video pembelajaran untuk mata kuliah ini"
                                        }
                                    </p>
                                    {(searchQuery || activePertemuan !== "semua") && (
                                        <button 
                                            className="btn btn-outline-purple px-4"
                                            onClick={resetFilters}
                                        >
                                            <i className="fas fa-redo me-2"></i>
                                            Reset Semua Filter
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                                        <div>
                                            <h5 className="fw-bold text-purple mb-0">
                                                <i className="fas fa-play-circle me-2"></i>
                                                Daftar Video Pembelajaran
                                            </h5>
                                            <small className="text-muted">
                                                Menampilkan {sortedVideos.length} video
                                            </small>
                                        </div>
                                        <div className="d-flex gap-2">
                                            {activePertemuan !== "semua" && (
                                                <span className="badge bg-purple-light text-purple px-3 py-2">
                                                    <i className="fas fa-calendar-alt me-1"></i>
                                                    Pertemuan {activePertemuan}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div>
                                        {sortedVideos.map((v, index) => (
                                            <div
                                                key={index}
                                                className="video-item p-4 mb-3"
                                                style={{
                                                    borderRadius: '12px',
                                                    transition: 'all 0.3s ease',
                                                    borderLeft: '5px solid #6f42c1',
                                                    background: 'white',
                                                    border: '1px solid rgba(111, 66, 193, 0.1)'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.borderColor = '#6f42c1';
                                                    e.currentTarget.style.boxShadow = '0 5px 20px rgba(111, 66, 193, 0.1)';
                                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.borderColor = 'rgba(111, 66, 193, 0.1)';
                                                    e.currentTarget.style.boxShadow = 'none';
                                                    e.currentTarget.style.transform = 'translateY(0)';
                                                }}
                                            >
                                                <div className="d-flex justify-content-between align-items-start">
                                                    <div className="d-flex align-items-start gap-4 flex-grow-1">
                                                        <div className="flex-shrink-0 position-relative">
                                                            <div 
                                                                style={{
                                                                    width: '80px',
                                                                    height: '80px',
                                                                    background: 'linear-gradient(135deg, #6f42c1, #8a2be2)',
                                                                    borderRadius: '12px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    fontSize: '2rem',
                                                                    color: 'white',
                                                                    cursor: 'pointer'
                                                                }}
                                                                onClick={() => handlePlayVideo(v)}
                                                                className="play-icon"
                                                            >
                                                                <i className="fas fa-play"></i>
                                                            </div>
                                                            <div style={{
                                                                position: 'absolute',
                                                                bottom: '-8px',
                                                                right: '-8px',
                                                                background: 'rgba(0, 0, 0, 0.8)',
                                                                color: 'white',
                                                                padding: '2px 6px',
                                                                borderRadius: '4px',
                                                                fontSize: '0.7rem',
                                                                fontWeight: '500'
                                                            }}>
                                                                {getVideoDuration(v)}
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="flex-grow-1">
                                                            <div className="d-flex align-items-center gap-3 mb-2">
                                                                {v.pertemuan && (
                                                                    <span className="badge bg-purple text-white px-3 py-1">
                                                                        <i className="fas fa-calendar-alt me-1"></i>
                                                                        Pertemuan {v.pertemuan}
                                                                    </span>
                                                                )}
                                                                <h6 className="fw-bold text-dark mb-0 flex-grow-1">
                                                                    {v.judul_materi}
                                                                </h6>
                                                                <span className="badge bg-light text-dark">
                                                                    <i className="fas fa-video me-1"></i>
                                                                    VIDEO
                                                                </span>
                                                            </div>
                                                            
                                                            {v.deskripsi_materi && (
                                                                <div className="mb-3">
                                                                    <p className="text-muted mb-2 small">
                                                                        <i className="fas fa-align-left me-1"></i>
                                                                        Deskripsi Video:
                                                                    </p>
                                                                    <p className="mb-0" style={{ lineHeight: '1.6' }}>
                                                                        {v.deskripsi_materi}
                                                                    </p>
                                                                </div>
                                                            )}
                                                            
                                                            <div className="d-flex flex-wrap gap-4 text-muted small">
                                                                <span>
                                                                    <i className="fas fa-calendar-alt me-1"></i>
                                                                    {formatTanggal(v.uploaded_at)}
                                                                    {v.uploaded_at && (
                                                                        <span className="ms-1 opacity-75">
                                                                            ({formatWaktu(v.uploaded_at)})
                                                                        </span>
                                                                    )}
                                                                </span>
                                                                
                                                                {v.dosen?.nama && (
                                                                    <span>
                                                                        <i className="fas fa-user-tie me-1"></i>
                                                                        {v.dosen.nama}
                                                                    </span>
                                                                )}
                                                                
                                                                <span>
                                                                    <i className="fas fa-eye me-1"></i>
                                                                    {getVideoViews()} penonton
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex-shrink-0 ms-4">
                                                        <div className="d-flex flex-column gap-2">
                                                            <button 
                                                                className="btn btn-purple btn-sm rounded-pill px-4"
                                                                onClick={() => handlePlayVideo(v)}
                                                            >
                                                                <i className="fas fa-play me-1"></i>
                                                                Tonton
                                                            </button>
                                                            <button 
                                                                className="btn btn-outline-purple btn-sm rounded-pill px-4"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    const link = document.createElement('a');
                                                                    link.href = `/storage/${v.video_materi}`;
                                                                    link.download = v.video_materi;
                                                                    link.click();
                                                                }}
                                                            >
                                                                <i className="fas fa-download me-1"></i>
                                                                Unduh
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    
                    {/* SIDEBAR */}
                    <div className="col-lg-4">
                        <div style={{ position: 'sticky', top: '100px' }}>
                            {/* RINGKASAN VIDEO */}
                            <div className="mk-card mb-4">
                                <h5 className="fw-bold text-purple mb-4">
                                    <i className="fas fa-chart-bar me-2"></i>
                                    Ringkasan Video
                                </h5>
                                <div className="row g-3">
                                    <div className="col-6">
                                        <div className="text-center p-3 rounded-3 bg-purple-light">
                                            <div className="fw-bold text-purple fs-3">{videos.length}</div>
                                            <small className="text-muted">Total Video</small>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="text-center p-3 rounded-3 bg-purple-light">
                                            <div className="fw-bold text-danger fs-3">
                                                {videos.filter(v => v.uploaded_at).length}
                                            </div>
                                            <small className="text-muted">Dengan Tanggal</small>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="text-center p-3 rounded-3 bg-purple-light">
                                            <div className="fw-bold text-primary fs-3">
                                                {[...new Set(videos.map(v => v.dosen?.nama).filter(Boolean))].length}
                                            </div>
                                            <small className="text-muted">Pengupload</small>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="text-center p-3 rounded-3 bg-purple-light">
                                            <div className="fw-bold text-success fs-3">
                                                {pertemuanList.length}
                                            </div>
                                            <small className="text-muted">Pertemuan</small>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* PERTEMUAN LIST */}
                            {pertemuanList.length > 0 && (
                                <div className="mk-card mb-4">
                                    <h5 className="fw-bold text-purple mb-3">
                                        <i className="fas fa-calendar-check me-2"></i>
                                        Daftar Pertemuan
                                    </h5>
                                    <div className="list-group list-group-flush">
                                        {pertemuanList.map((pertemuan) => {
                                            const count = videos.filter(v => v.pertemuan === pertemuan).length;
                                            return (
                                                <button
                                                    key={pertemuan}
                                                    className={`list-group-item border-0 px-0 py-2 d-flex justify-content-between align-items-center ${activePertemuan === pertemuan.toString() ? 'text-purple fw-bold' : ''}`}
                                                    onClick={() => setActivePertemuan(pertemuan.toString())}
                                                    style={{ 
                                                        cursor: 'pointer',
                                                        background: 'transparent'
                                                    }}
                                                >
                                                    <span>
                                                        <i className="fas fa-video me-2"></i>
                                                        Pertemuan {pertemuan}
                                                    </span>
                                                    <span className="badge bg-purple-light text-purple">
                                                        {count} video
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* RECENT UPLOADS */}
                            {sortedVideos.slice(0, 3).length > 0 && (
                                <div className="mk-card mb-4">
                                    <h5 className="fw-bold text-purple mb-3">
                                        <i className="fas fa-clock me-2"></i>
                                        Video Terbaru
                                    </h5>
                                    <div className="list-group list-group-flush">
                                        {sortedVideos.slice(0, 3).map((v, index) => (
                                            <div key={index} className="list-group-item border-0 px-0 py-3">
                                                <div className="d-flex align-items-center gap-2 mb-1">
                                                    <i className="fas fa-play-circle text-purple"></i>
                                                    <span className="fw-semibold text-truncate" style={{maxWidth: '150px'}}>
                                                        {v.judul_materi}
                                                    </span>
                                                </div>
                                                <small className="text-muted d-block">
                                                    {formatTanggal(v.uploaded_at)}
                                                </small>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* TIPS MENONTON */}
                            <div className="mk-card">
                                <h5 className="fw-bold text-purple mb-3">
                                    <i className="fas fa-lightbulb me-2"></i>
                                    Tips Menonton
                                </h5>
                                <ul className="list-unstyled mb-0">
                                    <li className="mb-2 d-flex align-items-start gap-2">
                                        <i className="fas fa-check-circle text-success mt-1"></i>
                                        <span>Siapkan catatan saat menonton</span>
                                    </li>
                                    <li className="mb-2 d-flex align-items-start gap-2">
                                        <i className="fas fa-check-circle text-success mt-1"></i>
                                        <span>Jeda video untuk memahami materi</span>
                                    </li>
                                    <li className="mb-2 d-flex align-items-start gap-2">
                                        <i className="fas fa-check-circle text-success mt-1"></i>
                                        <span>Urutkan berdasarkan pertemuan untuk belajar sistematis</span>
                                    </li>
                                    <li className="d-flex align-items-start gap-2">
                                        <i className="fas fa-check-circle text-success mt-1"></i>
                                        <span>Unduh untuk menonton offline</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <div className="text-center mt-5 pt-4 border-top">
                    <p className="text-muted mb-3">
                        <i className="fas fa-info-circle me-2"></i>
                        Video pembelajaran untuk mendukung proses belajar mandiri
                    </p>
                    <div className="d-flex justify-content-center gap-4 flex-wrap">
                        <small className="text-muted">
                            <i className="fas fa-history me-1"></i>
                            Terakhir diperbarui: {new Date().toLocaleDateString('id-ID')}
                        </small>
                        <small className="text-muted">
                            <i className="fas fa-video me-1"></i>
                            {videos.length} video tersedia
                        </small>
                        {pertemuanList.length > 0 && (
                            <small className="text-muted">
                                <i className="fas fa-calendar me-1"></i>
                                {pertemuanList.length} Pertemuan
                            </small>
                        )}
                    </div>
                </div>
            </div>

            {/* VIDEO MODAL */}
            {showModal && selectedVideo && (
                <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content border-0" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                            <div className="modal-header border-0" style={{ background: 'linear-gradient(135deg, #6f42c1 0%, #8a2be2 100%)', color: 'white' }}>
                                <h5 className="modal-title">
                                    <i className="fas fa-play-circle me-2"></i>
                                    {selectedVideo.judul_materi}
                                </h5>
                                <button type="button" className="btn-close btn-close-white" onClick={handleCloseModal}></button>
                            </div>
                            <div className="modal-body p-4">
                                {/* Video Player */}
                                <div className="ratio ratio-16x9 mb-4">
                                    <video 
                                        controls 
                                        style={{ borderRadius: '10px' }}
                                        className="w-100"
                                    >
                                        <source src={`/storage/${selectedVideo.video_materi}`} type="video/mp4" />
                                        Browser Anda tidak mendukung pemutar video.
                                    </video>
                                </div>
                                
                                {/* Video Details */}
                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <h6 className="fw-bold text-purple mb-2">
                                            <i className="fas fa-info-circle me-2"></i>
                                            Informasi Video
                                        </h6>
                                        <ul className="list-unstyled mb-0">
                                            {selectedVideo.pertemuan && (
                                                <li className="mb-1">
                                                    <i className="fas fa-calendar-alt me-2 text-purple"></i>
                                                    <strong>Pertemuan:</strong> {selectedVideo.pertemuan}
                                                </li>
                                            )}
                                            <li className="mb-1">
                                                <i className="fas fa-clock me-2 text-purple"></i>
                                                <strong>Durasi:</strong> {getVideoDuration(selectedVideo)}
                                            </li>
                                            <li className="mb-1">
                                                <i className="fas fa-calendar-day me-2 text-purple"></i>
                                                <strong>Tanggal Upload:</strong> {formatTanggal(selectedVideo.uploaded_at)}
                                            </li>
                                            {selectedVideo.dosen?.nama && (
                                                <li className="mb-1">
                                                    <i className="fas fa-user-tie me-2 text-purple"></i>
                                                    <strong>Pengupload:</strong> {selectedVideo.dosen.nama}
                                                </li>
                                            )}
                                        </ul>
                                    </div>
                                    <div className="col-md-6">
                                        <h6 className="fw-bold text-purple mb-2">
                                            <i className="fas fa-download me-2"></i>
                                            Unduh Video
                                        </h6>
                                        <p className="text-muted small mb-3">
                                            Klik tombol di bawah untuk mengunduh video ini ke perangkat Anda.
                                        </p>
                                        <button 
                                            className="btn btn-purple w-100"
                                            onClick={() => {
                                                const link = document.createElement('a');
                                                link.href = `/storage/${selectedVideo.video_materi}`;
                                                link.download = selectedVideo.video_materi;
                                                link.click();
                                            }}
                                        >
                                            <i className="fas fa-download me-2"></i>
                                            Unduh Video
                                        </button>
                                    </div>
                                </div>
                                
                                {/* Deskripsi */}
                                {selectedVideo.deskripsi_materi && (
                                    <div>
                                        <h6 className="fw-bold text-purple mb-2">
                                            <i className="fas fa-align-left me-2"></i>
                                            Deskripsi Video
                                        </h6>
                                        <div className="p-3 bg-purple-light rounded-3">
                                            <p className="mb-0" style={{ lineHeight: '1.6' }}>
                                                {selectedVideo.deskripsi_materi}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer border-0">
                                <button type="button" className="btn btn-outline-purple" onClick={handleCloseModal}>
                                    <i className="fas fa-times me-2"></i>
                                    Tutup
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                /* BACKGROUND PATTERN */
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
                
                .video-item {
                    position: relative;
                }
                
                .video-item:hover .play-icon {
                    transform: scale(1.1);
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
                
                .play-icon {
                    transition: transform 0.3s ease;
                    cursor: pointer;
                }
                
                .play-icon:hover {
                    opacity: 0.9;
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
                    
                    .video-item {
                        flex-direction: column;
                        gap: 20px;
                    }
                }
            `}</style>
        </section>
    );
}