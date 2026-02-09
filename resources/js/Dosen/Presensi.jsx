import React, { useState, useEffect, useRef } from "react";
import * as XLSX from 'xlsx';

export default function Presensi() {
    const app = document.getElementById("app");
    const rawPresensi = JSON.parse(app.dataset.presensi || "[]");
    const prodiList = JSON.parse(app.dataset.prodilist || "[]");
    const angkatanList = JSON.parse(app.dataset.angkatanlist || "[]");
    
    // Ambil daftar kelas unik dari data presensi
    const kelasList = [...new Set(rawPresensi.map(p => p.user?.kelas_mahasiswa?.kelas).filter(Boolean))];

    const [fotoPreview, setFotoPreview] = useState(null);
    const [search, setSearch] = useState({
        nama: "",
        nim: "",
        kodeMatkul: "",
        prodi: "",
        angkatan: "",
        kelas: "",
        tanggal: "",
    });
    const [filteredPresensi, setFilteredPresensi] = useState(rawPresensi);
    const [showRekap, setShowRekap] = useState(false);
    const tableRef = useRef(null);

    // Fungsi filter
    const applyFilters = () => {
        let filtered = [...rawPresensi];

        if (search.nama) {
            filtered = filtered.filter(p => 
                p.user?.name?.toLowerCase().includes(search.nama.toLowerCase())
            );
        }

        if (search.nim) {
            filtered = filtered.filter(p => 
                p.user?.nim?.toString().includes(search.nim)
            );
        }

        if (search.kodeMatkul) {
            filtered = filtered.filter(p => 
                p.kode_matkul?.toLowerCase().includes(search.kodeMatkul.toLowerCase())
            );
        }

        if (search.prodi) {
            filtered = filtered.filter(p => 
                p.user?.kelas_mahasiswa?.program_studi === search.prodi
            );
        }

        if (search.angkatan) {
            filtered = filtered.filter(p => 
                p.user?.kelas_mahasiswa?.angkatan?.toString() === search.angkatan
            );
        }

        if (search.kelas) {
            filtered = filtered.filter(p => 
                p.user?.kelas_mahasiswa?.kelas === search.kelas
            );
        }

        if (search.tanggal) {
            filtered = filtered.filter(p => 
                p.tanggal === search.tanggal
            );
        }

        setFilteredPresensi(filtered);
    };

    // Reset filters
    const resetFilters = () => {
        setSearch({
            nama: "",
            nim: "",
            kodeMatkul: "",
            prodi: "",
            angkatan: "",
            kelas: "",
            tanggal: "",
        });
        setFilteredPresensi(rawPresensi);
    };

    // Apply filter saat search berubah
    useEffect(() => {
        applyFilters();
    }, [search]);

    const avatarUser = (foto) =>
        foto ? `/storage/${foto}` : "/images/default-avatar.png";

    const avatarPresensi = (foto) =>
        foto ? `/storage/${foto}` : "/images/no-face.png";

    const getKeterangan = (p) => {
        if (p.status === "Hadir") return "Presensi valid";
        if (p.face_status?.toLowerCase().includes("kurang"))
            return "Wajah kurang jelas";
        return "Menunggu verifikasi";
    };

    // Fungsi export ke Excel
    const exportToExcel = () => {
        // Data untuk tabel presensi
        const presensiData = filteredPresensi.map((p, i) => ({
            No: i + 1,
            Nama: p.user?.name || '-',
            NIM: p.user?.nim || '-',
            Prodi: p.user?.kelas_mahasiswa?.program_studi || '-',
            Angkatan: p.user?.kelas_mahasiswa?.angkatan || '-',
            Kelas: p.user?.kelas_mahasiswa?.kelas || '-',
            'Kode Matkul': p.kode_matkul || '-',
            Tanggal: p.tanggal || '-',
            Jam: p.jam || '-',
            Lokasi: `${p.desa || ''}${p.desa && p.kecamatan ? ', ' : ''}${p.kecamatan || ''}${(p.desa || p.kecamatan) && p.kabupaten ? ', ' : ''}${p.kabupaten || ''}`,
            Jarak: p.jarak_km ? `${p.jarak_km} km` : '-',
            Status: p.status || 'Menunggu',
            Keterangan: getKeterangan(p),
            'Status Wajah': p.face_status || '-'
        }));

        // Data rekap
        const rekapData = generateRekapData();

        // Buat workbook dengan 2 sheet
        const wb = XLSX.utils.book_new();
        
        // Sheet 1: Data Presensi
        const ws1 = XLSX.utils.json_to_sheet(presensiData);
        XLSX.utils.book_append_sheet(wb, ws1, "Data Presensi");
        
        // Sheet 2: Rekap Absen
        const ws2 = XLSX.utils.json_to_sheet(rekapData);
        XLSX.utils.book_append_sheet(wb, ws2, "Rekap Absen");

        // Simpan file
        const fileName = `presensi_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
    };

    // Generate data rekap
    const generateRekapData = () => {
        const rekap = {};
        
        filteredPresensi.forEach(p => {
            const key = `${p.user?.kelas_mahasiswa?.program_studi || 'Tidak Diketahui'}_${p.user?.kelas_mahasiswa?.angkatan || 'Tidak Diketahui'}_${p.user?.kelas_mahasiswa?.kelas || 'Tidak Diketahui'}`;
            
            if (!rekap[key]) {
                rekap[key] = {
                    Prodi: p.user?.kelas_mahasiswa?.program_studi || 'Tidak Diketahui',
                    Angkatan: p.user?.kelas_mahasiswa?.angkatan || 'Tidak Diketahui',
                    Kelas: p.user?.kelas_mahasiswa?.kelas || 'Tidak Diketahui',
                    Total: 0,
                    Hadir: 0,
                    'Belum Valid': 0,
                    'Persentase Hadir': '0%'
                };
            }
            
            rekap[key].Total++;
            if (p.status === 'Hadir') {
                rekap[key].Hadir++;
            } else {
                rekap[key]['Belum Valid']++;
            }
        });

        // Hitung persentase
        Object.keys(rekap).forEach(key => {
            rekap[key]['Persentase Hadir'] = `${((rekap[key].Hadir / rekap[key].Total) * 100).toFixed(1)}%`;
        });

        return Object.values(rekap);
    };

    // Hitung statistik
    const totalPresensi = filteredPresensi.length;
    const hadirCount = filteredPresensi.filter(p => p.status === "Hadir").length;
    const belumValidCount = filteredPresensi.filter(p => p.status !== "Hadir").length;
    
    // Hitung rekap berdasarkan filter
    const rekapData = generateRekapData();

    return (
        <section className="container mt-2">
            {/* HEADER */}
            <div className="dashboard-hero mb-3 text-white">
                <h4 className="mb-1">
                    <i className="fas fa-clipboard-check me-2"></i>
                    Data Presensi Mahasiswa
                </h4>
                <small className="opacity-75">
                    Rekap kehadiran mahasiswa perkuliahan
                </small>
            </div>

            {/* STATISTIK */}
            <div className="row g-3 mb-4">
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-primary">{totalPresensi}</h3>
                        <span className="text-muted small">Total Presensi</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-success">{hadirCount}</h3>
                        <span className="text-muted small">Hadir Valid</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-warning">{belumValidCount}</h3>
                        <span className="text-muted small">Belum Valid</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3 bg-light">
                        <h3 className="fw-bold text-dark">{rekapData.length}</h3>
                        <span className="text-muted small">Kelas Tersedia</span>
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
                        <button
                            className="btn btn-sm btn-info text-white"
                            onClick={() => setShowRekap(!showRekap)}
                        >
                            <i className="fas fa-chart-bar me-1"></i>
                            {showRekap ? 'Sembunyikan Rekap' : 'Tampilkan Rekap'}
                        </button>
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
                    <div className="row g-3">
                        <div className="col-md-2">
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Cari nama..."
                                value={search.nama}
                                onChange={(e) => setSearch({...search, nama: e.target.value})}
                            />
                        </div>
                        <div className="col-md-2">
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="NIM..."
                                value={search.nim}
                                onChange={(e) => setSearch({...search, nim: e.target.value})}
                            />
                        </div>
                        <div className="col-md-2">
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Kode Matkul..."
                                value={search.kodeMatkul}
                                onChange={(e) => setSearch({...search, kodeMatkul: e.target.value})}
                            />
                        </div>
                        <div className="col-md-2">
                            <select
                                className="form-select form-select-sm"
                                value={search.prodi}
                                onChange={(e) => setSearch({...search, prodi: e.target.value})}
                            >
                                <option value="">Semua Prodi</option>
                                {prodiList.map((prodi, index) => (
                                    <option key={index} value={prodi}>
                                        {prodi}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-2">
                            <select
                                className="form-select form-select-sm"
                                value={search.angkatan}
                                onChange={(e) => setSearch({...search, angkatan: e.target.value})}
                            >
                                <option value="">Semua Angkatan</option>
                                {angkatanList.map((angkatan, index) => (
                                    <option key={index} value={angkatan}>
                                        {angkatan}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-2">
                            <select
                                className="form-select form-select-sm"
                                value={search.kelas}
                                onChange={(e) => setSearch({...search, kelas: e.target.value})}
                            >
                                <option value="">Semua Kelas</option>
                                {kelasList.map((kelas, index) => (
                                    <option key={index} value={kelas}>
                                        {kelas}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="row mt-3 align-items-center">
                        <div className="col-md-3">
                            <input
                                type="date"
                                className="form-control form-control-sm"
                                value={search.tanggal}
                                onChange={(e) => setSearch({...search, tanggal: e.target.value})}
                            />
                        </div>
                        <div className="col-md-6">
                            <small className="text-muted">
                                Menampilkan {filteredPresensi.length} dari {rawPresensi.length} data presensi
                            </small>
                        </div>
                        <div className="col-md-3 text-end">
                            <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={resetFilters}
                            >
                                <i className="fas fa-undo me-1"></i>
                                Reset Filter
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* REKAP ABSENSI */}
            {showRekap && (
                <div className="card shadow-sm mb-4">
                    <div className="card-header bg-white">
                        <h5 className="mb-0">
                            <i className="fas fa-chart-pie me-2"></i>Rekap Absensi per Kelas
                        </h5>
                    </div>
                    <div className="card-body">
                        <div className="table-responsive">
                            <table className="table table-sm table-bordered">
                                <thead className="table-light">
                                    <tr>
                                        <th>No</th>
                                        <th>Prodi</th>
                                        <th>Angkatan</th>
                                        <th>Kelas</th>
                                        <th>Total Presensi</th>
                                        <th>Hadir Valid</th>
                                        <th>Belum Valid</th>
                                        <th>Persentase Hadir</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rekapData.length > 0 ? (
                                        rekapData.map((item, index) => (
                                            <tr key={index}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <span className="badge bg-info">
                                                        {item.Prodi}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="badge bg-secondary">
                                                        {item.Angkatan}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="badge bg-primary">
                                                        {item.Kelas}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="badge bg-dark">{item.Total}</span>
                                                </td>
                                                <td>
                                                    <span className="badge bg-success">{item.Hadir}</span>
                                                </td>
                                                <td>
                                                    <span className="badge bg-warning">{item['Belum Valid']}</span>
                                                </td>
                                                <td>
                                                    <div className="progress" style={{ height: '20px' }}>
                                                        <div 
                                                            className="progress-bar bg-success" 
                                                            role="progressbar" 
                                                            style={{ 
                                                                width: `${parseFloat(item['Persentase Hadir'])}%` 
                                                            }}
                                                            aria-valuenow={parseFloat(item['Persentase Hadir'])}
                                                            aria-valuemin="0" 
                                                            aria-valuemax="100"
                                                        >
                                                            {item['Persentase Hadir']}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="text-center text-muted py-3">
                                                Tidak ada data untuk ditampilkan
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                <tfoot className="table-light">
                                    <tr>
                                        <td colSpan="4" className="text-end fw-bold">TOTAL:</td>
                                        <td className="fw-bold">{totalPresensi}</td>
                                        <td className="fw-bold text-success">{hadirCount}</td>
                                        <td className="fw-bold text-warning">{belumValidCount}</td>
                                        <td className="fw-bold">
                                            {totalPresensi > 0 ? `${((hadirCount / totalPresensi) * 100).toFixed(1)}%` : '0%'}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TABEL PRESENSI */}
            <div className="card shadow-sm">
                <div className="table-responsive" ref={tableRef}>
                    <table className="table table-sm align-middle table-hover mb-0">
                        <thead className="table-light">
                            <tr>
                                <th width="40">No</th>
                                <th>Mahasiswa</th>
                                <th>Prodi / Angkatan</th>
                                <th>Kelas</th>
                                <th>Kode Matkul</th>
                                <th>Foto</th>
                                <th>Tanggal</th>
                                <th>Jam</th>
                                <th>Tempat Presensi</th>
                                <th>Jarak (KM)</th>
                                <th>Keterangan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPresensi.length > 0 ? (
                                filteredPresensi.map((p, i) => (
                                    <tr key={p.id ?? i}>
                                        <td className="align-middle">{i + 1}</td>

                                        <td className="align-middle">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="flex-shrink-0">
                                                    <img
                                                        src={avatarUser(p.user?.foto)}
                                                        className="rounded-circle border"
                                                        width="40"
                                                        height="40"
                                                        style={{ 
                                                            objectFit: 'cover',
                                                            minWidth: '40px',
                                                            minHeight: '40px'
                                                        }}
                                                        alt="Foto profil"
                                                    />
                                                </div>
                                                <div className="flex-grow-1">
                                                    <div className="fw-bold mb-0">{p.user?.name || '-'}</div>
                                                    <small className="text-muted d-block">
                                                        NIM: {p.user?.nim || '-'}
                                                    </small>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="align-middle">
                                            <div className="small">
                                                <div className="mb-1">
                                                    <span className="badge bg-info">
                                                        {p.user?.kelas_mahasiswa?.program_studi || '-'}
                                                    </span>
                                                </div>
                                                <div className="mb-1">
                                                    <span className="badge bg-secondary">
                                                        Angkatan {p.user?.kelas_mahasiswa?.angkatan || '-'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="align-middle">
                                            <span className="badge bg-primary">
                                                {p.user?.kelas_mahasiswa?.kelas || '-'}
                                            </span>
                                        </td>

                                        <td className="align-middle">
                                            <span className="badge bg-purple">
                                                {p.kode_matkul || '-'}
                                            </span>
                                        </td>

                                        <td className="align-middle">
                                            <div 
                                                className="position-relative"
                                                style={{ width: '55px', height: '55px' }}
                                            >
                                                <img
                                                    src={avatarPresensi(p.foto)}
                                                    className="rounded shadow-sm w-100 h-100"
                                                    style={{ 
                                                        cursor: "pointer",
                                                        objectFit: 'cover',
                                                        transition: 'transform 0.2s'
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                                    onClick={() => setFotoPreview(avatarPresensi(p.foto))}
                                                    alt="Foto presensi"
                                                />
                                                {!p.foto && (
                                                    <div className="position-absolute top-50 start-50 translate-middle text-muted">
                                                        <i className="fas fa-camera"></i>
                                                    </div>
                                                )}
                                            </div>
                                        </td>

                                        <td className="align-middle">
                                            <div className="fw-bold">{p.tanggal || '-'}</div>
                                        </td>

                                        <td className="align-middle">
                                            <span className="badge bg-dark">{p.jam || '-'}</span>
                                        </td>

                                        <td className="align-middle">
                                            <div className="small">
                                                <div className="fw-medium">{p.desa || '-'}</div>
                                                <div className="text-muted">{p.kecamatan || ''}</div>
                                                <div>{p.kabupaten || ''}</div>
                                            </div>
                                        </td>

                                        <td className="align-middle">
                                            {p.jarak_km ? (
                                                <span className={`badge ${p.jarak_km > 10 ? 'bg-danger' : 'bg-success'}`}>
                                                    {p.jarak_km} km
                                                </span>
                                            ) : '-'}
                                        </td>

                                        <td className="align-middle">
                                            <div className="small">
                                                <div className={`badge ${p.status === 'Hadir' ? 'bg-success' : 'bg-warning'}`}>
                                                    {p.status || 'Menunggu'}
                                                </div>
                                                <div className="mt-1">
                                                    <span className={`${p.status === 'Hadir' ? 'text-success' : 'text-warning'}`}>
                                                        {getKeterangan(p)}
                                                    </span>
                                                </div>
                                                {p.face_status && (
                                                    <div className="mt-1">
                                                        <small className="text-muted">Face: {p.face_status}</small>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="11" className="text-center text-muted py-5">
                                        <i className="fas fa-search fa-2x mb-3"></i>
                                        <div>Tidak ada data presensi yang sesuai dengan filter</div>
                                        <button 
                                            className="btn btn-sm btn-outline-primary mt-2"
                                            onClick={resetFilters}
                                        >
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
            {filteredPresensi.length > 0 && (
                <div className="mt-3 d-flex justify-content-between align-items-center">
                    <div>
                        <small className="text-muted">
                            Menampilkan {filteredPresensi.length} data presensi
                        </small>
                    </div>
                    <div>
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

            {/* MODAL FOTO */}
            {fotoPreview && (
                <div
                    className="modal-backdrop show d-flex align-items-center justify-content-center"
                    style={{ 
                        zIndex: 1050,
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
                                alt="Preview foto presensi"
                            />
                        </div>
                        <button
                            className="btn btn-danger btn-sm position-absolute top-0 end-0 m-3 rounded-circle"
                            onClick={() => setFotoPreview(null)}
                            style={{ 
                                zIndex: 1051,
                                width: '40px',
                                height: '40px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <i className="fas fa-times"></i>
                        </button>
                        {fotoPreview && fotoPreview !== "/images/no-face.png" && (
                            <div className="position-absolute bottom-0 start-50 translate-middle-x mb-3">
                                <a 
                                    href={fotoPreview} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="btn btn-light btn-sm"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <i className="fas fa-external-link-alt me-1"></i>
                                    Buka gambar asli
                                </a>
                            </div>
                        )}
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
                
                /* Pastikan gambar dalam tabel konsisten */
                .table img {
                    background-color: #f8f9fa;
                }
                
                /* Hover effect untuk baris tabel */
                .table-hover tbody tr:hover {
                    background-color: rgba(0, 123, 255, 0.05);
                }
                
                /* Styling untuk progress bar */
                .progress {
                    background-color: #e9ecef;
                    border-radius: 4px;
                }
                
                .progress-bar {
                    border-radius: 4px;
                    font-size: 0.75rem;
                    line-height: 20px;
                }
            `}</style>
        </section>
    );
}