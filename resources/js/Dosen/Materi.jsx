import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";

export default function Materi() {
    const root = document.getElementById("app");

    // Parse data dengan aman
    const initialMateriData = JSON.parse(root?.dataset?.materi || "[]");
    const kelasList = JSON.parse(root?.dataset?.kelas || "[]");

    // 🔥 PERBAIKAN: Pastikan data sudah lengkap
    const [materiData, setMateriData] = useState([]);
    
    useEffect(() => {
        const processedData = initialMateriData.map(m => ({
            ...m,
            // Tambah properti tambahan jika diperlukan
            jenis_materi: m.file_materi ? 'Dokumen' : m.video_materi ? 'Video' : 'Teks',
            ukuran_file: m.file_materi ? '1.5 MB' : m.video_materi ? '15.2 MB' : '-',
            // Format pertemuan
            pertemuan_formatted: m.pertemuan ? `Pertemuan ${m.pertemuan.toString().padStart(2, '0')}` : '-'
        }));
        
        setMateriData(processedData);
    }, [initialMateriData]);

    const [filterKelas, setFilterKelas] = useState("");
    const [filterPertemuan, setFilterPertemuan] = useState("");
    const [search, setSearch] = useState("");
    const [openMateri, setOpenMateri] = useState(null);

    // Get unique pertemuan values for filter
    const pertemuanList = [...new Set(materiData
        .filter(m => m.pertemuan)
        .map(m => m.pertemuan)
        .sort((a, b) => a - b)
    )];

    const filteredMateri = materiData
        .filter(m => (filterKelas ? m.id_kelas == filterKelas : true))
        .filter(m => (filterPertemuan ? m.pertemuan == filterPertemuan : true))
        .filter(m =>
            search
                ? m.judul_materi.toLowerCase().includes(search.toLowerCase()) ||
                  (m.deskripsi_materi && m.deskripsi_materi.toLowerCase().includes(search.toLowerCase()))
                : true
        );

    // Sort by pertemuan, then by uploaded_at
    const sortedMateri = [...filteredMateri].sort((a, b) => {
        // Sort by pertemuan
        if (a.pertemuan && b.pertemuan) {
            return a.pertemuan - b.pertemuan;
        }
        if (a.pertemuan) return -1;
        if (b.pertemuan) return 1;
        
        // Then by upload date
        return new Date(b.uploaded_at) - new Date(a.uploaded_at);
    });

    // Statistik
    const totalMateri = sortedMateri.length;
    const materiDokumen = sortedMateri.filter(m => m.file_materi).length;
    const materiVideo = sortedMateri.filter(m => m.video_materi).length;
    const materiTeks = sortedMateri.filter(m => !m.file_materi && !m.video_materi).length;
    const totalPertemuan = [...new Set(sortedMateri.filter(m => m.pertemuan).map(m => m.pertemuan))].length;
    
    // Format tanggal
    const formatTanggal = (tanggal) => {
        if (!tanggal) return "-";
        const date = new Date(tanggal);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Badge jenis materi
    const getJenisBadge = (jenis) => {
        switch(jenis) {
            case 'Dokumen':
                return <span className="badge bg-danger"><i className="fas fa-file-pdf me-1"></i>Dokumen</span>;
            case 'Video':
                return <span className="badge bg-primary"><i className="fas fa-video me-1"></i>Video</span>;
            default:
                return <span className="badge bg-secondary"><i className="fas fa-font me-1"></i>Teks</span>;
        }
    };

    // Badge pertemuan
    const getPertemuanBadge = (pertemuan) => {
        if (!pertemuan) return null;
        
        const colors = [
            'bg-primary', 'bg-success', 'bg-info', 'bg-warning', 'bg-danger',
            'bg-secondary', 'bg-dark', 'bg-purple', 'bg-pink', 'bg-teal'
        ];
        const colorIndex = (pertemuan - 1) % colors.length;
        
        return (
            <span className={`badge ${colors[colorIndex]} fs-6`}>
                <i className="fas fa-calendar-alt me-1"></i>
                Pertemuan {pertemuan.toString().padStart(2, '0')}
            </span>
        );
    };

    /* ================= HAPUS ================= */
    const hapusMateri = (id) => {
        Swal.fire({
            title: "Yakin?",
            html: `
                <p>Materi akan dihapus permanen</p>
                <p class="text-danger small"><i class="fas fa-exclamation-triangle me-1"></i> 
                File yang terkait juga akan dihapus</p>
            `,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Ya, hapus",
            cancelButtonText: "Batal",
            reverseButtons: true
        }).then(async (res) => {
            if (res.isConfirmed) {
                try {
                    const response = await fetch(`/dosen/materi/${id}`, {
                        method: "DELETE",
                        headers: {
                            "X-CSRF-TOKEN": document
                                .querySelector('meta[name="csrf-token"]')
                                .getAttribute("content")
                        }
                    });

                    if (response.ok) {
                        Swal.fire({
                            title: "Berhasil!",
                            text: "Materi berhasil dihapus",
                            icon: "success",
                            timer: 1500,
                            showConfirmButton: false
                        }).then(() => {
                            location.reload();
                        });
                    } else {
                        throw new Error('Gagal menghapus materi');
                    }
                } catch (error) {
                    Swal.fire({
                        title: "Error",
                        text: "Gagal menghapus materi",
                        icon: "error"
                    });
                }
            }
        });
    };

    // Toggle detail materi dengan smooth scroll
    const toggleDetailMateri = (id) => {
        setOpenMateri(openMateri === id ? null : id);
        
        setTimeout(() => {
            const el = document.getElementById(`detail-materi-${id}`);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }, 100);
    };

    // Reset semua filter
    const resetFilter = () => {
        setFilterKelas("");
        setFilterPertemuan("");
        setSearch("");
    };

    return (
        <div className="content-area">

            {/* HEADER */}
            <div className="d-flex justify-content-between align-items-center mb-4 dashboard-hero">
                <h3 className="fw-bold">
                    <i className="fas fa-book me-2"></i> Data Materi Perkuliahan
                </h3>

                <a href="/dosen/materi/create" className="btn btn-purple">
                    <i className="fas fa-plus me-1"></i> Tambah Materi
                </a>
            </div>

            {/* STATS */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-center p-3 h-100">
                        <h3 className="fw-bold text-primary">{totalMateri}</h3>
                        <span className="text-muted small">Total Materi</span>
                        {totalMateri > 0 && (
                            <small className="text-primary">
                                {totalPertemuan} pertemuan tersedia
                            </small>
                        )}
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3 h-100">
                        <h3 className="fw-bold text-danger">{materiDokumen}</h3>
                        <span className="text-muted small">Materi Dokumen</span>
                        {materiDokumen > 0 && (
                            <small className="text-danger">
                                <i className="fas fa-file-pdf me-1"></i> PDF/DOC/PPT
                            </small>
                        )}
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3 h-100">
                        <h3 className="fw-bold text-primary">{materiVideo}</h3>
                        <span className="text-muted small">Materi Video</span>
                        {materiVideo > 0 && (
                            <small className="text-primary">
                                <i className="fas fa-video me-1"></i> MP4/WebM
                            </small>
                        )}
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3 h-100">
                        <h3 className="fw-bold text-success">{totalPertemuan}</h3>
                        <span className="text-muted small">Total Pertemuan</span>
                        {pertemuanList.length > 0 && (
                            <small className="text-success">
                                Pertemuan {Math.min(...pertemuanList)}-{Math.max(...pertemuanList)}
                            </small>
                        )}
                    </div>
                </div>
            </div>

            {/* FILTER */}
            <div className="card p-3 mb-3 shadow-sm">
                <div className="row g-3">
                    <div className="col-md-3">
                        <label className="form-label small fw-bold mb-1">Filter Kelas</label>
                        <select
                            className="form-select"
                            value={filterKelas}
                            onChange={(e) => setFilterKelas(e.target.value)}
                        >
                            <option value="">Semua Kelas</option>
                            {kelasList.map(k => (
                                <option key={k.id_kelas} value={k.id_kelas}>
                                    {k.nama_kelas} ({k.angkatan})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-3">
                        <label className="form-label small fw-bold mb-1">Filter Pertemuan</label>
                        <select
                            className="form-select"
                            value={filterPertemuan}
                            onChange={(e) => setFilterPertemuan(e.target.value)}
                        >
                            <option value="">Semua Pertemuan</option>
                            {pertemuanList.map(p => (
                                <option key={p} value={p}>
                                    Pertemuan {p.toString().padStart(2, '0')}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-4">
                        <label className="form-label small fw-bold mb-1">Cari Materi</label>
                        <div className="input-group">
                            <span className="input-group-text">
                                <i className="fas fa-search"></i>
                            </span>
                            <input
                                className="form-control"
                                placeholder="Cari judul atau deskripsi materi..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    
                    <div className="col-md-2 d-flex align-items-end">
                        <button 
                            className="btn btn-outline-secondary w-100"
                            onClick={resetFilter}
                        >
                            <i className="fas fa-redo me-1"></i>
                            Reset Filter
                        </button>
                    </div>
                </div>
                
                {/* Filter Status */}
                {(filterKelas || filterPertemuan || search) && (
                    <div className="mt-3">
                        <div className="d-flex align-items-center gap-2">
                            <small className="text-muted">Filter aktif:</small>
                            {filterKelas && (
                                <span className="badge bg-info">
                                    Kelas: {kelasList.find(k => k.id_kelas == filterKelas)?.nama_kelas}
                                    <button 
                                        className="btn-close btn-close-white ms-1"
                                        style={{fontSize: '8px'}}
                                        onClick={() => setFilterKelas("")}
                                    ></button>
                                </span>
                            )}
                            {filterPertemuan && (
                                <span className="badge bg-success">
                                    Pertemuan: {filterPertemuan}
                                    <button 
                                        className="btn-close btn-close-white ms-1"
                                        style={{fontSize: '8px'}}
                                        onClick={() => setFilterPertemuan("")}
                                    ></button>
                                </span>
                            )}
                            {search && (
                                <span className="badge bg-warning text-dark">
                                    Pencarian: {search}
                                    <button 
                                        className="btn-close ms-1"
                                        style={{fontSize: '8px'}}
                                        onClick={() => setSearch("")}
                                    ></button>
                                </span>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* TABLE DENGAN KOLOM PERTEMUAN */}
            <div className="card p-3 shadow-sm">
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                            <tr>
                                <th width="50">No</th>
                                <th>Judul Materi</th>
                                <th>Pertemuan</th>
                                <th>Kelas</th>
                                <th>Jenis</th>
                                <th>Upload</th>
                                <th width="180">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {sortedMateri.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center text-muted py-5">
                                        <i className="fas fa-book fa-3x mb-3 opacity-50"></i>
                                        <h5>Tidak ada data materi</h5>
                                        <p>Coba ubah filter atau buat materi baru</p>
                                        <button 
                                            className="btn btn-sm btn-primary mt-2"
                                            onClick={resetFilter}
                                        >
                                            <i className="fas fa-redo me-1"></i>
                                            Reset Filter
                                        </button>
                                    </td>
                                </tr>
                            ) : (
                                sortedMateri.map((m, i) => (
                                    <React.Fragment key={m.id_materi}>
                                        {/* ROW UTAMA */}
                                        <tr>
                                            <td>{i + 1}</td>
                                            <td>
                                                <div className="fw-bold">{m.judul_materi}</div>
                                                <small className="text-muted">
                                                    {m.deskripsi_materi 
                                                        ? (m.deskripsi_materi.length > 50 
                                                            ? m.deskripsi_materi.substring(0, 50) + '...'
                                                            : m.deskripsi_materi)
                                                        : 'Tidak ada deskripsi'}
                                                </small>
                                            </td>
                                            <td>
                                                {getPertemuanBadge(m.pertemuan) || (
                                                    <span className="text-muted small">-</span>
                                                )}
                                            </td>
                                            <td>
                                                <div>
                                                    <span className="badge bg-info">
                                                        {m.kelas?.nama_kelas || '-'}
                                                    </span>
                                                </div>
                                                <small className="text-muted d-block">
                                                    {m.kelas?.angkatan ? `Angkatan ${m.kelas.angkatan}` : '-'}
                                                </small>
                                            </td>
                                            <td>
                                                {getJenisBadge(m.jenis_materi)}
                                                <small className="text-muted d-block mt-1">
                                                    {m.kelas?.kode_mata_kuliah || '-'}
                                                </small>
                                            </td>
                                            <td>
                                                <div>{formatTanggal(m.uploaded_at)}</div>
                                            </td>
                                            <td>
                                                <div className="d-flex gap-1">
                                                    <button
                                                        className="btn btn-sm btn-outline-info"
                                                        onClick={() => toggleDetailMateri(m.id_materi)}
                                                        title="Lihat Detail Materi"
                                                    >
                                                        <i className={`fas fa-eye${openMateri === m.id_materi ? '-slash' : ''}`}></i>
                                                    </button>

                                                    <a
                                                        href={`/dosen/materi/${m.id_materi}/edit`}
                                                        className="btn btn-sm btn-outline-primary"
                                                        title="Edit Materi"
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </a>

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => hapusMateri(m.id_materi)}
                                                        title="Hapus Materi"
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                        {/* ROW DETAIL MATERI */}
                                        {openMateri === m.id_materi && (
                                            <tr id={`detail-materi-${m.id_materi}`}>
                                                <td colSpan="7" className="bg-light">
                                                    <div className="p-3">
                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                            <div>
                                                                <h6 className="fw-bold mb-0">
                                                                    <i className="fas fa-info-circle me-2"></i>
                                                                    Detail Materi - {m.judul_materi}
                                                                </h6>
                                                                <div className="d-flex align-items-center gap-3 mt-2">
                                                                    {getPertemuanBadge(m.pertemuan)}
                                                                    {getJenisBadge(m.jenis_materi)}
                                                                    {m.ukuran_file && m.ukuran_file !== '-' && (
                                                                        <span className="badge bg-dark">
                                                                            <i className="fas fa-hdd me-1"></i>
                                                                            {m.ukuran_file}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="d-flex gap-2">
                                                                <a
                                                                    href={`/dosen/materi/${m.id_materi}/edit`}
                                                                    className="btn btn-sm btn-primary"
                                                                >
                                                                    <i className="fas fa-edit me-1"></i>
                                                                    Edit
                                                                </a>
                                                                <button 
                                                                    className="btn btn-sm btn-outline-secondary"
                                                                    onClick={() => setOpenMateri(null)}
                                                                >
                                                                    <i className="fas fa-times me-1"></i>
                                                                    Tutup
                                                                </button>
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="row">
                                                            <div className="col-md-8">
                                                                {/* DESKRIPSI */}
                                                                <div className="card mb-3">
                                                                    <div className="card-header bg-light d-flex justify-content-between align-items-center">
                                                                        <strong>Deskripsi Materi</strong>
                                                                        {!m.deskripsi_materi && (
                                                                            <span className="badge bg-warning text-dark">
                                                                                <i className="fas fa-exclamation-triangle me-1"></i>
                                                                                Belum ada deskripsi
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div className="card-body">
                                                                        {m.deskripsi_materi || 
                                                                            <p className="text-muted fst-italic text-center py-3">
                                                                                <i className="fas fa-comment-slash me-2"></i>
                                                                                Tidak ada deskripsi materi
                                                                            </p>
                                                                        }
                                                                    </div>
                                                                </div>
                                                                
                                                                {/* KELAS INFO */}
                                                                <div className="card mb-3">
                                                                    <div className="card-header bg-light">
                                                                        <strong>Informasi Kelas</strong>
                                                                    </div>
                                                                    <div className="card-body">
                                                                        <div className="row">
                                                                            <div className="col-md-6 mb-2">
                                                                                <small className="text-muted">Nama Kelas</small>
                                                                                <p className="mb-0 fw-bold">
                                                                                    <i className="fas fa-chalkboard me-2 text-info"></i>
                                                                                    {m.kelas?.nama_kelas || '-'}
                                                                                </p>
                                                                            </div>
                                                                            <div className="col-md-6 mb-2">
                                                                                <small className="text-muted">Angkatan</small>
                                                                                <p className="mb-0 fw-bold">
                                                                                    <i className="fas fa-calendar-alt me-2 text-success"></i>
                                                                                    {m.kelas?.angkatan || '-'}
                                                                                </p>
                                                                            </div>
                                                                            <div className="col-md-6 mb-2">
                                                                                <small className="text-muted">Kode Mata Kuliah</small>
                                                                                <p className="mb-0 fw-bold">
                                                                                    <i className="fas fa-hashtag me-2 text-dark"></i>
                                                                                    {m.kelas?.kode_mata_kuliah || '-'}
                                                                                </p>
                                                                            </div>
                                                                            <div className="col-md-6 mb-2">
                                                                                <small className="text-muted">Nama Mata Kuliah</small>
                                                                                <p className="mb-0 fw-bold">
                                                                                    <i className="fas fa-book me-2 text-primary"></i>
                                                                                    {m.kelas?.nama_mata_kuliah || '-'}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            
                                                            <div className="col-md-4">
                                                                {/* FILE MATERI */}
                                                                <div className="card h-100">
                                                                    <div className="card-header bg-light">
                                                                        <strong>File Materi</strong>
                                                                        {m.file_materi || m.video_materi ? (
                                                                            <span className="badge bg-success float-end">
                                                                                <i className="fas fa-check me-1"></i>
                                                                                Tersedia
                                                                            </span>
                                                                        ) : (
                                                                            <span className="badge bg-secondary float-end">
                                                                                Tidak ada file
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div className="card-body d-flex flex-column align-items-center justify-content-center">
                                                                        {m.file_materi ? (
                                                                            <>
                                                                                <div className="text-center mb-3">
                                                                                    <i className="fas fa-file-pdf fa-4x text-danger"></i>
                                                                                </div>
                                                                                <a
                                                                                    href={`/storage/${m.file_materi}`}
                                                                                    target="_blank"
                                                                                    className="btn btn-danger w-100 mb-2"
                                                                                    rel="noopener noreferrer"
                                                                                >
                                                                                    <i className="fas fa-download me-1"></i>
                                                                                    Download File
                                                                                </a>
                                                                                <small className="text-muted text-center d-block">
                                                                                    Klik untuk membuka dokumen
                                                                                </small>
                                                                            </>
                                                                        ) : m.video_materi ? (
                                                                            <>
                                                                                <div className="text-center mb-3">
                                                                                    <i className="fas fa-video fa-4x text-primary"></i>
                                                                                </div>
                                                                                <div className="w-100 mb-3">
                                                                                    <video
                                                                                        controls
                                                                                        className="rounded shadow-sm w-100"
                                                                                        preload="metadata"
                                                                                    >
                                                                                        <source
                                                                                            src={`/storage/${m.video_materi}`}
                                                                                            type="video/mp4"
                                                                                        />
                                                                                        Browser tidak mendukung video
                                                                                    </video>
                                                                                </div>
                                                                                <a
                                                                                    href={`/storage/${m.video_materi}`}
                                                                                    target="_blank"
                                                                                    className="btn btn-primary w-100"
                                                                                    rel="noopener noreferrer"
                                                                                    download
                                                                                >
                                                                                    <i className="fas fa-download me-1"></i>
                                                                                    Download Video
                                                                                </a>
                                                                            </>
                                                                        ) : (
                                                                            <div className="text-center text-muted py-4">
                                                                                <i className="fas fa-file-alt fa-4x mb-3 opacity-50"></i>
                                                                                <p className="mb-2">Materi berbentuk teks</p>
                                                                                <small>Tidak ada file yang diunggah</small>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <div className="card-footer">
                                                                        <small className="text-muted">
                                                                            <i className="fas fa-calendar me-1"></i>
                                                                            Diunggah: {formatTanggal(m.uploaded_at)}
                                                                        </small>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* FOOTER INFO */}
            <div className="alert alert-info mt-4">
                <div className="d-flex">
                    <div className="me-3">
                        <i className="fas fa-info-circle fa-2x"></i>
                    </div>
                    <div>
                        <h5 className="alert-heading">Panduan Pengelolaan Materi</h5>
                        <div className="row">
                            <div className="col-md-6">
                                <ul className="mb-0">
                                    <li>
                                        <span className="badge bg-danger me-1"><i className="fas fa-file-pdf"></i></span>
                                        <strong>Materi Dokumen</strong> - Format PDF, DOC, PPT (maks 20MB)
                                    </li>
                                    <li>
                                        <span className="badge bg-primary me-1"><i className="fas fa-video"></i></span>
                                        <strong>Materi Video</strong> - Format MP4, WebM, MOV (maks 100MB)
                                    </li>
                                    <li>
                                        <span className="badge bg-success me-1"><i className="fas fa-calendar-alt"></i></span>
                                        <strong>Pertemuan</strong> - Atur nomor pertemuan untuk urutan materi
                                    </li>
                                </ul>
                            </div>
                            <div className="col-md-6">
                                <ul className="mb-0">
                                    <li>
                                        <span className="badge bg-secondary me-1"><i className="fas fa-font"></i></span>
                                        <strong>Materi Teks</strong> - Hanya berisi deskripsi tanpa file
                                    </li>
                                    <li>
                                        <span className="badge bg-warning me-1"><i className="fas fa-eye"></i></span>
                                        Klik tombol <i className="fas fa-eye"></i> untuk melihat detail materi
                                    </li>
                                    <li>
                                        <span className="badge bg-dark me-1"><i className="fas fa-filter"></i></span>
                                        Gunakan filter untuk menemukan materi dengan cepat
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* STYLE */}
            <style jsx>{`
                .bg-purple { background-color: #6f42c1; }
                .bg-pink { background-color: #e83e8c; }
                .bg-teal { background-color: #20c997; }
                
                .btn-purple {
                    background-color: #6f42c1;
                    border-color: #6f42c1;
                    color: white;
                }
                .btn-purple:hover {
                    background-color: #5a32a3;
                    border-color: #5a32a3;
                }
                
                .table-hover tbody tr:hover {
                    background-color: rgba(111, 66, 193, 0.05);
                }
                
                .card {
                    transition: transform 0.2s;
                }
                .card:hover {
                    transform: translateY(-2px);
                }
                
                .badge {
                    font-weight: 500;
                }
            `}</style>
        </div>
    );
}