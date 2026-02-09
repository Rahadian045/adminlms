import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import * as XLSX from 'xlsx';

export default function Kelas() {
    const root = document.getElementById("app");

    const initialData = JSON.parse(root.dataset.kelas || "[]");
    const user = JSON.parse(root.dataset.user || "{}");
    const masterKelas = JSON.parse(root.dataset.master || "[]");

    const prodi = user?.prodi || "";

    // State
    const [kelasData, setKelasData] = useState(initialData);
    const [angkatan, setAngkatan] = useState("");
    const [kelas, setKelas] = useState("");
    const [kodeMataKuliah, setKodeMataKuliah] = useState("");
    const [namaMataKuliah, setNamaMataKuliah] = useState("");
    const [filterAngkatan, setFilterAngkatan] = useState("");
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const csrf = document
        .querySelector('meta[name="csrf-token"]')
        .getAttribute("content");

    /* ================= DATA DINAMIS ================= */
    const angkatanList = [...new Set(masterKelas.map(k => k.angkatan))].sort((a, b) => b - a);

    // Kelas yang tersedia berdasarkan angkatan dan prodi
    const kelasOptions = angkatan 
        ? masterKelas
            .filter(k => k.angkatan == angkatan && k.program_studi === prodi)
            .map(k => ({
                value: k.kelas, // Hanya huruf kelas
                label: `${prodi} ${k.kelas}` // Display label: "PAUD A"
            }))
        : [];

    // Filter data untuk tampilan
    const filteredKelas = kelasData.filter(k => {
        if (filterAngkatan && k.angkatan != filterAngkatan) return false;
        if (search) {
            const searchTerm = search.toLowerCase();
            return (
                k.nama_kelas?.toLowerCase().includes(searchTerm) ||
                k.kode_mata_kuliah?.toLowerCase().includes(searchTerm) ||
                k.nama_mata_kuliah?.toLowerCase().includes(searchTerm) ||
                k.angkatan?.toString().includes(searchTerm)
            );
        }
        return true;
    });

    /* ================= STATISTIK ================= */
    const totalKelas = kelasData.length;
    const filteredCount = filteredKelas.length;
    const totalAngkatan = [...new Set(kelasData.map(k => k.angkatan))].length;

    /* ================= TAMBAH KELAS ================= */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            // Ambil hanya huruf kelas (misal: "PAUD A" -> "A")
            const kelasHuruf = kelas.replace(prodi, '').trim();
            
            const res = await fetch("/dosen/kelas", {
                method: "POST",
                headers: {
                    "X-CSRF-TOKEN": csrf,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    prodi,
                    angkatan,
                    kelas: kelas, // Kirim "PAUD A" (sesuai controller Anda)
                    kode_mata_kuliah: kodeMataKuliah,
                    nama_mata_kuliah: namaMataKuliah
                }),
            });

            const data = await res.json();

            if (res.ok) {
                Swal.fire({
                    title: "Berhasil",
                    text: "Kelas berhasil ditambahkan",
                    icon: "success",
                    timer: 1500,
                    showConfirmButton: false
                }).then(() => {
                    location.reload();
                });
            } else {
                throw new Error(data.message || "Gagal menambahkan kelas");
            }
        } catch (error) {
            Swal.fire("Gagal", error.message, "error");
        } finally {
            setIsLoading(false);
        }
    };

    /* ================= HAPUS KELAS ================= */
    const handleDelete = (id, namaKelas) => {
        Swal.fire({
            title: "Hapus Kelas?",
            html: `<p>Apakah Anda yakin ingin menghapus kelas <strong>${namaKelas}</strong>?</p>
                   <p class="text-danger"><small>Data tidak dapat dikembalikan.</small></p>`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Ya, Hapus",
            cancelButtonText: "Batal",
            reverseButtons: true,
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await fetch(`/dosen/kelas/${id}`, {
                        method: "DELETE",
                        headers: { "X-CSRF-TOKEN": csrf },
                    });
                    
                    setKelasData(kelasData.filter(k => k.id_kelas !== id));
                    
                    Swal.fire({
                        title: "Terhapus!",
                        text: "Kelas berhasil dihapus",
                        icon: "success",
                        timer: 1500,
                        showConfirmButton: false
                    });
                } catch (error) {
                    Swal.fire("Gagal", "Gagal menghapus kelas", "error");
                }
            }
        });
    };

    /* ================= EDIT KELAS - SESUAI BACKEND ================= */
    const handleEdit = (kelasItem) => {
        // Ambil huruf kelas dari nama_kelas yang ada
        let kelasHuruf = kelasItem.nama_kelas;
        
        // Cari kelas yang tersedia untuk angkatan ini
        const editKelasOptions = masterKelas
            .filter(mk => mk.angkatan == kelasItem.angkatan && mk.program_studi === prodi)
            .map(mk => mk.kelas);

        Swal.fire({
            title: "Edit Kelas",
            html: `
                <div class="text-start mb-3">
                    <label class="form-label fw-bold">Angkatan <span class="text-danger">*</span></label>
                    <select id="angkatan" class="form-select" required>
                        <option value="">Pilih Angkatan</option>
                        ${angkatanList.map(y =>
                            `<option value="${y}" ${y == kelasItem.angkatan ? "selected" : ""}>${y}</option>`
                        ).join("")}
                    </select>
                </div>
                <div class="text-start mb-3">
                    <label class="form-label fw-bold">Kelas <span class="text-danger">*</span></label>
                    <select id="kelas" class="form-select" required>
                        <option value="">Pilih Kelas</option>
                        ${editKelasOptions.map(c => {
                            const kelasFull = `${prodi} ${c}`;
                            const isSelected = kelasFull === kelasItem.nama_kelas;
                            return `<option value="${kelasFull}" ${isSelected ? "selected" : ""}>${kelasFull}</option>`;
                        }).join("")}
                    </select>
                </div>
                <div class="text-start mb-3">
                    <label class="form-label fw-bold">Kode Mata Kuliah <span class="text-danger">*</span></label>
                    <input id="kode_mata_kuliah" class="form-control" 
                           placeholder="Kode Mata Kuliah" 
                           value="${kelasItem.kode_mata_kuliah || ''}" 
                           required>
                </div>
                <div class="text-start mb-3">
                    <label class="form-label fw-bold">Nama Mata Kuliah <span class="text-danger">*</span></label>
                    <input id="nama_mata_kuliah" class="form-control" 
                           placeholder="Nama Mata Kuliah" 
                           value="${kelasItem.nama_mata_kuliah || ''}" 
                           required>
                </div>
            `,
            width: '600px',
            showCancelButton: true,
            confirmButtonText: "Simpan Perubahan",
            cancelButtonText: "Batal",
            reverseButtons: true,
            preConfirm: async () => {
                const kode = document.getElementById("kode_mata_kuliah").value;
                const nama = document.getElementById("nama_mata_kuliah").value;
                const angkatanEdit = document.getElementById("angkatan").value;
                const kelasEdit = document.getElementById("kelas").value;

                // Validasi
                if (!angkatanEdit || !kelasEdit || !kode || !nama) {
                    Swal.showValidationMessage('Harap lengkapi semua field yang wajib diisi');
                    return false;
                }

                try {
                    const res = await fetch(`/dosen/kelas/${kelasItem.id_kelas}`, {
                        method: "PUT",
                        headers: {
                            "X-CSRF-TOKEN": csrf,
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                             prodi: prodi,
                            angkatan: angkatanEdit,
                            kelas: kelasEdit, // Kirim "PAUD A"
                            kode_mata_kuliah: kode,
                            nama_mata_kuliah: nama
                        }),
                    });

                    const data = await res.json();

                    if (!res.ok) {
                        throw new Error(data.message || "Gagal mengupdate kelas");
                    }

                    return data;
                } catch (error) {
                    Swal.showValidationMessage(`Gagal: ${error.message}`);
                    return false;
                }
            }
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: "Berhasil",
                    text: "Kelas berhasil diupdate",
                    icon: "success",
                    timer: 1500,
                    showConfirmButton: false
                }).then(() => {
                    location.reload();
                });
            }
        });
    };

    /* ================= EXPORT TO EXCEL ================= */
    const exportToExcel = () => {
        const excelData = filteredKelas.map((k, i) => ({
            No: i + 1,
            'Nama Kelas': k.nama_kelas,
            Angkatan: k.angkatan || '-',
            'Kode Mata Kuliah': k.kode_mata_kuliah || '-',
            'Nama Mata Kuliah': k.nama_mata_kuliah || '-',
            'Program Studi': prodi,
            'Dosen Pengampu': user?.nama || '-'
        }));

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(excelData);
        XLSX.utils.book_append_sheet(wb, ws, "Data Kelas");
        
        const fileName = `kelas_${prodi}_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
    };

    /* ================= RESET FILTER ================= */
    const resetFilter = () => {
        setFilterAngkatan("");
        setSearch("");
    };

    /* ================= RESET FORM ================= */
    const resetForm = () => {
        setAngkatan("");
        setKelas("");
        setKodeMataKuliah("");
        setNamaMataKuliah("");
    };

    // Reset kelas saat angkatan berubah
    useEffect(() => {
        setKelas("");
    }, [angkatan]);

    return (
        <section className="container mt-2">
            {/* HEADER */}
            <div className="dashboard-hero mb-3 text-white">
                <h4 className="mb-1">
                    <i className="fas fa-chalkboard-teacher me-2"></i>
                    Kelas Perkuliahan
                </h4>
                <small className="opacity-75">
                    Manajemen kelas perkuliahan untuk Program Studi {prodi}
                </small>
            </div>

            {/* STATISTIK */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-primary">{totalKelas}</h3>
                        <span className="text-muted small">Total Kelas</span>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-success">{totalAngkatan}</h3>
                        <span className="text-muted small">Angkatan Aktif</span>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-info">{filteredCount}</h3>
                        <span className="text-muted small">Hasil Filter</span>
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
                            className="btn btn-sm btn-success"
                            onClick={exportToExcel}
                        >
                            <i className="fas fa-file-excel me-1"></i>
                            Export Excel
                        </button>
                        <div className="input-group input-group-sm" style={{ width: '250px' }}>
                            <span className="input-group-text">
                                <i className="fas fa-search"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Cari berdasarkan nama kelas, kode MK, atau nama MK..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
                <div className="card-body">
                    <div className="row g-3 align-items-end">
                        <div className="col-md-4">
                            <label className="form-label small fw-bold mb-1">
                                Filter Angkatan
                            </label>
                            <select
                                className="form-select form-select-sm"
                                value={filterAngkatan}
                                onChange={(e) => setFilterAngkatan(e.target.value)}
                            >
                                <option value="">Semua Angkatan</option>
                                {angkatanList.map((a) => (
                                    <option key={a} value={a}>
                                        Angkatan {a}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label small fw-bold mb-1">
                                Filter Per Kelas
                            </label>
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Nama kelas (PAUD A, PAUD B, dll)"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="col-md-4 text-end">
                            <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={resetFilter}
                            >
                                <i className="fas fa-undo me-1"></i>
                                Reset Filter
                            </button>
                        </div>
                    </div>
                    <div className="row mt-3">
                        <div className="col">
                            <small className="text-muted">
                                Menampilkan {filteredCount} dari {totalKelas} kelas
                            </small>
                        </div>
                    </div>
                </div>
            </div>

            {/* FORM TAMBAH KELAS */}
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-white">
                    <h5 className="mb-0">
                        <i className="fas fa-plus-circle me-2 text-primary"></i>
                        Tambah Kelas Baru
                    </h5>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-3">
                                <label className="form-label fw-bold">Program Studi</label>
                                <input className="form-control" value={prodi} readOnly />
                            </div>

                            <div className="col-md-3">
                                <label className="form-label fw-bold">
                                    Angkatan <span className="text-danger">*</span>
                                </label>
                                <select
                                    className="form-select"
                                    required
                                    value={angkatan}
                                    onChange={(e) => setAngkatan(e.target.value)}
                                    disabled={isLoading}
                                >
                                    <option value="">Pilih</option>
                                    {angkatanList.map(y => (
                                        <option key={y} value={y}>
                                            {y}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-3">
                                <label className="form-label fw-bold">
                                    Kelas <span className="text-danger">*</span>
                                </label>
                                <select
                                    className="form-select"
                                    required
                                    value={kelas}
                                    onChange={(e) => setKelas(e.target.value)}
                                    disabled={!angkatan || isLoading || kelasOptions.length === 0}
                                >
                                    <option value="">Pilih</option>
                                    {kelasOptions.map(k => (
                                        <option key={k.value} value={k.label}>
                                            {k.label}
                                        </option>
                                    ))}
                                </select>
                                {!angkatan ? (
                                    <small className="text-muted">Pilih angkatan terlebih dahulu</small>
                                ) : kelasOptions.length === 0 ? (
                                    <small className="text-danger">Tidak ada kelas tersedia untuk angkatan ini</small>
                                ) : null}
                            </div>

                            <div className="col-md-3">
                                <label className="form-label fw-bold">
                                    Kode Mata Kuliah <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    required
                                    placeholder="Kode MK"
                                    value={kodeMataKuliah}
                                    onChange={(e) => setKodeMataKuliah(e.target.value)}
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="col-md-12">
                                <label className="form-label fw-bold">
                                    Nama Mata Kuliah <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    required
                                    placeholder="Nama Mata Kuliah"
                                    value={namaMataKuliah}
                                    onChange={(e) => setNamaMataKuliah(e.target.value)}
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div className="d-flex justify-content-end gap-2 mt-4">
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={resetForm}
                                disabled={isLoading}
                            >
                                <i className="fas fa-times me-1"></i>
                                Reset Form
                            </button>
                            <button 
                                type="submit" 
                                className="btn btn-primary"
                                disabled={isLoading || !angkatan || !kelas || !kodeMataKuliah || !namaMataKuliah}
                            >
                                {isLoading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                                        Menyimpan...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-plus me-1"></i>
                                        Tambah Kelas
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* TABEL KELAS */}
            <div className="card shadow-sm">
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                            <tr>
                                <th width="50">No</th>
                                <th>Kelas</th>
                                <th>Angkatan</th>
                                <th>Kode MK</th>
                                <th>Nama Mata Kuliah</th>
                                <th width="140" className="text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredKelas.length > 0 ? (
                                filteredKelas.map((k, i) => (
                                    <tr key={k.id_kelas}>
                                        <td>{i + 1}</td>
                                        
                                        <td>
                                            <span className="badge bg-info fs-6">
                                                {k.nama_kelas}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="badge bg-success">
                                                <i className="fas fa-calendar-alt me-1"></i>
                                                {k.angkatan}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="badge bg-secondary">
                                                <i className="fas fa-hashtag me-1"></i>
                                                {k.kode_mata_kuliah}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="fw-medium">{k.nama_mata_kuliah}</div>
                                            <small className="text-muted">
                                                <i className="fas fa-user-tie me-1"></i>
                                                Dosen: {user?.nama || '-'}
                                            </small>
                                        </td>

                                        <td className="text-center">
                                            <div className="d-flex gap-1 justify-content-center">
                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => handleEdit(k)}
                                                    title="Edit"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => handleDelete(k.id_kelas, k.nama_kelas)}
                                                    title="Hapus"
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center text-muted py-5">
                                        <i className="fas fa-chalkboard-teacher fa-2x mb-3 d-block"></i>
                                        <div>
                                            {filterAngkatan || search 
                                                ? "Tidak ada kelas yang sesuai dengan filter" 
                                                : "Belum ada kelas yang dibuat"}
                                        </div>
                                        <button 
                                            className="btn btn-sm btn-primary mt-2"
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
            {filteredKelas.length > 0 && (
                <div className="mt-3 d-flex justify-content-between align-items-center">
                    <div>
                        <small className="text-muted">
                            Menampilkan {filteredCount} dari {totalKelas} kelas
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

            <style jsx>{`
                .table-hover tbody tr:hover {
                    background-color: rgba(0, 123, 255, 0.05);
                }
                
                .btn-purple {
                    background-color: #6f42c1 !important;
                    border-color: #6f42c1 !important;
                    color: white !important;
                }
                
                .btn-purple:hover {
                    background-color: #5a32a3 !important;
                    border-color: #5a32a3 !important;
                }
                
                .bg-purple {
                    background-color: #6f42c1 !important;
                }
            `}</style>
        </section>
    )
}