import React, { useState, useEffect } from "react";

export default function Materi() {
    const [materiData, setMateriData] = useState([]);
    const [kelasData, setKelasData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("terbaru");
    const [activeFileType, setActiveFileType] = useState("semua");
    const [activePertemuan, setActivePertemuan] = useState("semua");
    const [pertemuanList, setPertemuanList] = useState([]);

    useEffect(() => {
        const app = document.getElementById("app");
        
        if (app && app.dataset.materi) {
            try {
                const materi = JSON.parse(app.dataset.materi || "[]");
                setMateriData(materi);
                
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
                console.error("Error parsing data:", error);
            }
        }
        
        setIsLoading(false);
    }, []);

    // Filter materi berdasarkan search, file type, dan pertemuan
    const filteredMateri = materiData.filter(m => {
        // Filter search
        const matchesSearch = m.judul_materi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             m.deskripsi_materi?.toLowerCase().includes(searchQuery.toLowerCase());
        
        // Filter file type
        let matchesFileType = true;
        if (activeFileType !== "semua") {
            const ext = m.file_materi?.split('.').pop().toLowerCase();
            if (activeFileType === "pdf") matchesFileType = ext === "pdf";
            else if (activeFileType === "dokumen") matchesFileType = ["doc", "docx", "ppt", "pptx"].includes(ext);
            else if (activeFileType === "spreadsheet") matchesFileType = ["xls", "xlsx"].includes(ext);
        }
        
        // Filter pertemuan
        let matchesPertemuan = true;
        if (activePertemuan !== "semua") {
            matchesPertemuan = m.pertemuan === parseInt(activePertemuan);
        }
        
        return matchesSearch && matchesFileType && matchesPertemuan;
    });

    // Sort materi
    const sortedMateri = [...filteredMateri].sort((a, b) => {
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

    const getFileIcon = (fileName) => {
        if (!fileName) return "fa-file";
        const ext = fileName.split('.').pop().toLowerCase();
        switch (ext) {
            case 'pdf': return 'fa-file-pdf text-danger';
            case 'doc':
            case 'docx': return 'fa-file-word text-primary';
            case 'xls':
            case 'xlsx': return 'fa-file-excel text-success';
            case 'ppt':
            case 'pptx': return 'fa-file-powerpoint text-warning';
            case 'zip':
            case 'rar': return 'fa-file-archive text-secondary';
            case 'jpg':
            case 'jpeg':
            case 'png':
            case 'gif': return 'fa-file-image text-info';
            default: return 'fa-file text-muted';
        }
    };

    const getFileTypeCount = (type) => {
        switch (type) {
            case 'pdf': 
                return materiData.filter(m => m.file_materi?.endsWith('.pdf')).length;
            case 'dokumen': 
                return materiData.filter(m => {
                    const ext = m.file_materi?.split('.').pop().toLowerCase();
                    return ['doc', 'docx', 'ppt', 'pptx'].includes(ext);
                }).length;
            case 'spreadsheet': 
                return materiData.filter(m => {
                    const ext = m.file_materi?.split('.').pop().toLowerCase();
                    return ['xls', 'xlsx'].includes(ext);
                }).length;
            default: 
                return materiData.length;
        }
    };

    // Reset semua filter
    const resetFilters = () => {
        setSearchQuery("");
        setActiveFileType("semua");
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
                    <p className="mt-3 text-muted">Memuat materi...</p>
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
                                    <i className="fas fa-book-open"></i>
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
                                Akses semua materi perkuliahan, slide presentasi, dan dokumen pembelajaran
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
                                <h2 className="fw-bold mb-0 text-white">{materiData.length}</h2>
                                <p style={{ margin: '0.5rem 0 0', opacity: 0.85 }}>Total Materi</p>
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
                                    placeholder="Cari materi..."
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
                                disabled={searchQuery === "" && activeFileType === "semua" && activePertemuan === "semua"}
                            >
                                <i className="fas fa-redo me-2"></i>
                                Reset Filter
                            </button>
                        </div>

                        {/* COUNT */}
                        <div className="col-lg-3">
                            <div className="text-end text-purple fw-bold">
                                <i className="fas fa-filter me-2"></i>
                                {sortedMateri.length} dari {materiData.length} materi ditemukan
                            </div>
                        </div>
                    </div>
                </div>

                {/* FILE TYPE & PERTEMUAN FILTER */}
                <div className="row mb-5">
                    {/* FILE TYPE FILTER */}
                    <div className="col-lg-8">
                        <div className="mk-card mb-4 mb-lg-0">
                            <h6 className="fw-bold text-purple mb-3">
                                <i className="fas fa-file me-2"></i>
                                Filter Berdasarkan Tipe File
                            </h6>
                            <div className="d-flex flex-wrap gap-3">
                                <button
                                    className={`btn ${activeFileType === 'semua' ? 'btn-purple' : 'btn-outline-purple'} rounded-pill px-4`}
                                    onClick={() => setActiveFileType('semua')}
                                >
                                    <i className="fas fa-layer-group me-2"></i>
                                    Semua ({materiData.length})
                                </button>
                                <button
                                    className={`btn ${activeFileType === 'pdf' ? 'btn-purple' : 'btn-outline-purple'} rounded-pill px-4`}
                                    onClick={() => setActiveFileType('pdf')}
                                >
                                    <i className="fas fa-file-pdf me-2"></i>
                                    PDF ({getFileTypeCount('pdf')})
                                </button>
                                <button
                                    className={`btn ${activeFileType === 'dokumen' ? 'btn-purple' : 'btn-outline-purple'} rounded-pill px-4`}
                                    onClick={() => setActiveFileType('dokumen')}
                                >
                                    <i className="fas fa-file-word me-2"></i>
                                    Dokumen ({getFileTypeCount('dokumen')})
                                </button>
                                <button
                                    className={`btn ${activeFileType === 'spreadsheet' ? 'btn-purple' : 'btn-outline-purple'} rounded-pill px-4`}
                                    onClick={() => setActiveFileType('spreadsheet')}
                                >
                                    <i className="fas fa-file-excel me-2"></i>
                                    Spreadsheet ({getFileTypeCount('spreadsheet')})
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* PERTEMUAN FILTER */}
                    <div className="col-lg-4">
                        <div className="mk-card">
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
                                {pertemuanList.map((pertemuan) => (
                                    <button
                                        key={pertemuan}
                                        className={`btn ${activePertemuan === pertemuan.toString() ? 'btn-purple' : 'btn-outline-purple'} rounded-pill px-4`}
                                        onClick={() => setActivePertemuan(pertemuan.toString())}
                                    >
                                        Pertemuan {pertemuan}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* MATERI LIST */}
                <div className="row">
                    <div className="col-lg-8">
                        <div className="mk-card">
                            {sortedMateri.length === 0 ? (
                                <div className="text-center py-5">
                                    <div className="mb-4">
                                        <i className="fas fa-folder-open fa-4x text-muted opacity-50"></i>
                                    </div>
                                    <h4 className="fw-semibold text-muted mb-3">
                                        {searchQuery || activePertemuan !== "semua" || activeFileType !== "semua" 
                                            ? "Materi tidak ditemukan" 
                                            : "Belum ada materi"}
                                    </h4>
                                    <p className="text-muted mb-4">
                                        {searchQuery || activePertemuan !== "semua" || activeFileType !== "semua"
                                            ? "Tidak ada materi yang sesuai dengan filter yang Anda pilih"
                                            : "Dosen belum mengupload materi untuk mata kuliah ini"
                                        }
                                    </p>
                                    {(searchQuery || activePertemuan !== "semua" || activeFileType !== "semua") && (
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
                                                <i className="fas fa-list me-2"></i>
                                                Daftar Materi
                                            </h5>
                                            <small className="text-muted">
                                                Menampilkan {sortedMateri.length} materi
                                            </small>
                                        </div>
                                        <div className="d-flex gap-2">
                                            {activePertemuan !== "semua" && (
                                                <span className="badge bg-purple-light text-purple px-3 py-2">
                                                    <i className="fas fa-calendar-alt me-1"></i>
                                                    Pertemuan {activePertemuan}
                                                </span>
                                            )}
                                            {activeFileType !== "semua" && (
                                                <span className="badge bg-purple-light text-purple px-3 py-2">
                                                    <i className="fas fa-file me-1"></i>
                                                    {activeFileType === 'pdf' ? 'PDF' : 
                                                     activeFileType === 'dokumen' ? 'Dokumen' : 
                                                     activeFileType === 'spreadsheet' ? 'Spreadsheet' : 'File'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div>
                                        {sortedMateri.map((m, index) => (
                                            <div
                                                key={index}
                                                className="materi-item p-4 mb-3"
                                                style={{
                                                    borderRadius: '12px',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.3s ease',
                                                    borderLeft: '5px solid #6f42c1',
                                                    background: 'white',
                                                    border: '1px solid rgba(111, 66, 193, 0.1)'
                                                }}
                                                onClick={() => window.open(`/storage/${m.file_materi}`, '_blank')}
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
                                                        <div className="flex-shrink-0">
                                                            <div style={{
                                                                width: '50px',
                                                                height: '50px',
                                                                background: 'rgba(111, 66, 193, 0.08)',
                                                                borderRadius: '12px',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '1.5rem'
                                                            }}>
                                                                <i className={`fas ${getFileIcon(m.file_materi)}`}></i>
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="flex-grow-1">
                                                            <div className="d-flex align-items-center gap-3 mb-2">
                                                                {m.pertemuan && (
                                                                    <span className="badge bg-purple text-white px-3 py-1">
                                                                        <i className="fas fa-calendar-alt me-1"></i>
                                                                        Pertemuan {m.pertemuan}
                                                                    </span>
                                                                )}
                                                                <h6 className="fw-bold text-dark mb-0 flex-grow-1">
                                                                    {m.judul_materi}
                                                                </h6>
                                                                <span className="badge bg-light text-dark">
                                                                    {m.file_materi?.split('.').pop().toUpperCase() || "FILE"}
                                                                </span>
                                                            </div>
                                                            
                                                            {m.deskripsi_materi && (
                                                                <div className="mb-3">
                                                                    <p className="text-muted mb-2 small">
                                                                        <i className="fas fa-align-left me-1"></i>
                                                                        Deskripsi:
                                                                    </p>
                                                                    <p className="mb-0" style={{ lineHeight: '1.6' }}>
                                                                        {m.deskripsi_materi}
                                                                    </p>
                                                                </div>
                                                            )}
                                                            
                                                            <div className="d-flex flex-wrap gap-4 text-muted small">
                                                                <span>
                                                                    <i className="fas fa-calendar-alt me-1"></i>
                                                                    {formatTanggal(m.uploaded_at)}
                                                                    {m.uploaded_at && (
                                                                        <span className="ms-1 opacity-75">
                                                                            ({formatWaktu(m.uploaded_at)})
                                                                        </span>
                                                                    )}
                                                                </span>
                                                                
                                                                {m.dosen?.nama && (
                                                                    <span>
                                                                        <i className="fas fa-user-tie me-1"></i>
                                                                        {m.dosen.nama}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex-shrink-0 ms-4">
                                                        <div className="d-flex flex-column gap-2">
                                                            <button 
                                                                className="btn btn-purple btn-sm rounded-pill px-4"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    window.open(`/storage/${m.file_materi}`, '_blank');
                                                                }}
                                                            >
                                                                <i className="fas fa-eye me-1"></i>
                                                                Lihat
                                                            </button>
                                                            <button 
                                                                className="btn btn-outline-purple btn-sm rounded-pill px-4"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    const link = document.createElement('a');
                                                                    link.href = `/storage/${m.file_materi}`;
                                                                    link.download = m.file_materi;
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
                    
                    {/* SIDEBAR - RINGKASAN MATERI */}
                    <div className="col-lg-4">
                        <div style={{ position: 'sticky', top: '100px' }}>
                            {/* RINGKASAN STATISTIK */}
                            <div className="mk-card mb-4">
                                <h5 className="fw-bold text-purple mb-4">
                                    <i className="fas fa-chart-bar me-2"></i>
                                    Ringkasan Materi
                                </h5>
                                <div className="row g-3">
                                    <div className="col-6">
                                        <div className="text-center p-3 rounded-3 bg-purple-light">
                                            <div className="fw-bold text-purple fs-3">{materiData.length}</div>
                                            <small className="text-muted">Total Materi</small>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="text-center p-3 rounded-3 bg-purple-light">
                                            <div className="fw-bold text-danger fs-3">
                                                {materiData.filter(m => m.file_materi?.endsWith('.pdf')).length}
                                            </div>
                                            <small className="text-muted">PDF Files</small>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="text-center p-3 rounded-3 bg-purple-light">
                                            <div className="fw-bold text-primary fs-3">
                                                {[...new Set(materiData.map(m => m.dosen?.nama).filter(Boolean))].length}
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
                                            const count = materiData.filter(m => m.pertemuan === pertemuan).length;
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
                                                        <i className="fas fa-book me-2"></i>
                                                        Pertemuan {pertemuan}
                                                    </span>
                                                    <span className="badge bg-purple-light text-purple">
                                                        {count} materi
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* TIPS */}
                            <div className="mk-card">
                                <h5 className="fw-bold text-purple mb-3">
                                    <i className="fas fa-lightbulb me-2"></i>
                                    Tips Belajar
                                </h5>
                                <ul className="list-unstyled mb-0">
                                    <li className="mb-2 d-flex align-items-start gap-2">
                                        <i className="fas fa-check-circle text-success mt-1"></i>
                                        <span>Download materi berdasarkan pertemuan</span>
                                    </li>
                                    <li className="mb-2 d-flex align-items-start gap-2">
                                        <i className="fas fa-check-circle text-success mt-1"></i>
                                        <span>Baca deskripsi materi sebelum mendownload</span>
                                    </li>
                                    <li className="d-flex align-items-start gap-2">
                                        <i className="fas fa-check-circle text-success mt-1"></i>
                                        <span>Urutkan materi berdasarkan pertemuan untuk sistematis belajar</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <div className="text-center mt-5 pt-4 border-top">
                    <p className="text-muted mb-3">
                        <i className="fas fa-shield-alt me-2"></i>
                        Materi ini dilindungi hak cipta. Hanya untuk penggunaan pembelajaran.
                    </p>
                    <div className="d-flex justify-content-center gap-4 flex-wrap">
                        <small className="text-muted">
                            <i className="fas fa-history me-1"></i>
                            Terakhir diperbarui: {new Date().toLocaleDateString('id-ID')}
                        </small>
                        <small className="text-muted">
                            <i className="fas fa-hdd me-1"></i>
                            Total ukuran: {Math.floor(materiData.length * 2.5)} MB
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

            <style jsx>{`
                /* BACKGROUND PATTERN SAMA SEPERTI PRESENSI */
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
                }
                
                .btn-outline-purple {
                    border-color: #6f42c1 !important;
                    color: #6f42c1 !important;
                }
                
                .btn-outline-purple:hover {
                    background-color: #6f42c1 !important;
                    color: white !important;
                }
                
                @media (max-width: 992px) {
                    .mk-section {
                        padding-top: 100px;
                        padding-bottom: 60px;
                    }
                    
                    .mk-card {
                        padding: 24px;
                    }
                    
                    .materi-item {
                        flex-direction: column;
                        gap: 20px;
                    }
                    
                    .materi-item > div {
                        flex-direction: column;
                    }
                }
                
                @media (max-width: 768px) {
                    .mk-section {
                        padding-top: 90px;
                    }
                    
                    .filter-buttons {
                        flex-direction: column;
                        gap: 10px;
                    }
                    
                    .filter-buttons button {
                        width: 100%;
                        justify-content: center;
                    }
                }
            `}</style>
        </section>
    );
}