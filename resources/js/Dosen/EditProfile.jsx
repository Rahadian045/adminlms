import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";

export default function EditProfile() {
    const [formData, setFormData] = useState({
        nama_dosen: "",
        nip: "",
        prodi: "",
        foto: ""
    });
    
    const [passwordData, setPasswordData] = useState({
        current_password: "",
        new_password: "",
        new_password_confirmation: ""
    });
    
    const [previewImage, setPreviewImage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;

    // Load user data dari dataset
    useEffect(() => {
        const app = document.getElementById("app");
        if (app && app.dataset.user) {
            const userData = JSON.parse(app.dataset.user);
            console.log("📋 User data loaded:", userData);
            
            setFormData({
                nama_dosen: userData.nama_dosen || userData.nama || "",
                nip: userData.nip || "",
                prodi: userData.prodi || "",
                foto: userData.foto || ""
            });
            
            // Set preview image dengan handle yang benar
            if (userData.foto) {
                let fotoPath = userData.foto;
                // Jika foto sudah berupa full URL atau path lengkap
                if (fotoPath.startsWith('http') || fotoPath.startsWith('/')) {
                    setPreviewImage(fotoPath);
                } else if (fotoPath.includes('storage/')) {
                    setPreviewImage(fotoPath);
                } else {
                    // Jika hanya nama file, tambahkan path storage
                    setPreviewImage(`/storage/${fotoPath}`);
                }
            } else {
                setPreviewImage('/images/default-avatar.png');
            }
        }
    }, []);

    // Handle change for profile form
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear error when typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: null
            }));
        }
    };

    // Handle change for password form
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle image upload
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validasi file
            const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
            if (!validTypes.includes(file.type)) {
                Swal.fire({
                    icon: 'error',
                    title: 'Format tidak didukung',
                    text: 'Hanya file JPG, PNG, atau GIF yang diperbolehkan',
                    confirmButtonColor: '#7b2cbf'
                });
                return;
            }
            
            if (file.size > 2 * 1024 * 1024) { // 2MB
                Swal.fire({
                    icon: 'error',
                    title: 'File terlalu besar',
                    text: 'Ukuran maksimal file adalah 2MB',
                    confirmButtonColor: '#7b2cbf'
                });
                return;
            }
            
            // Set preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result);
            };
            reader.readAsDataURL(file);
            
            // Update form data
            setFormData(prev => ({
                ...prev,
                foto: file
            }));
            
            Swal.fire({
                icon: 'success',
                title: 'Foto diupload!',
                text: 'Foto berhasil dipilih. Klik "Simpan Perubahan" untuk menyimpan.',
                timer: 2000,
                showConfirmButton: false,
                background: '#f8f9fa'
            });
        }
    };

    // Remove profile image
    const removeProfileImage = () => {
        Swal.fire({
            title: 'Hapus Foto?',
            text: "Foto profil akan dihapus dan diganti dengan gambar default",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#7b2cbf',
            confirmButtonText: 'Ya, hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                setPreviewImage('/images/default-avatar.png');
                setFormData(prev => ({
                    ...prev,
                    foto: null
                }));
                
                Swal.fire({
                    title: 'Dihapus!',
                    text: 'Foto profil telah dihapus.',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
        });
    };

    // Fungsi untuk refresh data user - DIPERBAIKI
    const refreshUserData = async () => {
        try {
            console.log("🔄 Refreshing user data...");
            const response = await fetch('/dosen/profile-data');
            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    const userData = result.data;
                    console.log("✅ User data refreshed:", userData);
                    
                    // Update form data
                    setFormData({
                        nama_dosen: userData.nama_dosen || "",
                        nip: userData.nip || "",
                        prodi: userData.prodi || "",
                        foto: userData.foto || ""
                    });
                    
                    // PERBAIKAN: Handle foto path dengan benar
                    if (userData.foto) {
                        let fotoPath = userData.foto;
                        // Jika backend mengembalikan full URL
                        if (fotoPath.startsWith('http') || fotoPath.startsWith('/storage/')) {
                            setPreviewImage(fotoPath);
                        } else if (fotoPath.startsWith('/')) {
                            setPreviewImage(fotoPath);
                        } else {
                            setPreviewImage(`/storage/${fotoPath}`);
                        }
                    } else {
                        setPreviewImage('/images/default-avatar.png');
                    }
                    
                    // Update dataset untuk komponen lain dengan path yang benar
                    const app = document.getElementById("app");
                    if (app) {
                        const currentData = JSON.parse(app.dataset.user || '{}');
                        
                        // Simpan path foto yang benar
                        let fotoPathForDataset = '';
                        if (userData.foto) {
                            if (userData.foto.startsWith('http') || userData.foto.startsWith('/')) {
                                fotoPathForDataset = userData.foto;
                            } else {
                                fotoPathForDataset = userData.foto; // Simpan nama file saja
                            }
                        }
                        
                        const updatedUser = {
                            ...currentData,
                            nama_dosen: userData.nama_dosen,
                            nip: userData.nip,
                            prodi: userData.prodi,
                            foto: fotoPathForDataset
                        };
                        
                        app.dataset.user = JSON.stringify(updatedUser);
                        console.log("📝 Dataset updated:", updatedUser);
                        
                        // Dispatch event untuk memberitahu komponen lain tentang update
                        const event = new CustomEvent('userProfileUpdated', { 
                            detail: updatedUser 
                        });
                        window.dispatchEvent(event);
                    }
                }
            }
        } catch (error) {
            console.error('❌ Error refreshing user data:', error);
        }
    };

    // Handle update profile
    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setErrors({});
        
        try {
            console.log("📤 Sending profile data:", {
                nama_dosen: formData.nama_dosen,
                nip: formData.nip,
                prodi: formData.prodi,
                foto: formData.foto instanceof File ? 'File uploaded' : 'No file change'
            });
            
            const formDataToSend = new FormData();
            formDataToSend.append('_token', csrfToken);
            formDataToSend.append('nama_dosen', formData.nama_dosen);
            formDataToSend.append('nip', formData.nip);
            formDataToSend.append('prodi', formData.prodi);
            
            // PERBAIKAN: Handle file upload dengan benar
            if (formData.foto instanceof File) {
                formDataToSend.append('foto', formData.foto);
            } else if (formData.foto === null) {
                // Kirim tanda bahwa foto ingin dihapus
                formDataToSend.append('remove_foto', 'true');
            }
            // Jika formData.foto adalah string (path existing), tidak perlu append apa-apa
            
            const response = await fetch('/dosen/profile', {
                method: 'POST',
                body: formDataToSend,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json'
                }
            });
            
            const result = await response.json();
            console.log("📥 Response from server:", result);
            
            if (response.ok) {
                // Refresh data user
                await refreshUserData();
                
                Swal.fire({
                    title: 'Berhasil!',
                    text: result.message || 'Profil berhasil diperbarui',
                    icon: 'success',
                    confirmButtonColor: '#7b2cbf',
                    showCancelButton: false,
                    confirmButtonText: 'OK',
                    background: '#f8f9fa',
                    willClose: () => {
                        // Dispatch global event untuk refresh semua komponen
                        window.dispatchEvent(new Event('profileUpdated'));
                        
                        // Jika ada komponen header/sidebar yang perlu refresh
                        if (window.refreshHeaderProfile) {
                            window.refreshHeaderProfile();
                        }
                    }
                }).then((result) => {
                    if (result.isConfirmed) {
                        // Untuk memastikan semua komponen terupdate, reload halaman
                        window.location.reload();
                    }
                });
            } else {
                if (result.errors) {
                    setErrors(result.errors);
                    console.error("❌ Validation errors:", result.errors);
                }
                Swal.fire({
                    title: 'Gagal!',
                    text: result.message || 'Gagal memperbarui profil',
                    icon: 'error',
                    confirmButtonColor: '#7b2cbf'
                });
            }
        } catch (error) {
            console.error('❌ Update profile error:', error);
            Swal.fire({
                title: 'Error!',
                text: 'Terjadi kesalahan saat memperbarui profil',
                icon: 'error',
                confirmButtonColor: '#7b2cbf'
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Get image preview URL - DIPERBAIKI
    const getImagePreview = () => {
        if (!previewImage || previewImage === 'null' || previewImage === '') {
            return '/images/default-avatar.png';
        }
        
        // Jika sudah blob atau data URL
        if (previewImage.startsWith('blob:') || previewImage.startsWith('data:')) {
            return previewImage;
        }
        
        // Jika sudah full URL
        if (previewImage.startsWith('http')) {
            return previewImage;
        }
        
        // Jika sudah path lengkap
        if (previewImage.startsWith('/storage/') || previewImage.startsWith('/images/')) {
            return previewImage;
        }
        
        // Jika hanya nama file
        if (previewImage.startsWith('/')) {
            return previewImage;
        }
        
        // Default: tambahkan storage path
        return `/storage/${previewImage}`;
    };

    // Handle cancel button
    const handleCancel = () => {
        Swal.fire({
            title: 'Batalkan perubahan?',
            text: "Perubahan yang belum disimpan akan hilang",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#7b2cbf',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Ya, kembali',
            cancelButtonText: 'Lanjut edit'
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = '/dosen/dashboard';
            }
        });
    };

    // Handle change password
    const handleChangePassword = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        
        try {
            console.log("🔑 Changing password...");
            
            const response = await fetch('/dosen/profile/change-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(passwordData)
            });
            
            const result = await response.json();
            console.log("🔑 Password change response:", result);
            
            if (response.ok) {
                Swal.fire({
                    title: 'Berhasil!',
                    text: result.message || 'Password berhasil diubah',
                    icon: 'success',
                    confirmButtonColor: '#7b2cbf',
                    timer: 2000,
                    showConfirmButton: false
                }).then(() => {
                    setPasswordData({
                        current_password: "",
                        new_password: "",
                        new_password_confirmation: ""
                    });
                });
            } else {
                Swal.fire({
                    title: 'Gagal!',
                    text: result.message || 'Gagal mengubah password',
                    icon: 'error',
                    confirmButtonColor: '#7b2cbf'
                });
            }
        } catch (error) {
            console.error('❌ Change password error:', error);
            Swal.fire({
                title: 'Error!',
                text: 'Terjadi kesalahan saat mengubah password',
                icon: 'error',
                confirmButtonColor: '#7b2cbf'
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container-fluid py-4">
            {/* Header dengan tombol kembali */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h2 className="h3 mb-1">
                                <i className="fas fa-user-edit me-2" style={{ color: '#7b2cbf' }}></i>Edit Profil Dosen
                            </h2>
                            <p className="text-muted mb-0">
                                Perbarui informasi pribadi dan keamanan akun Anda
                            </p>
                        </div>
                        <button
                            className="btn btn-outline-primary"
                            onClick={() => window.location.href = '/dosen/dashboard'}
                        >
                            <i className="fas fa-arrow-left me-2"></i>Kembali ke Dashboard
                        </button>
                    </div>
                </div>
            </div>

            <div className="row">
                {/* Kolom Kiri - Edit Profil */}
                <div className="col-lg-8 mb-4">
                    <div className="card shadow-sm border-0">
                        <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">
                                <i className="fas fa-user-cog me-2" style={{ color: '#7b2cbf' }}></i>Informasi Profil
                            </h5>
                            <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={handleCancel}
                            >
                                <i className="fas fa-times me-1"></i>Batal
                            </button>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleUpdateProfile} encType="multipart/form-data">
                                {/* Foto Profil */}
                                <div className="row mb-4">
                                    <div className="col-md-3 text-center">
                                        <div className="mb-3 position-relative">
                                            <img
                                                src={getImagePreview()}
                                                alt="Profile Preview"
                                                className="rounded-circle border border-3 border-primary"
                                                style={{
                                                    width: '140px',
                                                    height: '140px',
                                                    objectFit: 'cover',
                                                    backgroundColor: '#f8f9fa',
                                                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                                }}
                                                onError={(e) => {
                                                    console.error("❌ Error loading image:", e.target.src);
                                                    e.target.src = '/images/default-avatar.png';
                                                }}
                                            />
                                            <div className="position-absolute bottom-0 end-0">
                                                <span className="badge bg-primary">
                                                    <i className="fas fa-camera"></i>
                                                </span>
                                            </div>
                                        </div>
                                        <div className="d-flex flex-column gap-2">
                                            <label className="btn btn-sm btn-primary">
                                                <i className="fas fa-upload me-1"></i> Pilih Foto
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="d-none"
                                                    onChange={handleImageUpload}
                                                    id="fileInput"
                                                />
                                            </label>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={removeProfileImage}
                                            >
                                                <i className="fas fa-trash-alt me-1"></i> Hapus Foto
                                            </button>
                                        </div>
                                        <small className="text-muted mt-2 d-block">
                                            <i className="fas fa-info-circle me-1"></i>
                                            Maksimal 2MB, format: JPG, PNG, GIF
                                        </small>
                                    </div>
                                    
                                    <div className="col-md-9">
                                        {/* Nama */}
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                <i className="fas fa-user me-1" style={{ color: '#7b2cbf' }}></i> Nama Lengkap
                                            </label>
                                            <input
                                                type="text"
                                                name="nama_dosen"
                                                className={`form-control ${errors.nama_dosen ? 'is-invalid' : ''}`}
                                                value={formData.nama_dosen}
                                                onChange={handleChange}
                                                required
                                                placeholder="Masukkan nama lengkap"
                                            />
                                            {errors.nama_dosen && (
                                                <div className="invalid-feedback">
                                                    {Array.isArray(errors.nama_dosen) ? errors.nama_dosen[0] : errors.nama_dosen}
                                                </div>
                                            )}
                                        </div>
                                        
                                        {/* NIP */}
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                <i className="fas fa-id-card me-1" style={{ color: '#7b2cbf' }}></i> NIP
                                            </label>
                                            <input
                                                type="text"
                                                name="nip"
                                                className={`form-control ${errors.nip ? 'is-invalid' : ''}`}
                                                value={formData.nip}
                                                onChange={handleChange}
                                                required
                                                placeholder="Masukkan NIP"
                                            />
                                            {errors.nip && (
                                                <div className="invalid-feedback">
                                                    {Array.isArray(errors.nip) ? errors.nip[0] : errors.nip}
                                                </div>
                                            )}
                                        </div>
                                        
                                        {/* Program Studi - READ ONLY */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold">
                                                <i className="fas fa-graduation-cap me-1" style={{ color: '#7b2cbf' }}></i> Program Studi
                                            </label>
                                            <div className="input-group">
                                                <input
                                                    type="text"
                                                    className="form-control bg-light"
                                                    value={formData.prodi || "Tidak ada data"}
                                                    readOnly
                                                    style={{ cursor: 'default' }}
                                                />
                                                <span className="input-group-text bg-light">
                                                    <i className="fas fa-lock text-muted"></i>
                                                </span>
                                            </div>
                                            <small className="text-muted mt-1">
                                                <i className="fas fa-info-circle me-1"></i>
                                                Program studi tidak dapat diubah. Hubungi admin untuk perubahan.
                                            </small>
                                        </div>
                                        
                                        <div className="d-flex gap-2">
                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                        Menyimpan...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fas fa-save me-2"></i>Simpan Perubahan
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary"
                                                onClick={handleCancel}
                                            >
                                                <i className="fas fa-times me-2"></i>Batal
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan - Ubah Password & Info */}
                <div className="col-lg-4">
                    {/* Ubah Password */}
                    <div className="card shadow-sm border-0 mb-4">
                        <div className="card-header bg-white border-0 py-3">
                            <h5 className="mb-0">
                                <i className="fas fa-lock me-2" style={{ color: '#7b2cbf' }}></i>Ubah Password
                            </h5>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleChangePassword}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Password Saat Ini</label>
                                    <input
                                        type="password"
                                        name="current_password"
                                        className="form-control"
                                        value={passwordData.current_password}
                                        onChange={handlePasswordChange}
                                        required
                                        placeholder="Masukkan password saat ini"
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Password Baru</label>
                                    <input
                                        type="password"
                                        name="new_password"
                                        className="form-control"
                                        value={passwordData.new_password}
                                        onChange={handlePasswordChange}
                                        required
                                        minLength="6"
                                        placeholder="Masukkan password baru"
                                    />
                                    <small className="text-muted">Minimal 6 karakter</small>
                                </div>
                                
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">Konfirmasi Password Baru</label>
                                    <input
                                        type="password"
                                        name="new_password_confirmation"
                                        className="form-control"
                                        value={passwordData.new_password_confirmation}
                                        onChange={handlePasswordChange}
                                        required
                                        placeholder="Konfirmasi password baru"
                                    />
                                </div>
                                
                                <button
                                    type="submit"
                                    className="btn btn-outline-primary w-100"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Mengubah...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-key me-2"></i>Ubah Password
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Info Penting */}
                    <div className="card shadow-sm border-0">
                        <div className="card-header bg-white border-0 py-3">
                            <h5 className="mb-0">
                                <i className="fas fa-info-circle me-2" style={{ color: '#7b2cbf' }}></i>Informasi Penting
                            </h5>
                        </div>
                        <div className="card-body">
                            <div className="list-group list-group-flush">
                                <div className="list-group-item border-0 px-0 py-2">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-primary rounded-circle p-2 me-3" style={{ backgroundColor: '#7b2cbf' }}>
                                            <i className="fas fa-shield-alt text-white"></i>
                                        </div>
                                        <div>
                                            <small className="fw-bold">Keamanan Akun</small>
                                            <p className="mb-0 small text-muted">
                                                Gunakan password yang kuat dan unik
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="list-group-item border-0 px-0 py-2">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-success rounded-circle p-2 me-3">
                                            <i className="fas fa-sync-alt text-white"></i>
                                        </div>
                                        <div>
                                            <small className="fw-bold">Update Berkala</small>
                                            <p className="mb-0 small text-muted">
                                                Perbarui profil Anda secara berkala
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="list-group-item border-0 px-0 py-2">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-warning rounded-circle p-2 me-3">
                                            <i className="fas fa-image text-white"></i>
                                        </div>
                                        <div>
                                            <small className="fw-bold">Foto Profil</small>
                                            <p className="mb-0 small text-muted">
                                                Upload foto formal untuk identitas
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="list-group-item border-0 px-0 py-2">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-info rounded-circle p-2 me-3">
                                            <i className="fas fa-exclamation-circle text-white"></i>
                                        </div>
                                        <div>
                                            <small className="fw-bold">Data Pribadi</small>
                                            <p className="mb-0 small text-muted">
                                                Pastikan data Anda selalu akurat
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* SweetAlert Custom Style */}
            <style jsx>{`
                .btn-primary {
                    background-color: #7b2cbf;
                    border-color: #7b2cbf;
                }
                
                .btn-primary:hover {
                    background-color: #6a1b9a;
                    border-color: #6a1b9a;
                }
                
                .btn-outline-primary {
                    color: #7b2cbf;
                    border-color: #7b2cbf;
                }
                
                .btn-outline-primary:hover {
                    background-color: #7b2cbf;
                    border-color: #7b2cbf;
                }
                
                .border-primary {
                    border-color: #7b2cbf !important;
                }
                
                .text-primary {
                    color: #7b2cbf !important;
                }
                
                .swal2-popup {
                    border-radius: 10px;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                }
                
                .swal2-confirm {
                    background-color: #7b2cbf !important;
                }
                
                .profile-img-container {
                    position: relative;
                    display: inline-block;
                }
                
                .profile-img-container:hover::after {
                    content: 'Ganti Foto';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(123, 44, 191, 0.8);
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    font-size: 14px;
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
}