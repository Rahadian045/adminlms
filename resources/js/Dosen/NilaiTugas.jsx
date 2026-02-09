import React, { useState } from "react";
import Swal from "sweetalert2";

export default function NilaiTugas() {
    const root = document.getElementById("app");

    // Parse data dengan aman
    const tugasData = JSON.parse(root?.dataset?.tugas || "{}");
    const soalData = JSON.parse(root?.dataset?.soal || "[]");
    const pengumpulanData = JSON.parse(root?.dataset?.pengumpulan || "[]");
    const statistikData = JSON.parse(root?.dataset?.statistik || "{}");

    const [filterStatus, setFilterStatus] = useState("all");
    const [search, setSearch] = useState("");
    const [openDetail, setOpenDetail] = useState(null);
    const [modalNilai, setModalNilai] = useState(null);
    const [nilaiForm, setNilaiForm] = useState({
        nilai: 0,
        keterangan: ""
    });
    const [loading, setLoading] = useState(false);

    // Filter data pengumpulan
    const filteredPengumpulan = pengumpulanData.filter(p => {
        // Filter status
        if (filterStatus === "sudah" && p.status !== 'dinilai') return false;
        if (filterStatus === "belum" && p.status !== 'dikumpulkan') return false;
        
        // Filter search
        if (search) {
            const searchLower = search.toLowerCase();
            const namaMahasiswa = p.mahasiswa?.name?.toLowerCase() || '';
            const nimMahasiswa = p.mahasiswa?.nim?.toLowerCase() || '';
            return namaMahasiswa.includes(searchLower) || nimMahasiswa.includes(searchLower);
        }
        
        return true;
    });

    // Toggle detail
    const toggleDetail = (id) => {
        setOpenDetail(openDetail === id ? null : id);
        
        setTimeout(() => {
            const el = document.getElementById(`detail-pengumpulan-${id}`);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }, 100);
    };

    // Format tanggal
    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Badge untuk status
    const getStatusBadge = (status, nilai = null) => {
        if (status === 'dinilai') {
            return (
                <span className="badge bg-success">
                    <i className="fas fa-check-circle me-1"></i>
                    Sudah Dinilai ({nilai || 0})
                </span>
            );
        }
        return (
            <span className="badge bg-warning">
                <i className="fas fa-clock me-1"></i>
                Belum Dinilai
            </span>
        );
    };

    // Buka modal nilai
    const bukaModalNilai = (pengumpulan) => {
        setModalNilai(pengumpulan);
        setNilaiForm({
            nilai: pengumpulan.nilai || 0,
            keterangan: pengumpulan.keterangan || ""
        });
    };

    // Simpan nilai
    const simpanNilai = async () => {
        if (!modalNilai) return;
        
        if (nilaiForm.nilai < 0 || nilaiForm.nilai > 100) {
            Swal.fire({
                icon: 'error',
                title: 'Nilai tidak valid',
                text: 'Nilai harus antara 0 - 100'
            });
            return;
        }

        setLoading(true);
        
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");
            const response = await fetch(`/dosen/tugas/${tugasData.id_tugas}/simpan-nilai`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify({
                    id_simpan_tugas: modalNilai.id_simpan_tugas,
                    nilai: parseFloat(nilaiForm.nilai),
                    keterangan: nilaiForm.keterangan
                })
            });

            const result = await response.json();
            
            if (result.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    text: 'Nilai berhasil disimpan',
                    timer: 1500,
                    showConfirmButton: false
                }).then(() => {
                    location.reload();
                });
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Gagal!',
                text: error.message || 'Terjadi kesalahan saat menyimpan nilai'
            });
        } finally {
            setLoading(false);
            setModalNilai(null);
        }
    };

    // Nilai otomatis
    const nilaiOtomatis = async () => {
        Swal.fire({
            title: 'Nilai Otomatis?',
            text: 'Sistem akan menilai otomatis semua pengumpulan yang belum dinilai (hanya untuk soal pilihan ganda)',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Ya, Nilai Otomatis',
            cancelButtonText: 'Batal'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");
                    const response = await fetch(`/dosen/tugas/${tugasData.id_tugas}/nilai-otomatis`, {
                        method: 'POST',
                        headers: {
                            'X-CSRF-TOKEN': csrfToken
                        }
                    });

                    const result = await response.json();
                    
                    if (result.success) {
                        Swal.fire({
                            icon: 'success',
                            title: 'Berhasil!',
                            html: `Berhasil menilai <strong>${result.data.dinilai}</strong> pengumpulan<br>
                                  <span class="text-muted">${result.data.gagal} gagal dinilai</span>`,
                            timer: 2000,
                            showConfirmButton: false
                        }).then(() => {
                            location.reload();
                        });
                    } else {
                        throw new Error(result.message);
                    }
                } catch (error) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Gagal!',
                        text: error.message || 'Terjadi kesalahan saat penilaian otomatis'
                    });
                }
            }
        });
    };

    // Cek apakah ada soal pilihan ganda
    const adaPilihanGanda = soalData.some(s => s.tipe_soal === 'pilihan_ganda');

    return (
        <div className="content-area">

            {/* HEADER */}
            <div className="d-flex justify-content-between align-items-center mb-4 dashboard-hero">
                <div>
                    <h3 className="fw-bold mb-1">
                        <i className="fas fa-check-circle me-2"></i> Penilaian Tugas
                    </h3>
                    <p className="mb-0 opacity-75">
                        {tugasData.nama_soal} • {tugasData.kelas?.nama_kelas || 'Kelas'}
                    </p>
                </div>

                <div className="d-flex gap-2">
                    {adaPilihanGanda && statistikData.belum_dinilai > 0 && (
                        <button 
                            className="btn btn-warning"
                            onClick={nilaiOtomatis}
                        >
                            <i className="fas fa-robot me-1"></i> Nilai Otomatis
                        </button>
                    )}
                    <button className="btn btn-purple">
                        <i className="fas fa-download me-1"></i> Export
                    </button>
                </div>
            </div>

            {/* STATS */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-primary">{statistikData.total || 0}</h3>
                        <span className="text-muted small">Total Pengumpulan</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-success">{statistikData.sudah_dinilai || 0}</h3>
                        <span className="text-muted small">Sudah Dinilai</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-warning">{statistikData.belum_dinilai || 0}</h3>
                        <span className="text-muted small">Belum Dinilai</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-info">
                            {statistikData.total > 0 ? 
                                Math.round((statistikData.sudah_dinilai / statistikData.total) * 100) : 0
                            }%
                        </h3>
                        <span className="text-muted small">Progress Penilaian</span>
                    </div>
                </div>
            </div>

            {/* INFO TUGAS */}
            <div className="card p-3 mb-3 shadow-sm">
                <div className="row">
                    <div className="col-md-4">
                        <small className="text-muted d-block">Nama Tugas</small>
                        <strong>{tugasData.nama_soal}</strong>
                    </div>
                    <div className="col-md-4">
                        <small className="text-muted d-block">Kelas</small>
                        <strong>{tugasData.kelas?.nama_kelas || '-'} - Angkatan {tugasData.kelas?.angkatan || '-'}</strong>
                    </div>
                    <div className="col-md-4">
                        <small className="text-muted d-block">Deadline</small>
                        <strong>{formatDate(tugasData.deadline)}</strong>
                    </div>
                    <div className="col-md-4 mt-2">
                        <small className="text-muted d-block">Jumlah Soal</small>
                        <strong>{soalData.length} soal</strong>
                    </div>
                    <div className="col-md-4 mt-2">
                        <small className="text-muted d-block">Status Tugas</small>
                        <span className={`badge ${tugasData.status === 'aktif' ? 'bg-success' : 'bg-secondary'}`}>
                            {tugasData.status === 'aktif' ? 'Aktif' : 'Tidak Aktif'}
                        </span>
                    </div>
                    <div className="col-md-4 mt-2">
                        <small className="text-muted d-block">Dibuat</small>
                        <strong>{formatDate(tugasData.created_at)}</strong>
                    </div>
                </div>
            </div>

            {/* FILTER */}
            <div className="card p-3 mb-3 shadow-sm">
                <div className="row g-3">
                    <div className="col-md-3">
                        <select
                            className="form-select"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="all">Semua Status</option>
                            <option value="sudah">Sudah Dinilai</option>
                            <option value="belum">Belum Dinilai</option>
                        </select>
                    </div>

                    <div className="col-md-6">
                        <input
                            className="form-control"
                            placeholder="Cari nama mahasiswa atau NIM..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    
                    <div className="col-md-3">
                        <button 
                            className="btn btn-outline-secondary w-100"
                            onClick={() => {
                                setFilterStatus("all");
                                setSearch("");
                            }}
                        >
                            <i className="fas fa-redo me-1"></i>
                            Reset Filter
                        </button>
                    </div>
                </div>
            </div>

            {/* TABLE */}
            <div className="card p-3 shadow-sm">
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                            <tr>
                                <th width="50">No</th>
                                <th>Mahasiswa</th>
                                <th>Waktu Pengumpulan</th>
                                <th>Nilai</th>
                                <th>Status</th>
                                <th width="200">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredPengumpulan.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center text-muted py-5">
                                        <i className="fas fa-inbox fa-3x mb-3 opacity-50"></i>
                                        <h5>Tidak ada pengumpulan tugas</h5>
                                        <p>Belum ada mahasiswa yang mengumpulkan tugas ini</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredPengumpulan.map((p, i) => (
                                    <React.Fragment key={p.id_simpan_tugas}>
                                        {/* ROW UTAMA */}
                                        <tr>
                                            <td>{i + 1}</td>
                                            <td>
                                                <div className="fw-bold">{p.mahasiswa?.name || 'Tanpa Nama'}</div>
                                                <small className="text-muted">
                                                    NIM: {p.mahasiswa?.nim || '-'}
                                                </small>
                                                <br/>
                                                <small className="text-muted">
                                                    Kelas: {p.mahasiswa?.kelas_mahasiswa?.kelas || '-'}
                                                </small>
                                            </td>
                                            <td>
                                                <div>{formatDate(p.created_at)}</div>
                                                {p.waktu_pengumpulan && (
                                                    <small className="text-success">
                                                        <i className="fas fa-clock me-1"></i>
                                                        Tepat waktu
                                                    </small>
                                                )}
                                            </td>
                                            <td>
                                                {p.status === 'dinilai' ? (
                                                    <div className={`fw-bold fs-5 ${
                                                        p.nilai >= 70 ? 'text-success' : 
                                                        p.nilai >= 50 ? 'text-warning' : 'text-danger'
                                                    }`}>
                                                        {p.nilai}
                                                    </div>
                                                ) : (
                                                    <span className="text-muted">-</span>
                                                )}
                                            </td>
                                            <td>
                                                {getStatusBadge(p.status, p.nilai)}
                                            </td>
                                            <td>
                                                <div className="d-flex gap-1">
                                                    <button
                                                        className="btn btn-sm btn-outline-info"
                                                        onClick={() => toggleDetail(p.id_simpan_tugas)}
                                                        title="Lihat Jawaban"
                                                    >
                                                        <i className={`fas fa-eye${openDetail === p.id_simpan_tugas ? '-slash' : ''}`}></i>
                                                    </button>

                                                    {p.status === 'dikumpulkan' && (
                                                        <button
                                                            className="btn btn-sm btn-outline-primary"
                                                            onClick={() => bukaModalNilai(p)}
                                                            title="Berikan Nilai"
                                                        >
                                                            <i className="fas fa-edit"></i>
                                                        </button>
                                                    )}

                                                    {p.file_tugas && (
                                                        <a
                                                            href={`/storage/${p.file_tugas}`}
                                                            className="btn btn-sm btn-outline-success"
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            title="Download File"
                                                        >
                                                            <i className="fas fa-download"></i>
                                                        </a>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>

                                        {/* ROW DETAIL JAWABAN */}
                                        {openDetail === p.id_simpan_tugas && (
                                            <tr id={`detail-pengumpulan-${p.id_simpan_tugas}`}>
                                                <td colSpan="6" className="bg-light">
                                                    <div className="p-3">
                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                            <h6 className="fw-bold mb-0">
                                                                <i className="fas fa-list-check me-2"></i>
                                                                Jawaban {p.mahasiswa?.name || 'Mahasiswa'}
                                                            </h6>
                                                            <button 
                                                                className="btn btn-sm btn-outline-secondary"
                                                                onClick={() => setOpenDetail(null)}
                                                            >
                                                                <i className="fas fa-times me-1"></i>
                                                                Tutup
                                                            </button>
                                                        </div>
                                                        
                                                        {soalData.length === 0 ? (
                                                            <div className="text-center py-4">
                                                                <i className="fas fa-inbox fa-2x text-muted mb-2"></i>
                                                                <p className="text-muted">Tidak ada soal untuk tugas ini</p>
                                                            </div>
                                                        ) : (
                                                            <div className="row">
                                                                {soalData.map((s, idx) => {
                                                                    const jawabanMahasiswa = p.jawaban ? 
                                                                        (Array.isArray(p.jawaban) ? p.jawaban[idx] : JSON.parse(p.jawaban)[idx]) : 
                                                                        null;
                                                                    
                                                                    return (
                                                                        <div key={idx} className="col-md-6 mb-3">
                                                                            <div className="card border">
                                                                                <div className="card-header bg-light">
                                                                                    <strong>
                                                                                        Soal {idx + 1} 
                                                                                        <span className="badge bg-secondary ms-2">
                                                                                            {s.tipe_soal}
                                                                                        </span>
                                                                                    </strong>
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
                                                                                                        <li 
                                                                                                            key={key} 
                                                                                                            className={`mb-1 p-2 rounded ${key === s.jawaban_benar ? 'bg-success bg-opacity-10' : ''} ${jawabanMahasiswa === key ? 'border border-primary' : ''}`}
                                                                                                        >
                                                                                                            <span className={`badge ${key === s.jawaban_benar ? 'bg-success' : 'bg-secondary'} me-2`}>
                                                                                                                {key}
                                                                                                            </span>
                                                                                                            {val}
                                                                                                            {jawabanMahasiswa === key && (
                                                                                                                <span className="badge bg-primary ms-2">Jawaban Mahasiswa</span>
                                                                                                            )}
                                                                                                            {key === s.jawaban_benar && (
                                                                                                                <span className="badge bg-success ms-2">Jawaban Benar</span>
                                                                                                            )}
                                                                                                        </li>
                                                                                                    ))}
                                                                                                </ul>
                                                                                            </div>
                                                                                        </>
                                                                                    )}
                                                                                    
                                                                                    {s.tipe_soal === "essay" && (
                                                                                        <div className="mb-3">
                                                                                            <strong>Jawaban Mahasiswa:</strong>
                                                                                            <div className="p-3 bg-light rounded mt-1">
                                                                                                {jawabanMahasiswa || '(Belum menjawab)'}
                                                                                            </div>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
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

            {/* MODAL NILAI */}
            {modalNilai && (
                <div className="modal fade show" style={{display: 'block', backgroundColor: 'rgba(0,0,0,0.5)'}}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    <i className="fas fa-edit me-2"></i>
                                    Berikan Nilai
                                </h5>
                                <button 
                                    type="button" 
                                    className="btn-close"
                                    onClick={() => setModalNilai(null)}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label">Mahasiswa</label>
                                    <input 
                                        type="text" 
                                        className="form-control" 
                                        value={`${modalNilai.mahasiswa?.name || 'Tanpa Nama'} (${modalNilai.mahasiswa?.nim || 'Tanpa NIM'})`}
                                        readOnly
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Nilai (0-100)</label>
                                    <input 
                                        type="number"
                                        className="form-control"
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        value={nilaiForm.nilai}
                                        onChange={(e) => setNilaiForm({...nilaiForm, nilai: e.target.value})}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Keterangan / Komentar</label>
                                    <textarea 
                                        className="form-control"
                                        rows="3"
                                        placeholder="Berikan komentar atau catatan penilaian..."
                                        value={nilaiForm.keterangan}
                                        onChange={(e) => setNilaiForm({...nilaiForm, keterangan: e.target.value})}
                                    ></textarea>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button 
                                    type="button" 
                                    className="btn btn-secondary"
                                    onClick={() => setModalNilai(null)}
                                >
                                    Batal
                                </button>
                                <button 
                                    type="button" 
                                    className="btn btn-primary"
                                    onClick={simpanNilai}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Menyimpan...
                                        </>
                                    ) : (
                                        'Simpan Nilai'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* FOOTER INFO */}
            <div className="alert alert-info mt-4">
                <div className="d-flex">
                    <div className="me-3">
                        <i className="fas fa-info-circle fa-2x"></i>
                    </div>
                    <div>
                        <h5 className="alert-heading">Informasi Penilaian</h5>
                        <ul className="mb-0">
                            <li>Klik tombol <i className="fas fa-eye text-info"></i> untuk melihat jawaban mahasiswa</li>
                            <li>Klik tombol <i className="fas fa-edit text-primary"></i> untuk memberikan nilai</li>
                            <li>Tombol <i className="fas fa-robot text-warning"></i> hanya untuk soal pilihan ganda</li>
                            <li>Nilai otomatis akan menghitung berdasarkan jawaban yang benar</li>
                            <li>File tugas dapat diunduh jika mahasiswa mengupload file</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}