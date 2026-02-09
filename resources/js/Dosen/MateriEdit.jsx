import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";

export default function MateriEdit() {
    const root = document.getElementById("app");
    
    // Parse data dengan aman
    const initialMateriData = JSON.parse(root?.dataset?.materi || "{}");
    const kelasList = JSON.parse(root?.dataset?.kelas || "[]");

    const [form, setForm] = useState({
        judul_materi: initialMateriData.judul_materi || "",
        deskripsi_materi: initialMateriData.deskripsi_materi || "",
        pertemuan: initialMateriData.pertemuan || "",
        id_kelas: initialMateriData.id_kelas || "",
        file_materi: null,
        video_materi: null,
    });

    const [previews, setPreviews] = useState({
        file: initialMateriData.file_materi 
            ? `/storage/${initialMateriData.file_materi}` 
            : null,
        video: initialMateriData.video_materi 
            ? `/storage/${initialMateriData.video_materi}` 
            : null,
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [autoPertemuan, setAutoPertemuan] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

    // Set auto pertemuan if no pertemuan
    useEffect(() => {
        if (!initialMateriData.pertemuan) {
            setAutoPertemuan(true);
        }
    }, [initialMateriData.pertemuan]);

    // Fetch last pertemuan when kelas changes
    useEffect(() => {
        if (form.id_kelas && autoPertemuan) {
            fetchLastPertemuan(form.id_kelas);
        }
    }, [form.id_kelas, autoPertemuan]);

    const fetchLastPertemuan = async (kelasId) => {
        try {
            const response = await fetch(`/dosen/materi/last-pertemuan?kelas=${kelasId}&exclude=${initialMateriData.id_materi}`);
            
            if (!response.ok) {
                throw new Error('Gagal mengambil data pertemuan');
            }
            
            const data = await response.json();
            
            if (data.lastPertemuan !== undefined) {
                const nextPertemuan = data.lastPertemuan ? data.lastPertemuan + 1 : 1;
                setForm(prev => ({
                    ...prev,
                    pertemuan: nextPertemuan.toString()
                }));
            }
        } catch (error) {
            console.error('Error fetching last pertemuan:', error);
            setForm(prev => ({
                ...prev,
                pertemuan: "1"
            }));
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear error
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: null
            }));
        }
    };

    const handleTextareaChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFile = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validasi ukuran file (20MB)
        if (file.size > 20 * 1024 * 1024) {
            Swal.fire({
                title: 'File Terlalu Besar',
                text: 'Ukuran file maksimal 20MB. Silakan pilih file yang lebih kecil.',
                icon: 'error',
                confirmButtonText: 'Mengerti',
                confirmButtonColor: '#dc3545',
                background: '#f8f9fa',
                customClass: {
                    title: 'h5 fw-bold',
                    confirmButton: 'btn btn-sm'
                }
            });
            e.target.value = "";
            return;
        }

        // Validasi tipe file
        const allowedTypes = ['application/pdf', 
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation'];
        
        if (!allowedTypes.includes(file.type)) {
            Swal.fire({
                title: 'Format Tidak Didukung',
                text: 'Hanya format PDF, DOC, DOCX, PPT, PPTX yang diperbolehkan.',
                icon: 'error',
                confirmButtonText: 'Mengerti',
                confirmButtonColor: '#dc3545',
                background: '#f8f9fa',
                customClass: {
                    title: 'h5 fw-bold',
                    confirmButton: 'btn btn-sm'
                }
            });
            e.target.value = "";
            return;
        }

        setForm(prev => ({
            ...prev,
            file_materi: file,
            video_materi: null
        }));

        setPreviews(prev => ({
            ...prev,
            file: URL.createObjectURL(file),
            video: null
        }));

        // Clear video input jika ada
        const videoInput = document.querySelector('input[name="video_materi"]');
        if (videoInput) videoInput.value = "";
    };

    const handleVideo = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validasi ukuran video (100MB)
        if (file.size > 100 * 1024 * 1024) {
            Swal.fire({
                title: 'Video Terlalu Besar',
                text: 'Ukuran video maksimal 100MB. Silakan pilih video yang lebih kecil.',
                icon: 'error',
                confirmButtonText: 'Mengerti',
                confirmButtonColor: '#dc3545',
                background: '#f8f9fa',
                customClass: {
                    title: 'h5 fw-bold',
                    confirmButton: 'btn btn-sm'
                }
            });
            e.target.value = "";
            return;
        }

        // Validasi tipe video
        const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
        
        if (!allowedTypes.includes(file.type)) {
            Swal.fire({
                title: 'Format Video Tidak Didukung',
                text: 'Hanya format MP4, WebM, MOV yang diperbolehkan.',
                icon: 'error',
                confirmButtonText: 'Mengerti',
                confirmButtonColor: '#dc3545',
                background: '#f8f9fa',
                customClass: {
                    title: 'h5 fw-bold',
                    confirmButton: 'btn btn-sm'
                }
            });
            e.target.value = "";
            return;
        }

        setForm(prev => ({
            ...prev,
            video_materi: file,
            file_materi: null
        }));

        setPreviews(prev => ({
            ...prev,
            video: URL.createObjectURL(file),
            file: null
        }));

        // Clear file input jika ada
        const fileInput = document.querySelector('input[name="file_materi"]');
        if (fileInput) fileInput.value = "";
    };

    const toggleAutoPertemuan = () => {
        const newAuto = !autoPertemuan;
        setAutoPertemuan(newAuto);
        
        if (newAuto && form.id_kelas) {
            fetchLastPertemuan(form.id_kelas);
        } else {
            // Reset ke pertemuan asli
            setForm(prev => ({
                ...prev,
                pertemuan: initialMateriData.pertemuan || ""
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validasi
        const validationErrors = {};
        if (!form.judul_materi.trim()) {
            validationErrors.judul_materi = "Judul materi wajib diisi";
        }
        if (!form.id_kelas) {
            validationErrors.id_kelas = "Kelas wajib dipilih";
        }
        
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            Swal.fire({
                title: 'Form Belum Lengkap',
                html: `
                    <div class="text-start">
                        <p class="mb-2">Harap periksa form Anda:</p>
                        <ul class="text-start ps-3 mb-0">
                            ${validationErrors.judul_materi ? `<li class="mb-1">${validationErrors.judul_materi}</li>` : ''}
                            ${validationErrors.id_kelas ? `<li class="mb-1">${validationErrors.id_kelas}</li>` : ''}
                        </ul>
                    </div>
                `,
                icon: 'warning',
                confirmButtonText: 'Baik, saya perbaiki',
                confirmButtonColor: '#ffc107',
                background: '#f8f9fa',
                customClass: {
                    title: 'h5 fw-bold',
                    confirmButton: 'btn btn-sm'
                }
            });
            return;
        }

        setIsSubmitting(true);
        setLoading(true);

        // Show loading alert
        Swal.fire({
            title: 'Menyimpan Perubahan...',
            text: 'Sedang mengupdate materi, harap tunggu sebentar.',
            allowOutsideClick: false,
            showConfirmButton: false,
            didOpen: () => {
                Swal.showLoading();
            },
            customClass: {
                title: 'h5 fw-bold'
            }
        });

        const data = new FormData();
        data.append("_method", "PUT");
        data.append("judul_materi", form.judul_materi);
        data.append("deskripsi_materi", form.deskripsi_materi);
        data.append("id_kelas", form.id_kelas);
        
        // Hanya kirim pertemuan jika tidak auto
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
            const res = await fetch(`/dosen/materi/${initialMateriData.id_materi}`, {
                method: "POST",
                headers: {
                    "X-CSRF-TOKEN": csrf,
                },
                body: data,
            });

            // Parse response
            let result;
            const text = await res.text();
            
            try {
                result = JSON.parse(text);
            } catch (parseError) {
                console.error('Failed to parse JSON:', text);
                throw new Error('Server mengembalikan respon yang tidak valid');
            }

            // Close loading
            Swal.close();

            if (!res.ok) {
                // Handle validation errors from Laravel
                if (result.errors) {
                    const errorMessages = Object.values(result.errors).flat().join(', ');
                    throw new Error(`Validasi gagal: ${errorMessages}`);
                }
                throw new Error(result.message || "Update gagal");
            }

            // Success
            Swal.fire({
                title: 'Berhasil Diupdate!',
                html: `
                    <div class="text-center">
                        <div class="mb-2">
                            <i class="fas fa-check-circle fa-3x text-success"></i>
                        </div>
                        <p class="h6 mb-1 fw-bold">Materi berhasil diperbarui!</p>
                        <p class="text-muted small">Anda akan diarahkan ke halaman materi...</p>
                    </div>
                `,
                icon: 'success',
                timer: 1500,
                timerProgressBar: true,
                showConfirmButton: false,
                background: '#f8f9fa',
                customClass: {
                    title: 'h5 fw-bold'
                },
                willClose: () => {
                    window.location.href = "/dosen/materi";
                }
            });

        } catch (err) {
            console.error('Submit error:', err);
            
            // Close any open alerts
            Swal.close();
            
            Swal.fire({
                title: 'Gagal Menyimpan',
                html: `
                    <div class="text-center">
                        <div class="mb-2">
                            <i class="fas fa-times-circle fa-3x text-danger"></i>
                        </div>
                        <p class="h6 mb-2 fw-bold">${err.message || 'Terjadi kesalahan saat menyimpan perubahan'}</p>
                        <p class="text-muted small">Silakan coba lagi atau periksa koneksi internet Anda.</p>
                    </div>
                `,
                icon: 'error',
                confirmButtonText: 'Coba Lagi',
                confirmButtonColor: '#dc3545',
                background: '#f8f9fa',
                customClass: {
                    title: 'h5 fw-bold',
                    confirmButton: 'btn btn-sm'
                }
            });
        } finally {
            setIsSubmitting(false);
            setLoading(false);
        }
    };

    const confirmCancel = () => {
        Swal.fire({
            title: 'Batalkan Perubahan?',
            html: `
                <div class="text-center">
                    <div class="mb-2">
                        <i class="fas fa-exclamation-triangle fa-2x text-warning"></i>
                    </div>
                    <p class="h6 mb-1 fw-bold">Semua perubahan yang belum disimpan akan hilang!</p>
                    <p class="text-muted small">Apakah Anda yakin ingin meninggalkan halaman ini?</p>
                </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, Batalkan',
            cancelButtonText: 'Lanjutkan Edit',
            confirmButtonColor: '#dc3545',
            cancelButtonColor: '#6c757d',
            reverseButtons: true,
            background: '#f8f9fa',
            customClass: {
                title: 'h5 fw-bold',
                confirmButton: 'btn btn-sm',
                cancelButton: 'btn btn-sm'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = '/dosen/materi';
            }
        });
    };

    // Cleanup preview URLs
    useEffect(() => {
        return () => {
            if (previews.file && previews.file.startsWith('blob:')) {
                URL.revokeObjectURL(previews.file);
            }
            if (previews.video && previews.video.startsWith('blob:')) {
                URL.revokeObjectURL(previews.video);
            }
        };
    }, [previews]);

    return (
        <div className="content-area">
            {/* HEADER */}
            <div className="dashboard-hero mb-4">
                <div className="d-flex justify-content-between align-items-center">
                    <div>
                        <h4 className="mb-1">
                            <i className="fas fa-edit me-2"></i>Edit Materi
                        </h4>
                        <small className="opacity-75">
                            Perbarui informasi materi perkuliahan
                        </small>
                    </div>
                    <button 
                        type="button"
                        className="btn btn-sm btn-outline-light"
                        onClick={confirmCancel}
                    >
                        <i className="fas fa-arrow-left me-1"></i> Kembali
                    </button>
                </div>
            </div>

            {/* INFORMASI MATERI SAAT INI */}
            {initialMateriData.id_materi && (
                <div className="card shadow-sm mb-4">
                    <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
                        <h5 className="mb-0 fs-6">
                            <i className="fas fa-info-circle me-2 text-primary"></i>
                            Informasi Materi Saat Ini
                        </h5>
                        <span className="badge bg-primary">ID: {initialMateriData.id_materi}</span>
                    </div>
                    <div className="card-body p-3">
                        <div className="row g-3">
                            <div className="col-md-4">
                                <small className="text-muted d-block">Judul</small>
                                <p className="mb-0 fw-medium fs-6">{initialMateriData.judul_materi}</p>
                            </div>
                            <div className="col-md-2">
                                <small className="text-muted d-block">Pertemuan</small>
                                <div>
                                    {initialMateriData.pertemuan ? (
                                        <span className="badge bg-success fs-6">
                                            <i className="fas fa-calendar-check me-1"></i>
                                            Pertemuan {initialMateriData.pertemuan.toString().padStart(2, '0')}
                                        </span>
                                    ) : (
                                        <span className="text-muted fs-6">
                                            <i className="fas fa-times-circle me-1"></i> Belum diatur
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="col-md-3">
                                <small className="text-muted d-block">Kelas</small>
                                <p className="mb-0 fw-medium fs-6">{initialMateriData.kelas?.nama_kelas || '-'}</p>
                            </div>
                            <div className="col-md-3">
                                <small className="text-muted d-block">Jenis</small>
                                <div>
                                    {initialMateriData.file_materi ? (
                                        <span className="badge bg-danger fs-6">
                                            <i className="fas fa-file-pdf me-1"></i>Dokumen
                                        </span>
                                    ) : initialMateriData.video_materi ? (
                                        <span className="badge bg-primary fs-6">
                                            <i className="fas fa-video me-1"></i>Video
                                        </span>
                                    ) : (
                                        <span className="badge bg-secondary fs-6">
                                            <i className="fas fa-font me-1"></i>Teks
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        {initialMateriData.deskripsi_materi && (
                            <div className="mt-3 pt-3 border-top">
                                <small className="text-muted d-block">Deskripsi</small>
                                <p className="mb-0 fs-6">
                                    <i className="fas fa-quote-left me-1 text-muted"></i>
                                    {initialMateriData.deskripsi_materi.length > 100 
                                        ? initialMateriData.deskripsi_materi.substring(0, 100) + '...'
                                        : initialMateriData.deskripsi_materi}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* FORM EDIT */}
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-white py-3">
                    <h5 className="mb-0 fs-6">
                        <i className="fas fa-edit me-2 text-primary"></i>
                        Form Edit Materi
                    </h5>
                </div>
                <div className="card-body p-4">
                    <form onSubmit={handleSubmit}>
                        {/* JUDUL MATERI */}
                        <div className="mb-3">
                            <label className="form-label fw-bold fs-6 mb-2">
                                Judul Materi <span className="text-danger">*</span>
                            </label>
                            <input
                                type="text"
                                className={`form-control form-control-sm ${errors.judul_materi ? 'is-invalid' : ''}`}
                                name="judul_materi"
                                value={form.judul_materi}
                                onChange={handleChange}
                                placeholder="Contoh: Pengenalan Algoritma dan Pemrograman"
                                required
                                disabled={isSubmitting}
                            />
                            {errors.judul_materi && (
                                <div className="invalid-feedback d-flex align-items-center fs-6">
                                    <i className="fas fa-exclamation-circle me-2"></i>
                                    {errors.judul_materi}
                                </div>
                            )}
                        </div>

                        {/* DESKRIPSI MATERI */}
                        <div className="mb-3">
                            <label className="form-label fw-bold fs-6 mb-2">
                                Deskripsi Materi
                            </label>
                            <textarea
                                className="form-control form-control-sm"
                                name="deskripsi_materi"
                                value={form.deskripsi_materi}
                                onChange={handleTextareaChange}
                                placeholder="Jelaskan secara detail tentang materi ini..."
                                rows="3"
                                disabled={isSubmitting}
                            />
                            <small className="text-muted fs-6">
                                <i className="fas fa-info-circle me-1"></i>
                                Berikan penjelasan yang membantu mahasiswa memahami materi
                            </small>
                        </div>

                        {/* KELAS DAN PERTEMUAN */}
                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label className="form-label fw-bold fs-6 mb-2">
                                    Kelas <span className="text-danger">*</span>
                                </label>
                                <select
                                    className={`form-select form-select-sm ${errors.id_kelas ? 'is-invalid' : ''}`}
                                    name="id_kelas"
                                    value={form.id_kelas}
                                    onChange={handleChange}
                                    required
                                    disabled={isSubmitting}
                                >
                                    <option value="">-- Pilih Kelas --</option>
                                    {kelasList.map((k) => (
                                        <option key={k.id_kelas} value={k.id_kelas}>
                                            {k.nama_kelas} (Angkatan {k.angkatan}) | 
                                            {k.kode_mata_kuliah ? ` ${k.kode_mata_kuliah}` : ''}
                                            {k.nama_mata_kuliah ? ` - ${k.nama_mata_kuliah}` : ''}
                                        </option>
                                    ))}
                                </select>
                                {errors.id_kelas && (
                                    <div className="invalid-feedback d-flex align-items-center fs-6">
                                        <i className="fas fa-exclamation-circle me-2"></i>
                                        {errors.id_kelas}
                                    </div>
                                )}
                            </div>

                            <div className="col-md-6">
                                <label className="form-label fw-bold fs-6 mb-2">
                                    Pertemuan Ke-
                                </label>
                                <div className="input-group input-group-sm">
                                    <input
                                        type="number"
                                        className="form-control"
                                        name="pertemuan"
                                        value={form.pertemuan}
                                        onChange={handleChange}
                                        placeholder="Contoh: 1, 2, 3..."
                                        min="1"
                                        max="99"
                                        disabled={autoPertemuan || isSubmitting}
                                    />
                                    <div className="input-group-text">
                                        <div className="form-check form-switch mb-0">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id="autoPertemuan"
                                                checked={autoPertemuan}
                                                onChange={toggleAutoPertemuan}
                                                disabled={isSubmitting}
                                            />
                                            <label 
                                                className="form-check-label small ms-2" 
                                                htmlFor="autoPertemuan"
                                            >
                                                Auto
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <small className="text-muted fs-6">
                                    <i className="fas fa-info-circle me-1"></i>
                                    {autoPertemuan 
                                        ? `Sistem akan menentukan pertemuan ke-${form.pertemuan} secara otomatis`
                                        : "Isi nomor pertemuan secara manual (1-99)"
                                    }
                                </small>
                            </div>
                        </div>

                        {/* FILE UPLOAD SECTION */}
                        <div className="card border mb-4">
                            <div className="card-header bg-light py-2">
                                <h6 className="mb-0 fs-6">
                                    <i className="fas fa-paperclip me-2"></i>
                                    File Materi
                                </h6>
                            </div>
                            <div className="card-body p-3">
                                {/* File PDF/DOC saat ini */}
                                {previews.file && !previews.file.startsWith('blob:') && (
                                    <div className="mb-3">
                                        <label className="form-label fw-bold fs-6 mb-2 text-info">
                                            <i className="fas fa-file me-1"></i>
                                            File Saat Ini
                                        </label>
                                        <div className="alert alert-info p-2">
                                            <div className="d-flex align-items-center justify-content-between">
                                                <div className="d-flex align-items-center">
                                                    <i className="fas fa-file-pdf text-danger fa-lg me-2"></i>
                                                    <div>
                                                        <a 
                                                            href={previews.file} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="fw-bold text-decoration-none fs-6"
                                                        >
                                                            {previews.file.split('/').pop()}
                                                        </a>
                                                        <small className="d-block text-muted fs-6">
                                                            <i className="fas fa-external-link-alt me-1"></i>
                                                            Klik untuk melihat file saat ini
                                                        </small>
                                                    </div>
                                                </div>
                                                <span className="badge bg-info fs-6">
                                                    <i className="fas fa-check me-1"></i>
                                                    Sudah ada
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Upload File Baru */}
                                <div className="mb-3">
                                    <label className="form-label fw-bold fs-6 mb-2">
                                        <i className="fas fa-upload me-1"></i>
                                        Upload File Baru (PDF/DOC/PPT)
                                    </label>
                                    <input
                                        type="file"
                                        className="form-control form-control-sm"
                                        name="file_materi"
                                        accept=".pdf,.ppt,.pptx,.doc,.docx"
                                        onChange={handleFile}
                                        disabled={isSubmitting || form.video_materi || (previews.video && !previews.video.startsWith('blob:'))}
                                    />
                                    <small className="text-muted fs-6">
                                        <i className="fas fa-info-circle me-1"></i>
                                        Maksimal 20MB. Format: PDF, PPT, DOC. File akan mengganti yang lama.
                                    </small>
                                    {previews.file && previews.file.startsWith('blob:') && (
                                        <div className="alert alert-success mt-2 py-2">
                                            <i className="fas fa-check-circle me-2 text-success"></i>
                                            <span className="fw-bold text-success fs-6">File baru siap diupload:</span>
                                            <small className="d-block text-muted fs-6">
                                                {form.file_materi?.name}
                                            </small>
                                        </div>
                                    )}
                                </div>

                                {/* Video saat ini */}
                                {previews.video && !previews.video.startsWith('blob:') && (
                                    <div className="mb-3">
                                        <label className="form-label fw-bold fs-6 mb-2 text-info">
                                            <i className="fas fa-video me-1"></i>
                                            Video Saat Ini
                                        </label>
                                        <div className="alert alert-info p-2">
                                            <div className="d-flex align-items-center justify-content-between mb-2">
                                                <div className="d-flex align-items-center">
                                                    <i className="fas fa-video text-primary fa-lg me-2"></i>
                                                    <div>
                                                        <p className="mb-0 fw-bold fs-6">Video Materi</p>
                                                        <small className="text-muted fs-6">
                                                            {previews.video.split('/').pop()}
                                                        </small>
                                                    </div>
                                                </div>
                                                <span className="badge bg-info fs-6">
                                                    <i className="fas fa-check me-1"></i>
                                                    Sudah ada
                                                </span>
                                            </div>
                                            <video
                                                src={previews.video}
                                                controls
                                                className="w-100 rounded"
                                                style={{ maxHeight: "150px" }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Upload Video Baru */}
                                <div className="mb-3">
                                    <label className="form-label fw-bold fs-6 mb-2">
                                        <i className="fas fa-video me-1"></i>
                                        Upload Video Baru
                                    </label>
                                    <input
                                        type="file"
                                        className="form-control form-control-sm"
                                        name="video_materi"
                                        accept="video/mp4,video/webm,video/mov,video/avi"
                                        onChange={handleVideo}
                                        disabled={isSubmitting || form.file_materi || (previews.file && !previews.file.startsWith('blob:'))}
                                    />
                                    <small className="text-muted fs-6">
                                        <i className="fas fa-info-circle me-1"></i>
                                        Maksimal 100MB. Format: MP4, WebM, MOV, AVI. Video akan mengganti yang lama.
                                    </small>
                                    {previews.video && previews.video.startsWith('blob:') && (
                                        <div className="alert alert-success mt-2 py-2">
                                            <i className="fas fa-check-circle me-2 text-success"></i>
                                            <span className="fw-bold text-success fs-6">Video baru siap diupload:</span>
                                            <small className="d-block text-muted fs-6">
                                                {form.video_materi?.name}
                                            </small>
                                        </div>
                                    )}
                                </div>

                                {/* Informasi */}
                                <div className="alert alert-warning mt-3 p-2">
                                    <i className="fas fa-exclamation-triangle me-2 text-warning"></i>
                                    <strong className="text-warning fs-6">Perhatian:</strong>
                                    <ul className="mb-0 mt-1 ps-3">
                                        <li className="fs-6">Hanya pilih satu antara file atau video</li>
                                        <li className="fs-6">Upload file/video baru akan menggantikan yang lama</li>
                                        <li className="fs-6">Pastikan ukuran file sesuai batas yang ditentukan</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* TOMBOL AKSI */}
                        <div className="d-flex justify-content-between pt-3 border-top">
                            <div>
                                <button 
                                    type="submit" 
                                    className="btn btn-primary btn-sm px-3"
                                    disabled={isSubmitting || !form.judul_materi || !form.id_kelas}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-save me-1"></i>
                                            Update Materi
                                        </>
                                    )}
                                </button>
                            </div>
                            
                            <div className="d-flex gap-2">
                                <button 
                                    type="button" 
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={confirmCancel}
                                    disabled={isSubmitting}
                                >
                                    <i className="fas fa-times me-1"></i>
                                    Batal
                                </button>
                                
                                <button 
                                    type="button" 
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={() => window.location.href = '/dosen/materi'}
                                >
                                    <i className="fas fa-list me-1"></i>
                                    Lihat Daftar
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {/* STYLE */}
            <style jsx>{`
                .content-area {
                    min-height: calc(100vh - 70px);
                    background-color: #f8f9fa;
                    padding: 20px;
                }
                
                .dashboard-hero {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 1.25rem;
                    border-radius: 10px;
                }
                
                .form-control, .form-select {
                    font-size: 0.875rem;
                }
                
                .form-label {
                    font-size: 0.875rem;
                }
                
                .btn {
                    font-size: 0.875rem;
                }
                
                .btn-sm {
                    padding: 0.25rem 0.75rem;
                }
                
                .card {
                    border: 1px solid rgba(0,0,0,.125);
                    border-radius: 8px;
                }
                
                .card-header {
                    border-bottom: 1px solid rgba(0,0,0,.125);
                }
                
                .badge {
                    font-size: 0.75rem;
                    font-weight: 500;
                    padding: 0.25rem 0.5rem;
                }
                
                .alert {
                    font-size: 0.875rem;
                    padding: 0.5rem 0.75rem;
                }
                
                .fs-6 {
                    font-size: 0.875rem !important;
                }
                
                .small {
                    font-size: 0.8125rem;
                }
                
                .btn-primary {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border: none;
                }
                
                .btn-primary:hover:not(:disabled) {
                    background: linear-gradient(135deg, #5a6fd8 0%, #6a4192 100%);
                    transform: translateY(-1px);
                }
                
                .btn-primary:disabled {
                    background: #adb5bd;
                    cursor: not-allowed;
                }
                
                .input-group-text {
                    background-color: #f8f9fa;
                    font-size: 0.875rem;
                }
                
                .form-check-input {
                    width: 2em;
                    height: 1em;
                }
                
                .form-switch .form-check-input {
                    width: 2.5em;
                }
            `}</style>
        </div>
    );
}