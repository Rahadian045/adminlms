import React, { useState, useEffect, useRef } from "react";
import * as XLSX from 'xlsx';

export default function Mahasiswa() {
    const app = document.getElementById("app");
    const rawMahasiswa = JSON.parse(app.dataset.mahasiswa || "[]");
    const kelasList = JSON.parse(app.dataset.kelas || "[]");
    const user = JSON.parse(app.dataset.user || "{}");
    const kelasAktif = app.dataset.kelasAktif || "";

    // State
    const [filter, setFilter] = useState({
        kelas: kelasAktif || "",
        search: "",
    });
    const [filteredMahasiswa, setFilteredMahasiswa] = useState(rawMahasiswa);
    const [selectedMahasiswa, setSelectedMahasiswa] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [fotoPreview, setFotoPreview] = useState(null);
    const [exportMode, setExportMode] = useState("all"); // "all" atau "filtered"
    const tableRef = useRef(null);

    // Kelas aktif info
    const kelasInfo = kelasList.find((k) => k.id_kelas == filter.kelas);

    // Filter mahasiswa
    useEffect(() => {
        let filtered = [...rawMahasiswa];

        // Filter berdasarkan kelas
        if (filter.kelas && kelasInfo) {
            filtered = filtered.filter(m =>
                m.id_kelas_mahasiswa === kelasInfo?.id_kelas_mahasiswa
            );
        }

        // Filter berdasarkan pencarian
        if (filter.search) {
            const searchTerm = filter.search.toLowerCase();
            filtered = filtered.filter(m =>
                m.name?.toLowerCase().includes(searchTerm) ||
                m.nim?.toLowerCase().includes(searchTerm) ||
                m.email?.toLowerCase().includes(searchTerm) ||
                m.kelas_mahasiswa?.program_studi?.toLowerCase().includes(searchTerm) ||
                m.kelas_mahasiswa?.kelas?.toLowerCase().includes(searchTerm)
            );
        }

        // Urutkan berdasarkan nama
        filtered.sort((a, b) => a.name?.localeCompare(b.name));

        setFilteredMahasiswa(filtered);
    }, [filter, rawMahasiswa, kelasInfo]);

    // Reset filter
    const resetFilter = () => {
        setFilter({
            kelas: kelasAktif || "",
            search: "",
        });
    };

    // Avatar
    const avatarUser = (foto) =>
        foto ? `/storage/${foto}` : "/images/default-avatar.png";

    // Handle actions
    const handleEdit = (id) => {
        alert(`Edit mahasiswa ID: ${id}`);
    };

    const handleMessage = (mahasiswa) => {
        alert(`Kirim pesan ke ${mahasiswa.name} (${mahasiswa.email})`);
    };

    const handleBlacklist = (mahasiswa) => {
        if (confirm(`Tambah ${mahasiswa.name} ke blacklist?`)) {
            // Implement blacklist logic here
            console.log("Blacklist:", mahasiswa.id);
        }
    };

    // Show detail
    const showDetail = (mahasiswa) => {
        setSelectedMahasiswa(mahasiswa);
        setShowDetailModal(true);
    };

    // Export to Excel
    const exportToExcel = () => {
        const dataToExport = exportMode === "all" ? rawMahasiswa : filteredMahasiswa;

        const excelData = dataToExport.map((m, i) => ({
            No: i + 1,
            Nama: m.name || '-',
            NIM: m.nim || '-',
            Email: m.email || '-',
            Prodi: m.kelas_mahasiswa?.program_studi || '-',
            Angkatan: m.kelas_mahasiswa?.angkatan || '-',
            Kelas: m.kelas_mahasiswa?.kelas || '-',
            'Jenis Kelamin': m.jenis_kelamin === 'L' ? 'Laki-laki' : m.jenis_kelamin === 'P' ? 'Perempuan' : '-',
            'Status Akun': m.email_verified_at ? 'Aktif' : 'Nonaktif',
            'Tanggal Verifikasi': m.email_verified_at ? new Date(m.email_verified_at).toLocaleDateString('id-ID') : 'Belum diverifikasi',
            'Tanggal Daftar': m.created_at ? new Date(m.created_at).toLocaleDateString('id-ID') : '-'
        }));

        // Data rekap per kelas
        const rekapData = [];
        const kelasMap = {};

        dataToExport.forEach(m => {
            const key = `${m.kelas_mahasiswa?.program_studi || 'Tidak Diketahui'}_${m.kelas_mahasiswa?.angkatan || 'Tidak Diketahui'}_${m.kelas_mahasiswa?.kelas || 'Tidak Diketahui'}`;

            if (!kelasMap[key]) {
                kelasMap[key] = {
                    Prodi: m.kelas_mahasiswa?.program_studi || 'Tidak Diketahui',
                    Angkatan: m.kelas_mahasiswa?.angkatan || 'Tidak Diketahui',
                    Kelas: m.kelas_mahasiswa?.kelas || 'Tidak Diketahui',
                    Total: 0,
                    Laki: 0,
                    Perempuan: 0,
                    Aktif: 0,
                    'Belum Aktif': 0
                };
            }

            kelasMap[key].Total++;
            if (m.jenis_kelamin === 'L') kelasMap[key].Laki++;
            if (m.jenis_kelamin === 'P') kelasMap[key].Perempuan++;
            if (m.email_verified_at) kelasMap[key].Aktif++;
            else kelasMap[key]['Belum Aktif']++;
        });

        Object.values(kelasMap).forEach(item => {
            rekapData.push(item);
        });

        // Buat workbook
        const wb = XLSX.utils.book_new();

        // Sheet 1: Data Mahasiswa
        const ws1 = XLSX.utils.json_to_sheet(excelData);
        XLSX.utils.book_append_sheet(wb, ws1, "Data Mahasiswa");

        // Sheet 2: Rekap
        const ws2 = XLSX.utils.json_to_sheet(rekapData);
        XLSX.utils.book_append_sheet(wb, ws2, "Rekap Kelas");

        // Simpan file
        const fileName = `mahasiswa_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
    };

    // Statistik
    const totalMahasiswa = rawMahasiswa.length;
    const filteredCount = filteredMahasiswa.length;
    const aktifCount = filteredMahasiswa.filter(m => m.email_verified_at).length;
    const priaCount = filteredMahasiswa.filter(m => m.jenis_kelamin === 'L').length;
    const wanitaCount = filteredMahasiswa.filter(m => m.jenis_kelamin === 'P').length;

    // Get unique angkatan
    const angkatanList = [...new Set(rawMahasiswa
        .map(m => m.kelas_mahasiswa?.angkatan)
        .filter(Boolean)
    )].sort((a, b) => b - a);

    return (
        <section className="container mt-2">
            {/* HEADER */}
            <div className="dashboard-hero mb-3 text-white">
                <h4 className="mb-1">
                    <i className="fas fa-users me-2"></i>
                    Data Mahasiswa
                </h4>
                <small className="opacity-75">
                    Manajemen data mahasiswa per kelas
                </small>
            </div>

            {/* STATISTIK */}
            <div className="row g-3 mb-4">
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-primary">{filteredCount}</h3>
                        <span className="text-muted small">Total Mahasiswa</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-success">{aktifCount}</h3>
                        <span className="text-muted small">Akun Aktif</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-info">{priaCount}</h3>
                        <span className="text-muted small">Laki-laki</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-purple">{wanitaCount}</h3>
                        <span className="text-muted small">Perempuan</span>
                    </div>
                </div>
            </div>

            {/* FILTER FORM */}
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                        <i className="fas fa-filter me-2"></i>Filter Data
                    </h5>
                    <div className="d-flex gap-2">
                        <div className="form-check form-check-inline">
                            <input
                                className="form-check-input"
                                type="radio"
                                name="exportMode"
                                id="exportFiltered"
                                value="filtered"
                                checked={exportMode === "filtered"}
                                onChange={(e) => setExportMode(e.target.value)}
                            />
                            <label className="form-check-label small" htmlFor="exportFiltered">
                                Data Filter
                            </label>
                        </div>
                        <div className="form-check form-check-inline">
                            <input
                                className="form-check-input"
                                type="radio"
                                name="exportMode"
                                id="exportAll"
                                value="all"
                                checked={exportMode === "all"}
                                onChange={(e) => setExportMode(e.target.value)}
                            />
                            <label className="form-check-label small" htmlFor="exportAll">
                                Semua Data
                            </label>
                        </div>
                        <button
                            className="btn btn-sm btn-success"
                            onClick={exportToExcel}
                        >
                            <i className="fas fa-file-excel me-1"></i>
                            Export Excel
                        </button>
                    </div>
                </div>
                <div className="card-body">
                    <div className="row g-3 align-items-end">
                        <div className="col-md-5">
                            <label className="form-label small fw-bold mb-1">
                                Kelas
                            </label>
                            <select
                                className="form-select form-select-sm"
                                value={filter.kelas}
                                onChange={(e) => setFilter({ ...filter, kelas: e.target.value })}
                            >
                                <option value="">Semua Kelas</option>
                                {kelasList.map((kelas) => (
                                    <option key={kelas.id_kelas} value={kelas.id_kelas}>
                                        {kelas.prodi} - {kelas.angkatan} - {kelas.nama_kelas}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-5">
                            <label className="form-label small fw-bold mb-1">
                                Cari Mahasiswa
                            </label>
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Nama, NIM, Email, atau Prodi..."
                                value={filter.search}
                                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                            />
                        </div>
                        <div className="col-md-2">
                            <button
                                className="btn btn-sm btn-outline-secondary w-100"
                                onClick={resetFilter}
                            >
                                <i className="fas fa-undo me-1"></i>
                                Reset
                            </button>
                        </div>
                    </div>
                    {kelasInfo && (
                        <div className="row mt-3">
                            <div className="col">
                                <div className="d-flex gap-2">
                                    <span className="badge bg-primary">
                                        <i className="fas fa-graduation-cap me-1"></i>
                                        {kelasInfo.prodi}
                                    </span>
                                    <span className="badge bg-success">
                                        <i className="fas fa-calendar-alt me-1"></i>
                                        Angkatan {kelasInfo.angkatan}
                                    </span>
                                    <span className="badge bg-info">
                                        <i className="fas fa-chalkboard-teacher me-1"></i>
                                        {kelasInfo.nama_kelas}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div className="row mt-3">
                        <div className="col">
                            <small className="text-muted">
                                Menampilkan {filteredCount} dari {totalMahasiswa} mahasiswa
                            </small>
                        </div>
                    </div>
                </div>
            </div>

            {/* TABEL MAHASISWA */}
            <div className="card shadow-sm">
                <div className="table-responsive" ref={tableRef}>
                    <table className="table table-sm align-middle table-hover mb-0">
                        <thead className="table-light">
                            <tr>
                                <th width="50">No</th>
                                <th>Mahasiswa</th>
                                <th>Informasi Akademik</th>
                                <th>Kontak & Status</th>
                                <th width="150" className="text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredMahasiswa.length > 0 ? (
                                filteredMahasiswa.map((m, i) => (
                                    <tr key={m.id || i}>
                                        <td className="align-middle">{i + 1}</td>

                                        {/* INFO MAHASISWA */}
                                        <td className="align-middle">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="flex-shrink-0">
                                                    <div
                                                        className="rounded-circle border d-flex align-items-center justify-content-center"
                                                        style={{
                                                            width: '50px',
                                                            height: '50px',
                                                            backgroundColor: '#000',
                                                            color: '#fff'
                                                        }}
                                                    >
                                                        <i className="fas fa-user"></i>
                                                    </div>
                                                </div>
                                                <div className="flex-grow-1">
                                                    <div className="fw-bold mb-1">{m.name || '-'}</div>
                                                    <div className="small">
                                                        <div className="text-muted mb-1">
                                                            <i className="fas fa-id-card me-1"></i>
                                                            NIM: {m.nim || '-'}
                                                        </div>
                                                        <div>
                                                            <span className={`badge ${m.jenis_kelamin === 'L' ? 'bg-info' : 'bg-purple'}`}>
                                                                <i className={`fas ${m.jenis_kelamin === 'L' ? 'fa-mars' : 'fa-venus'} me-1`}></i>
                                                                {m.jenis_kelamin === 'L' ? 'Laki-laki' : m.jenis_kelamin === 'P' ? 'Perempuan' : '-'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* INFO AKADEMIK */}
                                        <td className="align-middle">
                                            <div className="small">
                                                <div className="mb-2">
                                                    <span className="badge bg-primary">
                                                        <i className="fas fa-graduation-cap me-1"></i>
                                                        {m.kelas_mahasiswa?.program_studi || '-'}
                                                    </span>
                                                </div>
                                                <div className="mb-1">
                                                    <span className="badge bg-secondary">
                                                        <i className="fas fa-calendar me-1"></i>
                                                        Angkatan {m.kelas_mahasiswa?.angkatan || '-'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="badge bg-success">
                                                        <i className="fas fa-chalkboard me-1"></i>
                                                        Kelas {m.kelas_mahasiswa?.kelas || '-'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        {/* KONTAK & STATUS */}
                                        <td className="align-middle">
                                            <div className="small">
                                                <div className="mb-2">
                                                    <i className="fas fa-envelope me-1 text-primary"></i>
                                                    <span>{m.email || '-'}</span>
                                                </div>
                                                <div className="mb-2">
                                                    <span className={`badge ${m.email_verified_at ? 'bg-success' : 'bg-danger'}`}>
                                                        <i className={`fas ${m.email_verified_at ? 'fa-check-circle' : 'fa-times-circle'} me-1`}></i>
                                                        {m.email_verified_at ? 'Aktif' : 'Belum Aktif'}
                                                    </span>
                                                </div>
                                                {m.email_verified_at && (
                                                    <div className="text-muted">
                                                        <small>
                                                            <i className="fas fa-calendar-check me-1"></i>
                                                            Verifikasi: {new Date(m.email_verified_at).toLocaleDateString('id-ID')}
                                                        </small>
                                                    </div>
                                                )}
                                                {m.created_at && (
                                                    <div className="text-muted mt-1">
                                                        <small>
                                                            <i className="fas fa-calendar-alt me-1"></i>
                                                            Daftar: {new Date(m.created_at).toLocaleDateString('id-ID')}
                                                        </small>
                                                    </div>
                                                )}
                                            </div>
                                        </td>

                                        {/* AKSI */}
                                        <td className="align-middle text-center">
                                            <div className="d-flex gap-1 justify-content-center">
                                                <button
                                                    className="btn btn-sm btn-outline-info"
                                                    onClick={() => showDetail(m)}
                                                    title="Detail"
                                                >
                                                    <i className="fas fa-eye"></i>
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-success"
                                                    onClick={() => handleMessage(m)}
                                                    title="Kirim Pesan"
                                                >
                                                    <i className="fas fa-paper-plane"></i>
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => handleEdit(m.id)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-warning"
                                                    onClick={() => handleBlacklist(m)}
                                                    title="Blacklist"
                                                >
                                                    <i className="fas fa-ban"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted py-5">
                                        <i className="fas fa-users-slash fa-2x mb-3 d-block"></i>
                                        <div>Tidak ada data mahasiswa yang sesuai dengan filter</div>
                                        <button
                                            className="btn btn-sm btn-outline-primary mt-2"
                                            onClick={resetFilter}
                                        >
                                            <i className="fas fa-undo me-1"></i>
                                            Reset Filter
                                        </button>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* PAGINATION INFO */}
            {filteredMahasiswa.length > 0 && (
                <div className="mt-3 d-flex justify-content-between align-items-center">
                    <div>
                        <small className="text-muted">
                            Menampilkan {filteredCount} dari {totalMahasiswa} mahasiswa
                        </small>
                    </div>
                    <div className="d-flex gap-2">
                        <select
                            className="form-select form-select-sm w-auto"
                            value={exportMode}
                            onChange={(e) => setExportMode(e.target.value)}
                        >
                            <option value="filtered">Export data filter</option>
                            <option value="all">Export semua data</option>
                        </select>
                        <button
                            className="btn btn-sm btn-success"
                            onClick={exportToExcel}
                        >
                            <i className="fas fa-file-excel me-1"></i>
                            Export ke Excel
                        </button>
                    </div>
                </div>
            )}

            {/* MODAL DETAIL MAHASISWA */}
            {showDetailModal && selectedMahasiswa && (
                <div
                    className="modal-backdrop show d-flex align-items-center justify-content-center"
                    style={{
                        zIndex: 1050,
                        backgroundColor: 'rgba(0, 0, 0, 0.85)'
                    }}
                    onClick={() => setShowDetailModal(false)}
                >
                    <div className="modal-content bg-white rounded-3 overflow-hidden shadow-lg" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header bg-primary text-white">
                            <h5 className="modal-title">
                                <i className="fas fa-user-graduate me-2"></i>
                                Detail Mahasiswa
                            </h5>
                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                onClick={() => setShowDetailModal(false)}
                            ></button>
                        </div>
                        <div className="modal-body">
                            <div className="row">
                                <div className="col-md-4 text-center">
                                    <div
                                        className="rounded-circle border mx-auto d-flex align-items-center justify-content-center"
                                        style={{
                                            width: '120px',
                                            height: '120px',
                                            backgroundColor: '#000',
                                            color: '#fff',
                                            fontSize: '48px'
                                        }}
                                    >
                                        <i className="fas fa-user"></i>
                                    </div>
                                    <div className="mt-2">
                                        <span className={`badge ${selectedMahasiswa.email_verified_at ? 'bg-success' : 'bg-danger'}`}>
                                            {selectedMahasiswa.email_verified_at ? 'AKTIF' : 'BELUM AKTIF'}
                                        </span>
                                    </div>
                                </div>
                                <div className="col-md-8">
                                    <h4 className="mb-3">{selectedMahasiswa.name}</h4>

                                    <div className="row mb-3">
                                        <div className="col-6">
                                            <div className="small text-muted">NIM</div>
                                            <div className="fw-bold">{selectedMahasiswa.nim || '-'}</div>
                                        </div>
                                        <div className="col-6">
                                            <div className="small text-muted">Jenis Kelamin</div>
                                            <div className="fw-bold">
                                                {selectedMahasiswa.jenis_kelamin === 'L' ? 'Laki-laki' :
                                                    selectedMahasiswa.jenis_kelamin === 'P' ? 'Perempuan' : '-'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <div className="small text-muted">Email</div>
                                        <div className="fw-bold">{selectedMahasiswa.email || '-'}</div>
                                    </div>

                                    <div className="card bg-light mb-3">
                                        <div className="card-body">
                                            <h6 className="card-title">
                                                <i className="fas fa-graduation-cap me-2"></i>
                                                Informasi Akademik
                                            </h6>
                                            <div className="d-flex flex-wrap gap-2">
                                                <span className="badge bg-primary">
                                                    {selectedMahasiswa.kelas_mahasiswa?.program_studi || '-'}
                                                </span>
                                                <span className="badge bg-secondary">
                                                    Angkatan {selectedMahasiswa.kelas_mahasiswa?.angkatan || '-'}
                                                </span>
                                                <span className="badge bg-success">
                                                    Kelas {selectedMahasiswa.kelas_mahasiswa?.kelas || '-'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="row mb-3">
                                        <div className="col-6">
                                            <div className="small text-muted">Status Akun</div>
                                            <div className="fw-bold">
                                                {selectedMahasiswa.email_verified_at ? 'Aktif' : 'Belum Aktif'}
                                            </div>
                                        </div>
                                        <div className="col-6">
                                            <div className="small text-muted">Tanggal Daftar</div>
                                            <div className="fw-bold">
                                                {selectedMahasiswa.created_at ? new Date(selectedMahasiswa.created_at).toLocaleDateString('id-ID') : '-'}
                                            </div>
                                        </div>
                                    </div>

                                    {selectedMahasiswa.email_verified_at && (
                                        <div className="small text-muted">
                                            <i className="fas fa-calendar-check me-1"></i>
                                            Terverifikasi pada: {new Date(selectedMahasiswa.email_verified_at).toLocaleDateString('id-ID', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setShowDetailModal(false)}
                            >
                                Tutup
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => {
                                    handleEdit(selectedMahasiswa.id);
                                    setShowDetailModal(false);
                                }}
                            >
                                <i className="fas fa-edit me-1"></i>
                                Edit Data
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL FOTO PREVIEW */}
            {fotoPreview && (
                <div
                    className="modal-backdrop show d-flex align-items-center justify-content-center"
                    style={{
                        zIndex: 1060,
                        backgroundColor: 'rgba(0, 0, 0, 0.85)'
                    }}
                    onClick={(e) => {
                        if (e.target.className.includes('modal-backdrop')) {
                            setFotoPreview(null);
                        }
                    }}
                >
                    <div className="position-relative">
                        <div className="modal-content bg-white rounded-3 overflow-hidden shadow-lg">
                            <img
                                src={fotoPreview}
                                className="img-fluid"
                                style={{
                                    maxHeight: "85vh",
                                    maxWidth: "90vw",
                                    objectFit: 'contain',
                                    display: 'block'
                                }}
                                alt="Preview foto profil"
                            />
                        </div>
                        <button
                            className="btn btn-danger btn-sm position-absolute top-0 end-0 m-3 rounded-circle"
                            onClick={() => setFotoPreview(null)}
                            style={{
                                zIndex: 1061,
                                width: '40px',
                                height: '40px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <i className="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            )}

            <style jsx>{`
                .modal-backdrop {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    transition: opacity 0.3s ease;
                }
               
                .modal-content {
                    transition: transform 0.3s ease;
                    animation: zoomIn 0.3s ease;
                }

                @keyframes zoomIn {
                    from {
                        opacity: 0;
                        transform: scale(0.9);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }
                
                .bg-purple {
                    background-color: #6f42c1 !important;
                }
                
                .table img {
                    background-color: #f8f9fa;
                    transition: transform 0.2s;
                }
                
                .table img:hover {
                    transform: scale(1.05);
                }
                
                .table-hover tbody tr:hover {
                    background-color: rgba(0, 123, 255, 0.05);
                }
                
                .btn-outline-purple {
                    color: #6f42c1;
                    border-color: #6f42c1;
                }
                
                .btn-outline-purple:hover {
                    background-color: #6f42c1;
                    color: white;
                }
            `}</style>
        </section>
    );
}