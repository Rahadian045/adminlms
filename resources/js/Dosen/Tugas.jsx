import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";

export default function Tugas() {
    const root = document.getElementById("app");

    // Parse data dengan aman
    const initialTugasData = JSON.parse(root?.dataset?.tugas || "[]");
    const kelasList = JSON.parse(root?.dataset?.kelas || "[]");

    // 🔥 PERBAIKAN: Pastikan data sudah lengkap
    const [tugasData, setTugasData] = useState([]);
    
    useEffect(() => {
        const processedData = initialTugasData.map(t => {
            // Pastikan soal adalah array
            const soalArray = Array.isArray(t.soal) ? t.soal : [];
            
            // Pastikan skor_per_soal adalah array
            const skorArray = Array.isArray(t.skor_per_soal) ? t.skor_per_soal : [];
            
            // Hitung total skor
            let totalSkor = t.total_skor || 0;
            if (totalSkor <= 0) {
                totalSkor = soalArray.reduce((sum, soal, idx) => {
                    return sum + (Number(soal.skor) || skorArray[idx] || 0);
                }, 0);
            }
            
            // Jika total skor masih 0, set ke 100
            if (totalSkor <= 0) {
                totalSkor = 100;
            }
            
            return {
                ...t,
                soal: soalArray.map((soal, idx) => ({
                    ...soal,
                    skor: soal.skor || skorArray[idx] || 0
                })),
                total_skor: totalSkor,
                original_total_skor: t.total_skor || 0 // Simpan nilai original
            };
        });
        
        setTugasData(processedData);
    }, [initialTugasData]);

    const [filterKelas, setFilterKelas] = useState("");
    const [search, setSearch] = useState("");
    const [openSoal, setOpenSoal] = useState(null);

    const filteredTugas = tugasData
        .filter(t => (filterKelas ? t.id_kelas == filterKelas : true))
        .filter(t =>
            search
                ? t.nama_soal.toLowerCase().includes(search.toLowerCase())
                : true
        );

    // 🔥 PERBAIKAN: Format skor dengan benar
    const formatSkor = (skor) => {
        if (skor === null || skor === undefined) return "0.00";
        
        const num = parseFloat(skor);
        if (isNaN(num)) return "0.00";
        
        return num.toFixed(2);
    };

    // 🔥 PERBAIKAN: Tampilkan total skor dengan benar
    const renderTotalSkor = (tugas) => {
        const totalSkor = parseFloat(tugas.total_skor) || 0;
        const jumlahSoal = tugas.soal.length;
        
        // Tentukan warna badge berdasarkan total skor
        let badgeClass = "bg-secondary";
        if (totalSkor === 100) {
            badgeClass = "bg-success";
        } else if (totalSkor > 0) {
            badgeClass = "bg-primary";
        }
        
        return (
            <div>
                <span className={`badge ${badgeClass}`}>
                    {formatSkor(totalSkor)} poin
                </span>
                {jumlahSoal > 0 && totalSkor > 0 && (
                    <small className="text-muted d-block mt-1">
                        Rata: {formatSkor(totalSkor / jumlahSoal)}/soal
                    </small>
                )}
                {tugas.original_total_skor === 0 && (
                    <small className="text-warning d-block mt-1">
                        <i className="fas fa-exclamation-circle me-1"></i>
                        Skor default
                    </small>
                )}
            </div>
        );
    };

    const hapusTugas = (id) => {
        Swal.fire({
            title: "Yakin?",
            text: "Tugas akan dihapus permanen",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Ya, hapus"
        }).then(async (res) => {
            if (res.isConfirmed) {
                try {
                    const response = await fetch(`/dosen/tugas/${id}`, {
                        method: "DELETE",
                        headers: {
                            "X-CSRF-TOKEN": document
                                .querySelector('meta[name="csrf-token"]')
                                .getAttribute("content")
                        }
                    });

                    if (response.ok) {
                        location.reload();
                    } else {
                        throw new Error('Gagal menghapus tugas');
                    }
                } catch (error) {
                    Swal.fire({
                        title: "Error",
                        text: "Gagal menghapus tugas",
                        icon: "error"
                    });
                }
            }
        });
    };

    const toggleSoal = (id) => {
        setOpenSoal(openSoal === id ? null : id);
        
        setTimeout(() => {
            const el = document.getElementById(`detail-soal-${id}`);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }, 100);
    };

    const formatDeadline = (deadline) => {
        if (!deadline) return "-";
        const date = new Date(deadline);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status) => {
        switch(status) {
            case 'aktif':
                return <span className="badge bg-success">Aktif</span>;
            case 'tidak_aktif':
                return <span className="badge bg-secondary">Tidak Aktif</span>;
            default:
                return <span className="badge bg-warning">{status}</span>;
        }
    };

    // Statistik
    const totalTugas = filteredTugas.length;
    const tugasAktif = filteredTugas.filter(t => t.status === 'aktif').length;
    const tugasTidakAktif = filteredTugas.filter(t => t.status === 'tidak_aktif').length;
    
    // 🔥 Hitung statistik skor
    const totalSkorSemuaTugas = filteredTugas.reduce((sum, t) => {
        return sum + (parseFloat(t.total_skor) || 0);
    }, 0);
    
    const rataRataSkorPerTugas = totalTugas > 0 ? 
        (totalSkorSemuaTugas / totalTugas) : 0;
    
    const tugasDenganSkor100 = filteredTugas.filter(t => 
        parseFloat(t.total_skor) === 100
    ).length;

    // 🔥 Debug log untuk melihat data
    useEffect(() => {
        console.log("Tugas Data:", tugasData);
        console.log("Filtered Tugas:", filteredTugas);
    }, [tugasData, filteredTugas]);

    return (
        <div className="content-area">

            {/* HEADER */}
            <div className="d-flex justify-content-between align-items-center mb-4 dashboard-hero">
                <h3 className="fw-bold">
                    <i className="fas fa-tasks me-2"></i> Data Tugas
                </h3>

                <a href="/dosen/tugas/create" className="btn btn-purple">
                    <i className="fas fa-plus me-1"></i> Tambah Tugas
                </a>
            </div>

            {/* STATS DENGAN SKOR */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-primary">{totalTugas}</h3>
                        <span className="text-muted small">Total Tugas</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-success">{tugasAktif}</h3>
                        <span className="text-muted small">Tugas Aktif</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-warning">{tugasTidakAktif}</h3>
                        <span className="text-muted small">Tidak Aktif</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <div className="d-flex align-items-center justify-content-center">
                            <h3 className="fw-bold text-info me-2">
                                {formatSkor(rataRataSkorPerTugas)}
                            </h3>
                            <div>
                                <div className="text-muted small">Skor/Tugas</div>
                                <small className="text-success">
                                    ({tugasDenganSkor100} tugas @100 poin)
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* FILTER */}
            <div className="card p-3 mb-3 shadow-sm">
                <div className="row g-3">
                    <div className="col-md-4">
                        <select
                            className="form-select"
                            value={filterKelas}
                            onChange={(e) => setFilterKelas(e.target.value)}
                        >
                            <option value="">Semua Kelas</option>
                            {kelasList.map(k => (
                                <option key={k.id_kelas} value={k.id_kelas}>
                                    {k.nama_kelas} - {k.angkatan}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-5">
                        <input
                            className="form-control"
                            placeholder="Cari nama soal..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    
                    <div className="col-md-3">
                        <button 
                            className="btn btn-outline-secondary w-100"
                            onClick={() => {
                                setFilterKelas("");
                                setSearch("");
                            }}
                        >
                            <i className="fas fa-redo me-1"></i>
                            Reset Filter
                        </button>
                    </div>
                </div>
            </div>

            {/* TABLE DENGAN KOLOM SKOR */}
            <div className="card p-3 shadow-sm">
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                            <tr>
                                <th width="50">No</th>
                                <th>Nama Soal</th>
                                <th>Kelas</th>
                                <th>Kode MK</th>
                                <th>Deadline</th>
                                <th>Jumlah Soal</th>
                                <th>Total Skor</th>
                                <th>Status</th>
                                <th width="180">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredTugas.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="text-center text-muted py-5">
                                        <i className="fas fa-clipboard-list fa-3x mb-3 opacity-50"></i>
                                        <h5>Tidak ada data tugas</h5>
                                        <p>Coba ubah filter atau buat tugas baru</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredTugas.map((t, i) => (
                                    <React.Fragment key={t.id_tugas}>
                                        {/* ROW UTAMA */}
                                        <tr>
                                            <td>{i + 1}</td>
                                            <td>
                                                <div className="fw-bold">{t.nama_soal}</div>
                                                <small className="text-muted">
                                                    Tipe: {t.tipe_soal || 'Single'}
                                                </small>
                                            </td>
                                            <td>
                                                <div>
                                                    <span className="badge bg-info">
                                                        {t.kelas?.nama_kelas || '-'}
                                                    </span>
                                                </div>
                                                <small className="text-muted d-block">
                                                    Angkatan {t.kelas?.angkatan || '-'}
                                                </small>
                                            </td>
                                            <td>
                                                <span className="badge bg-dark">
                                                    {t.kelas?.kode_mata_kuliah || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <div>{formatDeadline(t.deadline)}</div>
                                                {t.deadline && new Date(t.deadline) < new Date() && (
                                                    <small className="text-danger">
                                                        <i className="fas fa-exclamation-triangle me-1"></i>
                                                        Deadline telah lewat
                                                    </small>
                                                )}
                                            </td>
                                            <td>
                                                <span className="badge bg-dark">
                                                    {t.soal.length} soal
                                                </span>
                                            </td>
                                            <td>
                                                {renderTotalSkor(t)}
                                            </td>
                                            <td>
                                                {getStatusBadge(t.status)}
                                            </td>
                                            <td>
                                                <div className="d-flex gap-1">
                                                    <button
                                                        className="btn btn-sm btn-outline-info"
                                                        onClick={() => toggleSoal(t.id_tugas)}
                                                        title="Lihat Detail Soal"
                                                    >
                                                        <i className={`fas fa-eye${openSoal === t.id_tugas ? '-slash' : ''}`}></i>
                                                    </button>

                                                    <a
                                                        href={`/dosen/tugas/${t.id_tugas}/edit`}
                                                        className="btn btn-sm btn-outline-primary"
                                                        title="Edit Tugas"
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </a>

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => hapusTugas(t.id_tugas)}
                                                        title="Hapus Tugas"
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                        {/* ROW DETAIL SOAL DENGAN SKOR */}
                                        {openSoal === t.id_tugas && (
                                            <tr id={`detail-soal-${t.id_tugas}`}>
                                                <td colSpan="9" className="bg-light">
                                                    <div className="p-3">
                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                            <div>
                                                                <h6 className="fw-bold mb-0">
                                                                    <i className="fas fa-list-check me-2"></i>
                                                                    Detail Soal ({t.soal.length} soal)
                                                                </h6>
                                                                <div className="d-flex align-items-center gap-3 mt-2">
                                                                    <span className="badge bg-primary">
                                                                        Total Skor: {formatSkor(t.total_skor)} poin
                                                                    </span>
                                                                    <span className="badge bg-info">
                                                                        Rata-rata: {formatSkor(t.total_skor / (t.soal.length || 1))} poin/soal
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <button 
                                                                className="btn btn-sm btn-outline-secondary"
                                                                onClick={() => setOpenSoal(null)}
                                                            >
                                                                <i className="fas fa-times me-1"></i>
                                                                Tutup
                                                            </button>
                                                        </div>
                                                        
                                                        <div className="row">
                                                            {t.soal.length === 0 ? (
                                                                <div className="col-12 text-center py-3">
                                                                    <i className="fas fa-inbox fa-2x text-muted mb-2"></i>
                                                                    <p className="text-muted">Tidak ada soal</p>
                                                                </div>
                                                            ) : (
                                                                t.soal.map((s, idx) => {
                                                                    const skorSoal = parseFloat(s.skor) || 0;
                                                                    const skorClass = skorSoal >= 10 ? 'skor-high' : 
                                                                                     skorSoal >= 5 ? 'skor-medium' : 'skor-low';
                                                                    
                                                                    return (
                                                                        <div key={idx} className="col-md-6 mb-3">
                                                                            <div className={`card border ${s.tipe_soal === 'essay' ? 'soal-essay' : 'soal-pg'}`}>
                                                                                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                                                                                    <strong>
                                                                                        Soal {idx + 1} 
                                                                                        <span className="badge bg-secondary ms-2">
                                                                                            {s.tipe_soal}
                                                                                        </span>
                                                                                    </strong>
                                                                                    <span className={`badge ${skorClass}`}>
                                                                                        <i className="fas fa-star me-1"></i>
                                                                                        {formatSkor(s.skor)} poin
                                                                                    </span>
                                                                                </div>
                                                                                <div className="card-body">
                                                                                    <div className="mb-3">
                                                                                        <strong>Pertanyaan:</strong>
                                                                                        <p className="mt-1 mb-0">{s.soal}</p>
                                                                                    </div>
                                                                                    
                                                                                    {s.tipe_soal === "pilihan_ganda" && s.opsi_jawaban && (
                                                                                        <>
                                                                                            <div className="mb-3">
                                                                                                <strong>Pilihan Jawaban:</strong>
                                                                                                <ul className="list-unstyled ms-2 mt-1">
                                                                                                    {Object.entries(s.opsi_jawaban).map(([key, val]) => (
                                                                                                        <li key={key} className="mb-1">
                                                                                                            <span className={`badge ${key === s.jawaban_benar ? 'bg-success' : 'bg-secondary'} me-2`}>
                                                                                                                {key}
                                                                                                            </span>
                                                                                                            {val}
                                                                                                            {key === s.jawaban_benar && (
                                                                                                                <span className="badge bg-success ms-2">
                                                                                                                    <i className="fas fa-check me-1"></i>
                                                                                                                    Jawaban Benar
                                                                                                                </span>
                                                                                                            )}
                                                                                                        </li>
                                                                                                    ))}
                                                                                                </ul>
                                                                                            </div>
                                                                                            
                                                                                            <div className="alert alert-success py-2 d-flex justify-content-between align-items-center">
                                                                                                <div>
                                                                                                    <strong>Jawaban Benar:</strong> Opsi {s.jawaban_benar}
                                                                                                </div>
                                                                                                <div className="badge bg-light text-dark">
                                                                                                    {formatSkor(s.skor)} poin jika benar
                                                                                                </div>
                                                                                            </div>
                                                                                        </>
                                                                                    )}
                                                                                    
                                                                                    {s.tipe_soal === "essay" && (
                                                                                        <div className="alert alert-info py-2 d-flex justify-content-between align-items-center">
                                                                                            <div>
                                                                                                <strong>Tipe Soal:</strong> Essay - Dinilai manual
                                                                                            </div>
                                                                                            <div className="badge bg-light text-dark">
                                                                                                Maks: {formatSkor(s.skor)} poin
                                                                                            </div>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })
                                                            )}
                                                        </div>

                                                        {/* SUMMARY */}
                                                        <div className="card border-success mt-3">
                                                            <div className="card-header bg-success text-white">
                                                                <i className="fas fa-chart-bar me-2"></i>
                                                                Ringkasan Skor
                                                            </div>
                                                            <div className="card-body">
                                                                <div className="row">
                                                                    <div className="col-md-3">
                                                                        <div className="text-center">
                                                                            <h5 className="fw-bold text-primary">{t.soal.length}</h5>
                                                                            <small className="text-muted">Jumlah Soal</small>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col-md-3">
                                                                        <div className="text-center">
                                                                            <h5 className="fw-bold text-success">{formatSkor(t.total_skor)}</h5>
                                                                            <small className="text-muted">Total Skor</small>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col-md-3">
                                                                        <div className="text-center">
                                                                            <h5 className="fw-bold text-info">
                                                                                {t.soal.filter(s => s.tipe_soal === 'pilihan_ganda').length}
                                                                            </h5>
                                                                            <small className="text-muted">Soal PG</small>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col-md-3">
                                                                        <div className="text-center">
                                                                            <h5 className="fw-bold text-warning">
                                                                                {t.soal.filter(s => s.tipe_soal === 'essay').length}
                                                                            </h5>
                                                                            <small className="text-muted">Soal Essay</small>
                                                                        </div>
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

            {/* INFO DEBUG JIKA PERLU */}
            {tugasData.some(t => (t.total_skor || 0) === 0) && (
                <div className="alert alert-warning mt-3">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    Beberapa tugas belum memiliki skor. Total skor default diatur ke 100 poin.
                </div>
            )}

            {/* FOOTER INFO */}
            <div className="alert alert-info mt-4">
                <div className="d-flex">
                    <div className="me-3">
                        <i className="fas fa-info-circle fa-2x"></i>
                    </div>
                    <div>
                        <h5 className="alert-heading">Informasi Skor Tugas</h5>
                        <ul className="mb-0">
                            <li>
                                <span className="badge bg-success me-1">✓</span>
                                <strong>Skor total ideal adalah 100 poin per tugas</strong>
                            </li>
                            <li>
                                <span className="badge bg-warning me-1">!</span>
                                Tugas dengan badge <span className="badge bg-success">hijau</span> memiliki skor total 100 poin
                            </li>
                            <li>
                                <span className="badge bg-primary me-1">i</span>
                                Tugas dengan badge <span className="badge bg-primary">biru</span> memiliki skor total bukan 100 poin
                            </li>
                            <li>
                                <span className="badge bg-secondary me-1">?</span>
                                Tugas tanpa skor akan otomatis menggunakan skor default 100 poin
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}