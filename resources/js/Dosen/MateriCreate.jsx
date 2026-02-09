import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";

export default function MateriCreate() {
    const root = document.getElementById("app");
    const kelasList = JSON.parse(root.dataset.kelas || "[]");

    const [form, setForm] = useState({
        judul_materi: "",
        deskripsi_materi: "",
        pertemuan: "",
        id_kelas: "",
        file_materi: null,
        video_materi: null,
    });

    const [videoPreview, setVideoPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [autoPertemuan, setAutoPertemuan] = useState(false);

    /* ================= GET LAST PERTEMUAN ================= */
    useEffect(() => {
        if (form.id_kelas) {
            // Ambil pertemuan terakhir untuk kelas ini
            fetch(`/dosen/materi/last-pertemuan?kelas=${form.id_kelas}`)
                .then(res => res.json())
                .then(data => {
                    if (data.lastPertemuan && autoPertemuan) {
                        setForm(prev => ({
                            ...prev,
                            pertemuan: (data.lastPertemuan + 1).toString()
                        }));
                    }
                });
        }
    }, [form.id_kelas, autoPertemuan]);

    /* ================= HANDLE CHANGE ================= */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({
            ...form,
            [name]: value,
        });
    };

    const handleFile = (e) => {
        const file = e.target.files[0];
        setForm({
            ...form,
            file_materi: file,
            video_materi: null,
        });
        setVideoPreview(null);
    };

    const handleVideo = (e) => {
        const file = e.target.files[0];
        setForm({
            ...form,
            video_materi: file,
            file_materi: null,
        });
        setVideoPreview(URL.createObjectURL(file));
    };

    /* ================= TOGGLE AUTO PERTEMUAN ================= */
    const toggleAutoPertemuan = () => {
        const newAuto = !autoPertemuan;
        setAutoPertemuan(newAuto);
        
        if (newAuto && form.id_kelas) {
            // Ambil pertemuan terakhir
            fetch(`/dosen/materi/last-pertemuan?kelas=${form.id_kelas}`)
                .then(res => res.json())
                .then(data => {
                    setForm(prev => ({
                        ...prev,
                        pertemuan: data.lastPertemuan 
                            ? (data.lastPertemuan + 1).toString() 
                            : "1"
                    }));
                });
        }
    };

    /* ================= HANDLE SUBMIT ================= */
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.judul_materi || !form.id_kelas) {
            Swal.fire("Gagal", "Judul dan Kelas wajib diisi", "warning");
            return;
        }

        if (!form.file_materi && !form.video_materi) {
            Swal.fire("Gagal", "Upload PDF atau Video", "warning");
            return;
        }

        setLoading(true);

        const data = new FormData();
        data.append("judul_materi", form.judul_materi);
        data.append("deskripsi_materi", form.deskripsi_materi);
        data.append("id_kelas", form.id_kelas);
        
        // Hanya append pertemuan jika diisi manual
        if (!autoPertemuan && form.pertemuan) {
            data.append("pertemuan", form.pertemuan);
        }

        if (form.file_materi) {
            data.append("file_materi", form.file_materi);
        }
        if (form.video_materi) {
            data.append("video_materi", form.video_materi);
        }

        try {
            const res = await fetch("/dosen/materi", {
                method: "POST",
                headers: {
                    "X-CSRF-TOKEN": document.querySelector(
                        'meta[name="csrf-token"]'
                    ).getAttribute("content"),
                },
                body: data,
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Upload gagal");
            }

            Swal.fire("Berhasil", "Materi berhasil ditambahkan", "success")
                .then(() => (window.location.href = "/dosen/materi"));
        } catch (err) {
            Swal.fire("Error", err.message, "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="content-area">
            <div className="dashboard-hero mb-4">
                <h3 className="fw-bold">
                    <i className="fas fa-book me-2"></i> Tambah Materi Baru
                </h3>
            </div>

            <div className="card p-4 shadow-sm">
                <form onSubmit={handleSubmit}>
                    {/* JUDUL */}
                    <div className="mb-3">
                        <label className="form-label fw-bold">
                            Judul Materi <span className="text-danger">*</span>
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            name="judul_materi"
                            value={form.judul_materi}
                            onChange={handleChange}
                            placeholder="Contoh: Pengenalan Algoritma"
                            required
                        />
                    </div>

                    {/* DESKRIPSI */}
                    <div className="mb-3">
                        <label className="form-label fw-bold">
                            Deskripsi Materi
                        </label>
                        <textarea
                            className="form-control"
                            name="deskripsi_materi"
                            value={form.deskripsi_materi}
                            onChange={handleChange}
                            placeholder="Deskripsi singkat tentang materi..."
                            rows="3"
                        />
                        <small className="text-muted">
                            Opsional: Berikan penjelasan singkat tentang materi ini
                        </small>
                    </div>

                    {/* KELAS */}
                    <div className="mb-3">
                        <label className="form-label fw-bold">
                            Pilih Kelas <span className="text-danger">*</span>
                        </label>
                        <select
                            className="form-select"
                            name="id_kelas"
                            value={form.id_kelas}
                            onChange={handleChange}
                            required
                        >
                            <option value="">-- Pilih Kelas --</option>
                            {kelasList.map((k) => (
                                <option key={k.id_kelas} value={k.id_kelas}>
                                    {k.nama_kelas} ({k.angkatan}) | {k.kode_mata_kuliah} - {k.nama_mata_kuliah}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* PERTEMUAN */}
                    <div className="mb-3">
                        <label className="form-label fw-bold">
                            Pertemuan Ke-
                        </label>
                        <div className="row">
                            <div className="col-md-6">
                                <input
                                    type="number"
                                    className="form-control"
                                    name="pertemuan"
                                    value={form.pertemuan}
                                    onChange={handleChange}
                                    placeholder="Contoh: 1, 2, 3..."
                                    min="1"
                                    max="99"
                                    disabled={autoPertemuan}
                                />
                            </div>
                            <div className="col-md-6">
                                <div className="form-check mt-2">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id="autoPertemuan"
                                        checked={autoPertemuan}
                                        onChange={toggleAutoPertemuan}
                                    />
                                    <label className="form-check-label" htmlFor="autoPertemuan">
                                        Auto-generate (Pertemuan terakhir + 1)
                                    </label>
                                </div>
                            </div>
                        </div>
                        <small className="text-muted">
                            {autoPertemuan 
                                ? `Sistem akan otomatis menentukan pertemuan ke-${form.pertemuan}`
                                : "Isi secara manual atau centang untuk auto-generate"
                            }
                        </small>
                    </div>

                    <hr />

                    {/* UPLOAD SECTION */}
                    <div className="row">
                        <div className="col-md-6">
                            {/* FILE UPLOAD */}
                            <div className="mb-3">
                                <label className="form-label fw-bold">
                                    <i className="fas fa-file-pdf me-2"></i>
                                    Upload File (PDF/PPT/DOC)
                                </label>
                                <input
                                    type="file"
                                    className="form-control"
                                    accept=".pdf,.ppt,.pptx,.doc,.docx"
                                    onChange={handleFile}
                                    disabled={form.video_materi}
                                />
                                <div className="mt-2">
                                    {form.file_materi && (
                                        <div className="alert alert-success py-1">
                                            <i className="fas fa-check-circle me-2"></i>
                                            File dipilih: {form.file_materi.name}
                                            <button 
                                                type="button" 
                                                className="btn btn-sm btn-outline-danger ms-2"
                                                onClick={() => setForm(prev => ({...prev, file_materi: null}))}
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-md-6">
                            {/* VIDEO UPLOAD */}
                            <div className="mb-3">
                                <label className="form-label fw-bold">
                                    <i className="fas fa-video me-2"></i>
                                    Upload Video
                                </label>
                                <input
                                    type="file"
                                    className="form-control"
                                    accept="video/*"
                                    onChange={handleVideo}
                                    disabled={form.file_materi}
                                />
                                <div className="mt-2">
                                    {form.video_materi && (
                                        <div className="alert alert-success py-1">
                                            <i className="fas fa-check-circle me-2"></i>
                                            Video dipilih: {form.video_materi.name}
                                            <button 
                                                type="button" 
                                                className="btn btn-sm btn-outline-danger ms-2"
                                                onClick={() => {
                                                    setForm(prev => ({...prev, video_materi: null}));
                                                    setVideoPreview(null);
                                                }}
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* PREVIEW VIDEO */}
                    {videoPreview && (
                        <div className="mb-4">
                            <label className="form-label fw-bold">
                                <i className="fas fa-play-circle me-2"></i>
                                Preview Video
                            </label>
                            <div className="ratio ratio-16x9">
                                <video src={videoPreview} controls className="rounded border" />
                            </div>
                        </div>
                    )}

                    {/* VALIDATION INFO */}
                    <div className="alert alert-info mb-4">
                        <i className="fas fa-info-circle me-2"></i>
                        <strong>Perhatian:</strong> Hanya pilih satu antara File atau Video. 
                        Pilih salah satu atau sistem akan menggunakan yang terakhir diupload.
                    </div>

                    {/* BUTTONS */}
                    <div className="d-flex justify-content-between">
                        <button 
                            type="button" 
                            className="btn btn-outline-secondary"
                            onClick={() => window.location.href = "/dosen/materi"}
                        >
                            <i className="fas fa-arrow-left me-2"></i>
                            Kembali
                        </button>
                        <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={loading || (!form.file_materi && !form.video_materi)}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-save me-2"></i>
                                    Simpan Materi
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}