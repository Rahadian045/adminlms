import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import * as XLSX from 'xlsx';

export default function KelolaAkses() {
    const [activeTab, setActiveTab] = useState('overview');
    const [data, setData] = useState({
        kelasSaya: [],
        aksesDiberikan: [],
        aksesDiterima: [],
        prodi: '',
        total: { kelas: 0, diberikan: 0, diterima: 0 },
        summary: {
            totalKelas: 0,
            aktif: 0,
            pending: 0,
            akanKadaluarsa: 0,
            terbaru: []
        }
    });
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedKelas, setSelectedKelas] = useState(null);
    const [dosenLain, setDosenLain] = useState([]);
    const [loadingDosen, setLoadingDosen] = useState(false);
    const [searchDosen, setSearchDosen] = useState('');
    const [formData, setFormData] = useState({
        dosen_diberi_akses_id: '',
        akses_materi: true,
        akses_tugas: true,
        akses_presensi: false,
        akses_nilai: false,
        bisa_edit: false,
        catatan: '',
        berlaku_sampai: ''
    });

    // CSRF Token
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';

    useEffect(() => {
        console.log("✅ KelolaAkses component mounted");
        
        // Ambil user dari data attribute
        const app = document.getElementById('app');
        if (app && app.dataset.user) {
            try {
                const userData = JSON.parse(app.dataset.user);
                setUser(userData);
                console.log("👤 User:", userData);
            } catch (e) {
                console.error("Error parsing user data:", e);
            }
        }

        // Load data dari API
        loadData();
    }, []);

    const loadData = async () => {
        try {
            console.log("📡 Loading data from API...");
            const response = await fetch('/dosen/api/akses-data', {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            
            console.log("📊 API Response status:", response.status);
            
            if (response.ok) {
                const result = await response.json();
                console.log("📦 Data loaded:", result);
                if (result.success) {
                    // Hitung summary
                    const summary = calculateSummary(result);
                    setData({...result, summary});
                } else {
                    showErrorAlert(result.message || 'Gagal memuat data');
                }
            } else {
                showErrorAlert('Gagal menghubungi server');
            }
        } catch (error) {
            console.error('❌ Error loading data:', error);
            showErrorAlert('Terjadi kesalahan saat memuat data');
        } finally {
            setLoading(false);
        }
    };

    const calculateSummary = (data) => {
        const aktif = data.aksesDiberikan.filter(a => a.status === 'approved').length;
        const pending = data.aksesDiberikan.filter(a => a.status === 'pending').length;
        
        // Hitung yang akan kadaluarsa dalam 30 hari
        const akanKadaluarsa = data.aksesDiberikan.filter(a => {
            if (!a.berlaku_sampai) return false;
            const tanggalKadaluarsa = new Date(a.berlaku_sampai);
            const hariIni = new Date();
            const selisihHari = Math.ceil((tanggalKadaluarsa - hariIni) / (1000 * 60 * 60 * 24));
            return selisihHari > 0 && selisihHari <= 30;
        }).length;
        
        // Ambil 5 terbaru
        const terbaru = [...data.aksesDiberikan]
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 5);
        
        return {
            totalKelas: data.total.kelas,
            aktif,
            pending,
            akanKadaluarsa,
            terbaru
        };
    };

    const showSuccessAlert = (message) => {
        Swal.fire({
            title: 'Berhasil!',
            text: message,
            icon: 'success',
            timer: 2000,
            showConfirmButton: false,
            background: '#d4edda',
            color: '#155724',
            iconColor: '#28a745'
        });
    };

    const showErrorAlert = (message) => {
        Swal.fire({
            title: 'Gagal!',
            text: message,
            icon: 'error',
            timer: 3000,
            showConfirmButton: true,
            background: '#f8d7da',
            color: '#721c24',
            iconColor: '#dc3545'
        });
    };

    const showInfoAlert = (message) => {
        Swal.fire({
            title: 'Info',
            text: message,
            icon: 'info',
            timer: 3000,
            showConfirmButton: true,
            background: '#e9ecef',
            color: '#6c757d',
            iconColor: '#6c757d'
        });
    };

    const handleOpenModal = async (kelas) => {
        setSelectedKelas(kelas);
        setShowModal(true);
        setLoadingDosen(true);
        
        console.log("🔍 Mencari dosen lain untuk kelas:", {
            kelasId: kelas.id_kelas,
            kelasNama: kelas.nama_kelas,
            prodi: data.prodi
        });
        
        try {
            const response = await fetch(`/dosen/api/dosen-lain?search=${encodeURIComponent(searchDosen)}`, {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            
            console.log("📊 API Response status:", response.status);
            
            if (response.ok) {
                const result = await response.json();
                console.log("📦 Dosen lain data:", result);
                
                if (result.success) {
                    setDosenLain(result.dosen);
                    console.log(`📊 Total dosen lain di prodi ${result.prodi}:`, result.total);
                    
                    if (result.total === 0) {
                        console.warn("⚠️ Tidak ada dosen lain di prodi:", result.prodi);
                        showInfoAlert(`Tidak ada dosen lain di prodi ${result.prodi}`);
                    }
                } else {
                    console.error("❌ API error:", result.message);
                    showErrorAlert(result.message || 'Gagal memuat data dosen');
                }
            } else {
                console.error("❌ Server error:", response.status);
                showErrorAlert('Gagal menghubungi server');
            }
        } catch (error) {
            console.error('❌ Error fetching dosen:', error);
            showErrorAlert('Terjadi kesalahan saat memuat data dosen');
        } finally {
            setLoadingDosen(false);
        }
    };

    const handleSearchDosen = async () => {
        setLoadingDosen(true);
        try {
            const response = await fetch(`/dosen/api/dosen-lain?search=${encodeURIComponent(searchDosen)}`, {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            
            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    setDosenLain(result.dosen);
                    if (result.total === 0) {
                        showInfoAlert(`Tidak ada dosen dengan nama/NIP "${searchDosen}" di prodi ${result.prodi}`);
                    }
                }
            }
        } catch (error) {
            console.error('Error searching dosen:', error);
        } finally {
            setLoadingDosen(false);
        }
    };

    const handleSubmitAkses = async (e) => {
        e.preventDefault();
        
        if (!formData.dosen_diberi_akses_id) {
            showErrorAlert('Pilih dosen terlebih dahulu');
            return;
        }

        // Dapatkan nama dosen yang dipilih
        const dosenTerpilih = dosenLain.find(d => d.id_dosen === formData.dosen_diberi_akses_id);
        const namaDosenTerpilih = dosenTerpilih ? dosenTerpilih.nama : 'Dosen';

        Swal.fire({
            title: 'Beri Akses?',
            html: `
                <div class="text-start">
                    <p>Anda akan memberikan akses ke:</p>
                    <ul>
                        <li><strong>Kelas:</strong> ${selectedKelas.nama_kelas}</li>
                        <li><strong>Dosen:</strong> ${namaDosenTerpilih}</li>
                        <li><strong>Prodi:</strong> ${data.prodi}</li>
                    </ul>
                    <div class="mt-3">
                        <strong>Hak Akses yang diberikan:</strong>
                        <ul class="mb-0">
                            ${formData.akses_materi ? '<li><i class="fas fa-book text-info me-1"></i> Materi</li>' : ''}
                            ${formData.akses_tugas ? '<li><i class="fas fa-tasks text-warning me-1"></i> Tugas</li>' : ''}
                            ${formData.akses_presensi ? '<li><i class="fas fa-calendar-check text-success me-1"></i> Presensi</li>' : ''}
                            ${formData.akses_nilai ? '<li><i class="fas fa-chart-bar text-danger me-1"></i> Nilai</li>' : ''}
                            ${formData.bisa_edit ? '<li><i class="fas fa-edit text-primary me-1"></i> Izinkan Edit</li>' : ''}
                        </ul>
                    </div>
                    <p class="text-muted mt-3"><small>Aksi ini tidak dapat dibatalkan</small></p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Ya, Berikan Akses',
            cancelButtonText: 'Batal',
            reverseButtons: true,
            background: '#fff3cd',
            iconColor: '#ffc107',
            width: '600px'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    let csrfToken = '';
                    
                    // Coba dari meta tag
                    const csrfMeta = document.querySelector('meta[name="csrf-token"]');
                    if (csrfMeta) {
                        csrfToken = csrfMeta.getAttribute('content');
                    } 
                    // Coba dari window object (jika didefinisikan di Blade)
                    else if (window.csrfToken) {
                        csrfToken = window.csrfToken;
                    }
                    // Coba dari Laravel default
                    else {
                        csrfToken = document.querySelector('input[name="_token"]')?.value || '';
                    }
                    
                    console.log("🔑 CSRF Token found:", csrfToken ? "YES" : "NO");
                    
                    if (!csrfToken) {
                        showErrorAlert('CSRF token tidak ditemukan. Silakan refresh halaman.');
                        return;
                    }
                    
                    const payload = {
                        ...formData,
                        kelas_id: selectedKelas.id_kelas,
                        _token: csrfToken
                    };

                    console.log("📤 Sending payload:", payload);

                    const response = await fetch('/dosen/api/akses', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': csrfToken,
                            'X-Requested-With': 'XMLHttpRequest',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(payload)
                    });

                    const result = await response.json();
                    console.log("📥 Response:", result);
                    
                    if (result.success) {
                        showSuccessAlert('Akses berhasil diberikan!');
                        setShowModal(false);
                        loadData();
                        resetForm();
                    } else {
                        showErrorAlert(result.message || 'Gagal memberikan akses');
                    }
                } catch (error) {
                    console.error('❌ Error submitting access:', error);
                    showErrorAlert('Terjadi kesalahan saat memberikan akses: ' + error.message);
                }
            }
        });
    };

    const handleDeleteAkses = (akses) => {
        Swal.fire({
            title: 'Hapus Akses?',
            html: `
                <div class="text-start">
                    <p>Anda akan menghapus akses untuk:</p>
                    <ul>
                        <li><strong>Dosen:</strong> ${akses.dosen_diberi_akses?.nama || 'Tidak diketahui'}</li>
                        <li><strong>Kelas:</strong> ${akses.kelas?.nama_kelas || 'Tidak diketahui'}</li>
                        <li><strong>NIP:</strong> ${akses.dosen_diberi_akses?.nip || '-'}</li>
                    </ul>
                    <div class="mt-3">
                        <strong>Hak Akses yang akan dihapus:</strong>
                        <ul class="mb-0">
                            ${akses.akses_materi ? '<li><i class="fas fa-book text-info me-1"></i> Materi</li>' : ''}
                            ${akses.akses_tugas ? '<li><i class="fas fa-tasks text-warning me-1"></i> Tugas</li>' : ''}
                            ${akses.akses_presensi ? '<li><i class="fas fa-calendar-check text-success me-1"></i> Presensi</li>' : ''}
                            ${akses.akses_nilai ? '<li><i class="fas fa-chart-bar text-danger me-1"></i> Nilai</li>' : ''}
                        </ul>
                    </div>
                    <p class="text-danger mt-3"><small>Aksi ini tidak dapat dibatalkan</small></p>
                </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, Hapus Akses',
            cancelButtonText: 'Batal',
            reverseButtons: true,
            background: '#f8d7da',
            iconColor: '#dc3545',
            width: '600px'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const response = await fetch(`/dosen/api/akses/${akses.id}`, {
                        method: 'DELETE',
                        headers: {
                            'X-CSRF-TOKEN': csrf,
                            'Accept': 'application/json'
                        }
                    });

                    const result = await response.json();
                    
                    if (result.success) {
                        showSuccessAlert('Akses berhasil dihapus');
                        loadData();
                    } else {
                        showErrorAlert(result.message || 'Gagal menghapus akses');
                    }
                } catch (error) {
                    console.error('Error deleting access:', error);
                    showErrorAlert('Terjadi kesalahan saat menghapus akses');
                }
            }
        });
    };

    const handleUpdateAkses = (akses) => {
        Swal.fire({
            title: 'Edit Hak Akses',
            html: `
                <div class="text-start mb-3">
                    <p class="mb-1"><strong>Dosen:</strong> ${akses.dosen_diberi_akses?.nama || 'Tidak diketahui'}</p>
                    <p class="mb-1"><strong>Kelas:</strong> ${akses.kelas?.nama_kelas || 'Tidak diketahui'}</p>
                    <p class="mb-1"><strong>NIP:</strong> ${akses.dosen_diberi_akses?.nip || '-'}</p>
                </div>
                <div class="row text-start">
                    <div class="col-md-6">
                        <div class="form-check mb-2">
                            <input type="checkbox" class="form-check-input" id="editMateri" ${akses.akses_materi ? 'checked' : ''}>
                            <label class="form-check-label" for="editMateri">
                                <i class="fas fa-book text-info me-1"></i> Akses Materi
                            </label>
                        </div>
                        <div class="form-check mb-2">
                            <input type="checkbox" class="form-check-input" id="editTugas" ${akses.akses_tugas ? 'checked' : ''}>
                            <label class="form-check-label" for="editTugas">
                                <i class="fas fa-tasks text-warning me-1"></i> Akses Tugas
                            </label>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-check mb-2">
                            <input type="checkbox" class="form-check-input" id="editPresensi" ${akses.akses_presensi ? 'checked' : ''}>
                            <label class="form-check-label" for="editPresensi">
                                <i class="fas fa-calendar-check text-success me-1"></i> Akses Presensi
                            </label>
                        </div>
                        <div class="form-check mb-2">
                            <input type="checkbox" class="form-check-input" id="editNilai" ${akses.akses_nilai ? 'checked' : ''}>
                            <label class="form-check-label" for="editNilai">
                                <i class="fas fa-chart-bar text-danger me-1"></i> Akses Nilai
                            </label>
                        </div>
                    </div>
                </div>
                <div class="text-start mt-3">
                    <label class="form-label">Catatan</label>
                    <textarea id="editCatatan" class="form-control" rows="2">${akses.catatan || ''}</textarea>
                </div>
            `,
            width: '600px',
            showCancelButton: true,
            confirmButtonText: 'Simpan Perubahan',
            cancelButtonText: 'Batal',
            reverseButtons: true,
            background: '#e9ecef',
            confirmButtonColor: '#6f42c1',
            preConfirm: async () => {
                const aksesMateri = document.getElementById('editMateri').checked;
                const aksesTugas = document.getElementById('editTugas').checked;
                const aksesPresensi = document.getElementById('editPresensi').checked;
                const aksesNilai = document.getElementById('editNilai').checked;
                const catatan = document.getElementById('editCatatan').value;
                
                try {
                    const response = await fetch(`/dosen/api/akses/${akses.id}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': csrf,
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify({
                            akses_materi: aksesMateri,
                            akses_tugas: aksesTugas,
                            akses_presensi: aksesPresensi,
                            akses_nilai: aksesNilai,
                            catatan: catatan,
                            _token: csrf
                        })
                    });
                    
                    return await response.json();
                } catch (error) {
                    Swal.showValidationMessage('Terjadi kesalahan');
                    return false;
                }
            }
        }).then((result) => {
            if (result.isConfirmed && result.value?.success) {
                showSuccessAlert('Hak akses berhasil diperbarui');
                loadData();
            } else if (result.isConfirmed) {
                showErrorAlert(result.value?.message || 'Gagal memperbarui hak akses');
            }
        });
    };

    const resetForm = () => {
        setFormData({
            dosen_diberi_akses_id: '',
            akses_materi: true,
            akses_tugas: true,
            akses_presensi: false,
            akses_nilai: false,
            bisa_edit: false,
            catatan: '',
            berlaku_sampai: ''
        });
        setSearchDosen('');
    };

    const exportToExcel = () => {
        let excelData = [];
        
        if (activeTab === 'kelas-saya') {
            excelData = data.kelasSaya.map((k, i) => ({
                No: i + 1,
                'Nama Kelas': k.nama_kelas,
                'Angkatan': k.angkatan || '-',
                'Kode MK': k.kode_mata_kuliah || '-',
                'Nama MK': k.nama_mata_kuliah || '-',
                'Prodi': data.prodi,
                'Status': 'Kelas Milik Sendiri'
            }));
        } else if (activeTab === 'diberikan') {
            excelData = data.aksesDiberikan.map((a, i) => ({
                No: i + 1,
                'Kelas': a.kelas?.nama_kelas || '-',
                'Dosen Penerima': a.dosen_diberi_akses?.nama || '-',
                'NIP': a.dosen_diberi_akses?.nip || '-',
                'Prodi': a.dosen_diberi_akses?.prodi || '-',
                'Akses Materi': a.akses_materi ? '✓' : '✗',
                'Akses Tugas': a.akses_tugas ? '✓' : '✗',
                'Akses Presensi': a.akses_presensi ? '✓' : '✗',
                'Akses Nilai': a.akses_nilai ? '✓' : '✗',
                'Bisa Edit': a.bisa_edit ? '✓' : '✗',
                'Tanggal Diberikan': a.created_at,
                'Status': a.status === 'approved' ? 'Disetujui' : 'Pending',
                'Catatan': a.catatan || '-',
                'Berlaku Sampai': a.berlaku_sampai || 'Tidak Terbatas'
            }));
        } else if (activeTab === 'diterima') {
            excelData = data.aksesDiterima.map((a, i) => ({
                No: i + 1,
                'Kelas': a.kelas?.nama_kelas || '-',
                'Dosen Pemberi': a.dosen_pemilik?.nama || '-',
                'NIP': a.dosen_pemilik?.nip || '-',
                'Prodi': a.dosen_pemilik?.prodi || '-',
                'Akses Materi': a.akses_materi ? '✓' : '✗',
                'Akses Tugas': a.akses_tugas ? '✓' : '✗',
                'Akses Presensi': a.akses_presensi ? '✓' : '✗',
                'Akses Nilai': a.akses_nilai ? '✓' : '✗',
                'Bisa Edit': a.bisa_edit ? '✓' : '✗',
                'Tanggal Diterima': a.created_at,
                'Berlaku Sampai': a.berlaku_sampai || 'Tidak Terbatas',
                'Catatan': a.catatan || '-'
            }));
        }

        if (excelData.length === 0) {
            showErrorAlert('Tidak ada data untuk diexport');
            return;
        }

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(excelData);
        XLSX.utils.book_append_sheet(wb, ws, "Data Hak Akses");
        
        // Auto width columns
        const wscols = excelData[0] ? 
            Object.keys(excelData[0]).map(() => ({ wch: 20 })) : 
            [];
        ws['!cols'] = wscols;
        
        const fileName = `hak-akses-${activeTab}-${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        showSuccessAlert('Data berhasil diexport ke Excel');
    };

    const getColorByProdi = (prodi) => {
        const colorMap = {
            'PIF': 'primary',
            'PAUD': 'success',
            'PGSD': 'info',
            'PGPAUD': 'warning',
            'PBSI': 'danger',
            'PENDIDIKAN MATEMATIKA': 'purple'
        };
        return colorMap[prodi] || 'secondary';
    };

    // Komponen untuk Dashboard Overview
    const DashboardOverview = () => (
        <div className="row">
            {/* Statistik Cards */}
            <div className="col-xl-3 col-md-6 mb-4">
                <div className="card border-left-primary shadow h-100 py-2">
                    <div className="card-body">
                        <div className="row no-gutters align-items-center">
                            <div className="col mr-2">
                                <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                                    Kelas Milik Saya
                                </div>
                                <div className="h5 mb-0 font-weight-bold text-gray-800">{data.total.kelas}</div>
                                <div className="mt-2">
                                    <span className="badge bg-light text-dark">
                                        <i className="fas fa-chalkboard-teacher me-1"></i> Prodi {data.prodi}
                                    </span>
                                </div>
                            </div>
                            <div className="col-auto">
                                <i className="fas fa-chalkboard-teacher fa-2x text-gray-300"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xl-3 col-md-6 mb-4">
                <div className="card border-left-success shadow h-100 py-2">
                    <div className="card-body">
                        <div className="row no-gutters align-items-center">
                            <div className="col mr-2">
                                <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                                    Akses Aktif
                                </div>
                                <div className="h5 mb-0 font-weight-bold text-gray-800">{data.summary.aktif}</div>
                                <div className="mt-2">
                                    <span className="badge bg-success text-white">
                                        <i className="fas fa-check-circle me-1"></i> Disetujui
                                    </span>
                                </div>
                            </div>
                            <div className="col-auto">
                                <i className="fas fa-shield-alt fa-2x text-gray-300"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xl-3 col-md-6 mb-4">
                <div className="card border-left-warning shadow h-100 py-2">
                    <div className="card-body">
                        <div className="row no-gutters align-items-center">
                            <div className="col mr-2">
                                <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                                    Menunggu Persetujuan
                                </div>
                                <div className="h5 mb-0 font-weight-bold text-gray-800">{data.summary.pending}</div>
                                <div className="mt-2">
                                    <span className="badge bg-warning text-dark">
                                        <i className="fas fa-clock me-1"></i> Pending
                                    </span>
                                </div>
                            </div>
                            <div className="col-auto">
                                <i className="fas fa-clock fa-2x text-gray-300"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-xl-3 col-md-6 mb-4">
                <div className="card border-left-info shadow h-100 py-2">
                    <div className="card-body">
                        <div className="row no-gutters align-items-center">
                            <div className="col mr-2">
                                <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                                    Akan Kadaluarsa
                                </div>
                                <div className="h5 mb-0 font-weight-bold text-gray-800">{data.summary.akanKadaluarsa}</div>
                                <div className="mt-2">
                                    <span className="badge bg-info text-white">
                                        <i className="fas fa-calendar-times me-1"></i> 30 hari
                                    </span>
                                </div>
                            </div>
                            <div className="col-auto">
                                <i className="fas fa-calendar-times fa-2x text-gray-300"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Chart/Visualisasi */}
            <div className="col-xl-8 col-lg-7">
                <div className="card shadow mb-4">
                    <div className="card-header py-3 d-flex flex-row align-items-center justify-content-between">
                        <h6 className="m-0 font-weight-bold text-primary">Distribusi Hak Akses</h6>
                    </div>
                    <div className="card-body">
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <h6 className="small font-weight-bold text-primary mb-2">
                                    <i className="fas fa-book me-1"></i> Akses Materi
                                </h6>
                                <div className="progress mb-3" style={{ height: '15px' }}>
                                    <div 
                                        className="progress-bar bg-info" 
                                        style={{ 
                                            width: `${(data.aksesDiberikan.filter(a => a.akses_materi).length / Math.max(data.aksesDiberikan.length, 1)) * 100}%` 
                                        }}
                                    >
                                        {data.aksesDiberikan.filter(a => a.akses_materi).length}
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6 mb-3">
                                <h6 className="small font-weight-bold text-warning mb-2">
                                    <i className="fas fa-tasks me-1"></i> Akses Tugas
                                </h6>
                                <div className="progress mb-3" style={{ height: '15px' }}>
                                    <div 
                                        className="progress-bar bg-warning" 
                                        style={{ 
                                            width: `${(data.aksesDiberikan.filter(a => a.akses_tugas).length / Math.max(data.aksesDiberikan.length, 1)) * 100}%` 
                                        }}
                                    >
                                        {data.aksesDiberikan.filter(a => a.akses_tugas).length}
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6 mb-3">
                                <h6 className="small font-weight-bold text-success mb-2">
                                    <i className="fas fa-calendar-check me-1"></i> Akses Presensi
                                </h6>
                                <div className="progress mb-3" style={{ height: '15px' }}>
                                    <div 
                                        className="progress-bar bg-success" 
                                        style={{ 
                                            width: `${(data.aksesDiberikan.filter(a => a.akses_presensi).length / Math.max(data.aksesDiberikan.length, 1)) * 100}%` 
                                        }}
                                    >
                                        {data.aksesDiberikan.filter(a => a.akses_presensi).length}
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6 mb-3">
                                <h6 className="small font-weight-bold text-danger mb-2">
                                    <i className="fas fa-chart-bar me-1"></i> Akses Nilai
                                </h6>
                                <div className="progress mb-3" style={{ height: '15px' }}>
                                    <div 
                                        className="progress-bar bg-danger" 
                                        style={{ 
                                            width: `${(data.aksesDiberikan.filter(a => a.akses_nilai).length / Math.max(data.aksesDiberikan.length, 1)) * 100}%` 
                                        }}
                                    >
                                        {data.aksesDiberikan.filter(a => a.akses_nilai).length}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Kelas Saya - Grid View */}
                <div className="card shadow mb-4">
                    <div className="card-header py-3">
                        <h6 className="m-0 font-weight-bold text-primary">
                            <i className="fas fa-chalkboard-teacher me-2"></i>
                            Kelas Saya
                        </h6>
                    </div>
                    <div className="card-body">
                        <div className="row">
                            {data.kelasSaya.length === 0 ? (
                                <div className="col-12">
                                    <div className="text-center py-4">
                                        <i className="fas fa-chalkboard-teacher fa-3x text-muted mb-3"></i>
                                        <h5 className="text-muted">Belum ada kelas</h5>
                                        <p className="text-muted">Buat kelas terlebih dahulu untuk membagikan akses</p>
                                    </div>
                                </div>
                            ) : (
                                data.kelasSaya.slice(0, 6).map(kelas => (
                                    <div key={kelas.id_kelas} className="col-lg-4 col-md-6 mb-3">
                                        <div className="card h-100 border-left-primary hover-lift">
                                            <div className="card-body">
                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                    <h6 className="card-title mb-0 text-truncate" title={kelas.nama_kelas}>
                                                        {kelas.nama_kelas}
                                                    </h6>
                                                    <span className="badge bg-primary">
                                                        <i className="fas fa-chalkboard-teacher"></i>
                                                    </span>
                                                </div>
                                                
                                                <p className="small text-muted mb-2">
                                                    <i className="fas fa-book me-1"></i>
                                                    {kelas.kode_mata_kuliah || 'Tanpa Kode'}
                                                </p>
                                                
                                                <p className="small text-muted mb-3">
                                                    <i className="fas fa-graduation-cap me-1"></i>
                                                    Angkatan: <span className="badge bg-success">{kelas.angkatan}</span>
                                                </p>
                                                
                                                <button 
                                                    className="btn btn-outline-primary btn-sm w-100"
                                                    onClick={() => handleOpenModal(kelas)}
                                                >
                                                    <i className="fas fa-user-plus me-1"></i> Beri Akses
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        {data.kelasSaya.length > 6 && (
                            <div className="text-center mt-3">
                                <button 
                                    className="btn btn-link text-primary"
                                    onClick={() => setActiveTab('kelas-saya')}
                                >
                                    Lihat semua kelas ({data.kelasSaya.length})
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Sidebar - Aktivitas Terbaru & Quick Actions */}
            <div className="col-xl-4 col-lg-5">
                <div className="card shadow mb-4">
                    <div className="card-header py-3">
                        <h6 className="m-0 font-weight-bold text-primary">
                            <i className="fas fa-history me-2"></i>
                            Aktivitas Terbaru
                        </h6>
                    </div>
                    <div className="card-body">
                        <div className="activity-feed">
                            {data.summary.terbaru.length === 0 ? (
                                <div className="text-center py-3">
                                    <i className="fas fa-history fa-2x text-muted mb-2"></i>
                                    <p className="text-muted mb-0">Belum ada aktivitas</p>
                                </div>
                            ) : (
                                data.summary.terbaru.map((akses, index) => (
                                    <div key={index} className="activity-item mb-3">
                                        <div className="activity-content">
                                            <div className="d-flex justify-content-between align-items-start">
                                                <h6 className="mb-0">
                                                    {akses.kelas?.nama_kelas}
                                                </h6>
                                                <span className={`badge bg-${akses.status === 'approved' ? 'success' : 'warning'}`}>
                                                    {akses.status === 'approved' ? 'Aktif' : 'Pending'}
                                                </span>
                                            </div>
                                            <p className="small text-muted mb-1">
                                                <i className="fas fa-user-tie me-1"></i>
                                                Ke: {akses.dosen_diberi_akses?.nama}
                                            </p>
                                            <div className="d-flex flex-wrap gap-1 mb-2">
                                                {akses.akses_materi && <span className="badge bg-info">Materi</span>}
                                                {akses.akses_tugas && <span className="badge bg-warning">Tugas</span>}
                                                {akses.akses_presensi && <span className="badge bg-success">Presensi</span>}
                                                {akses.akses_nilai && <span className="badge bg-danger">Nilai</span>}
                                            </div>
                                            <p className="small text-muted mb-0">
                                                <i className="fas fa-clock me-1"></i>
                                                {new Date(akses.created_at).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="text-center mt-3">
                            <button 
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => setActiveTab('diberikan')}
                            >
                                <i className="fas fa-list me-1"></i> Lihat Semua Aktivitas
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="card shadow">
                    <div className="card-header py-3">
                        <h6 className="m-0 font-weight-bold text-primary">
                            <i className="fas fa-bolt me-2"></i>
                            Aksi Cepat
                        </h6>
                    </div>
                    <div className="card-body">
                        <div className="row g-2">
                            <div className="col-12">
                                <button 
                                    className="btn btn-primary w-100 mb-2 text-start"
                                    onClick={() => {
                                        if (data.kelasSaya.length > 0) {
                                            handleOpenModal(data.kelasSaya[0]);
                                        } else {
                                            showInfoAlert('Anda belum memiliki kelas untuk dibagikan');
                                        }
                                    }}
                                >
                                    <i className="fas fa-user-plus me-2"></i>
                                    Beri Akses Baru
                                </button>
                            </div>
                            <div className="col-12">
                                <button 
                                    className="btn btn-success w-100 mb-2 text-start"
                                    onClick={exportToExcel}
                                >
                                    <i className="fas fa-file-excel me-2"></i>
                                    Export ke Excel
                                </button>
                            </div>
                            <div className="col-12">
                                <button 
                                    className="btn btn-info w-100 mb-2 text-start"
                                    onClick={() => setActiveTab('diterima')}
                                >
                                    <i className="fas fa-handshake me-2"></i>
                                    Lihat Akses Diterima
                                </button>
                            </div>
                            <div className="col-12">
                                <a 
                                    href="/dosen/kelas/create"
                                    className="btn btn-warning w-100 mb-2 text-start"
                                >
                                    <i className="fas fa-plus-circle me-2"></i>
                                    Buat Kelas Baru
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info Prodi */}
                <div className="card shadow mt-4">
                    <div className="card-body text-center">
                        <div className={`badge bg-${getColorByProdi(data.prodi)} p-3 mb-3 rounded-circle`}>
                            <i className="fas fa-graduation-cap fa-2x text-white"></i>
                        </div>
                        <h5 className="card-title">Program Studi</h5>
                        <p className="card-text">
                            <span className={`badge bg-${getColorByProdi(data.prodi)} fs-6`}>
                                {data.prodi}
                            </span>
                        </p>
                        <p className="small text-muted">
                            <i className="fas fa-info-circle me-1"></i>
                            Anda hanya dapat membagikan akses ke dosen di prodi yang sama
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );

    // Komponen untuk detail tabs
    const DetailTabs = () => {
        if (activeTab === 'kelas-saya') {
            return (
                <div className="row">
                    {data.kelasSaya.length === 0 ? (
                        <div className="col-12">
                            <div className="alert alert-info">
                                <i className="fas fa-info-circle me-2"></i>
                                Anda belum memiliki kelas di prodi {data.prodi}. Buat kelas terlebih dahulu.
                            </div>
                        </div>
                    ) : (
                        data.kelasSaya.map(kelas => (
                            <div key={kelas.id_kelas} className="col-md-6 col-lg-4 mb-3">
                                <div className="card h-100 border-start border-primary border-4 hover-shadow">
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <h6 className="card-title mb-0">{kelas.nama_kelas}</h6>
                                            <span className={`badge bg-${getColorByProdi(data.prodi)}`}>
                                                {data.prodi}
                                            </span>
                                        </div>
                                        
                                        <p className="small text-muted mb-2">
                                            <i className="fas fa-book me-1"></i>
                                            {kelas.kode_mata_kuliah || 'Tanpa Kode'} - {kelas.nama_mata_kuliah}
                                        </p>
                                        
                                        <p className="small text-muted mb-3">
                                            <i className="fas fa-calendar-alt me-1"></i>
                                            Angkatan: <span className="badge bg-success">{kelas.angkatan}</span>
                                        </p>
                                        
                                        <button 
                                            className="btn btn-outline-primary btn-sm w-100"
                                            onClick={() => handleOpenModal(kelas)}
                                        >
                                            <i className="fas fa-user-plus me-1"></i> Beri Akses ke Dosen Lain
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            );
        }

        if (activeTab === 'diberikan') {
            return (
                <div className="row">
                    {data.aksesDiberikan.length === 0 ? (
                        <div className="col-12">
                            <div className="alert alert-info">
                                <i className="fas fa-info-circle me-2"></i>
                                Anda belum memberikan akses ke dosen lain di prodi {data.prodi}.
                            </div>
                        </div>
                    ) : (
                        data.aksesDiberikan.map(akses => (
                            <div key={akses.id} className="col-md-6 col-lg-4 mb-3">
                                <div className="card h-100 hover-shadow">
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <h6 className="card-title mb-0">{akses.kelas?.nama_kelas}</h6>
                                            <span className={`badge bg-${akses.status === 'approved' ? 'success' : 'warning'}`}>
                                                {akses.status === 'approved' ? 'Aktif' : 'Pending'}
                                            </span>
                                        </div>
                                        
                                        <p className="small text-muted mb-2">
                                            <i className="fas fa-user-tie me-1"></i>
                                            Kepada: <strong>{akses.dosen_diberi_akses?.nama}</strong>
                                            <br />
                                            <small className="text-muted">NIP: {akses.dosen_diberi_akses?.nip}</small>
                                        </p>
                                        
                                        <div className="mb-3">
                                            {akses.akses_materi && (
                                                <span className="badge bg-info me-1 mb-1">
                                                    <i className="fas fa-book me-1"></i> Materi
                                                </span>
                                            )}
                                            {akses.akses_tugas && (
                                                <span className="badge bg-warning me-1 mb-1">
                                                    <i className="fas fa-tasks me-1"></i> Tugas
                                                </span>
                                            )}
                                            {akses.akses_presensi && (
                                                <span className="badge bg-success me-1 mb-1">
                                                    <i className="fas fa-calendar-check me-1"></i> Presensi
                                                </span>
                                            )}
                                            {akses.akses_nilai && (
                                                <span className="badge bg-danger me-1 mb-1">
                                                    <i className="fas fa-chart-bar me-1"></i> Nilai
                                                </span>
                                            )}
                                            {akses.bisa_edit && (
                                                <span className="badge bg-primary me-1 mb-1">
                                                    <i className="fas fa-edit me-1"></i> Bisa Edit
                                                </span>
                                            )}
                                        </div>
                                        
                                        <p className="small text-muted mb-3">
                                            <i className="fas fa-clock me-1"></i>
                                            Diberikan: {new Date(akses.created_at).toLocaleDateString('id-ID')}
                                        </p>
                                        
                                        <div className="d-flex gap-2">
                                            <button 
                                                className="btn btn-outline-primary btn-sm"
                                                onClick={() => handleUpdateAkses(akses)}
                                            >
                                                <i className="fas fa-edit"></i>
                                            </button>
                                            <button 
                                                className="btn btn-outline-danger btn-sm"
                                                onClick={() => handleDeleteAkses(akses)}
                                            >
                                                <i className="fas fa-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            );
        }

        if (activeTab === 'diterima') {
            return (
                <div className="row">
                    {data.aksesDiterima.length === 0 ? (
                        <div className="col-12">
                            <div className="alert alert-info">
                                <i className="fas fa-info-circle me-2"></i>
                                Anda belum menerima akses dari dosen lain di prodi {data.prodi}.
                            </div>
                        </div>
                    ) : (
                        data.aksesDiterima.map(akses => (
                            <div key={akses.id} className="col-md-6 col-lg-4 mb-3">
                                <div className="card h-100 border-success hover-shadow">
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <h6 className="card-title mb-0">{akses.kelas?.nama_kelas}</h6>
                                            <span className="badge bg-success">
                                                <i className="fas fa-handshake"></i>
                                            </span>
                                        </div>
                                        
                                        <p className="small text-muted mb-2">
                                            <i className="fas fa-user-tie me-1"></i>
                                            Dari: <strong>{akses.dosen_pemilik?.nama}</strong>
                                            <br />
                                            <small className="text-muted">NIP: {akses.dosen_pemilik?.nip}</small>
                                        </p>
                                        
                                        <div className="mb-3">
                                            {akses.akses_materi && (
                                                <span className="badge bg-info me-1 mb-1">
                                                    <i className="fas fa-book me-1"></i> Materi
                                                </span>
                                            )}
                                            {akses.akses_tugas && (
                                                <span className="badge bg-warning me-1 mb-1">
                                                    <i className="fas fa-tasks me-1"></i> Tugas
                                                </span>
                                            )}
                                            {akses.akses_presensi && (
                                                <span className="badge bg-success me-1 mb-1">
                                                    <i className="fas fa-calendar-check me-1"></i> Presensi
                                                </span>
                                            )}
                                            {akses.akses_nilai && (
                                                <span className="badge bg-danger me-1 mb-1">
                                                    <i className="fas fa-chart-bar me-1"></i> Nilai
                                                </span>
                                            )}
                                            {akses.bisa_edit && (
                                                <span className="badge bg-primary me-1 mb-1">
                                                    <i className="fas fa-edit me-1"></i> Bisa Edit
                                                </span>
                                            )}
                                        </div>
                                        
                                       {akses.berlaku_sampai && (
                                            <p className="small text-muted mb-3">
                                                <i className="fas fa-calendar-times me-1"></i>
                                                Berlaku sampai: {new Date(akses.berlaku_sampai).toLocaleDateString('id-ID')}
                                            </p>
                                        )}
                                        
                                        <p className="small text-muted mb-0">
                                            <i className="fas fa-clock me-1"></i>
                                            Diterima: {new Date(akses.created_at).toLocaleDateString('id-ID')}
                                        </p>

                                        {akses.catatan && (
                                            <div className="mt-2 p-2 bg-light rounded">
                                                <small>
                                                    <i className="fas fa-sticky-note me-1"></i>
                                                    <strong>Catatan:</strong> {akses.catatan}
                                                </small>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            );
        }
    };

    if (loading) {
        return (
            <div className="container-fluid py-4">
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Memuat data hak akses...</p>
                </div>
            </div>
        );
    }

    const prodiColor = getColorByProdi(data.prodi);

    return (
        <div className="container-fluid py-4">
            {/* Header */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h2 className="mb-1">
                                <i className={`fas fa-shield-alt text-${prodiColor} me-2`}></i>
                                Kelola Hak Akses Kelas
                            </h2>
                            <p className="text-muted">
                                <i className="fas fa-graduation-cap me-1"></i>
                                Program Studi: <span className={`badge bg-${prodiColor}`}>{data.prodi}</span>
                            </p>
                        </div>
                        <div>
                            <button className="btn btn-success" onClick={exportToExcel}>
                                <i className="fas fa-file-excel me-1"></i> Export Excel
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="row mb-4">
                <div className="col-12">
                    <ul className="nav nav-tabs">
                        <li className="nav-item">
                            <button 
                                className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
                                onClick={() => setActiveTab('overview')}
                            >
                                <i className="fas fa-tachometer-alt me-1"></i>
                                Dashboard Overview
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className={`nav-link ${activeTab === 'kelas-saya' ? 'active' : ''}`}
                                onClick={() => setActiveTab('kelas-saya')}
                            >
                                <i className="fas fa-chalkboard-teacher me-1"></i>
                                Kelas Saya ({data.total.kelas})
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className={`nav-link ${activeTab === 'diberikan' ? 'active' : ''}`}
                                onClick={() => setActiveTab('diberikan')}
                            >
                                <i className="fas fa-share-alt me-1"></i>
                                Akses Diberikan ({data.total.diberikan})
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className={`nav-link ${activeTab === 'diterima' ? 'active' : ''}`}
                                onClick={() => setActiveTab('diterima')}
                            >
                                <i className="fas fa-handshake me-1"></i>
                                Akses Diterima ({data.total.diterima})
                            </button>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Content */}
            <div className="row">
                <div className="col-12">
                    {activeTab === 'overview' ? <DashboardOverview /> : <DetailTabs />}
                </div>
            </div>

            {/* Modal Beri Akses */}
            {showModal && selectedKelas && (
                <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header bg-primary text-white">
                                <h5 className="modal-title">
                                    <i className="fas fa-user-plus me-2"></i>
                                    Beri Akses Kelas
                                </h5>
                                <button 
                                    type="button" 
                                    className="btn-close btn-close-white"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                ></button>
                            </div>
                            <form onSubmit={handleSubmitAkses}>
                                <div className="modal-body">
                                    {/* Info Kelas */}
                                    <div className="card mb-3 border-primary">
                                        <div className="card-body">
                                            <h6 className="card-title">
                                                <i className="fas fa-chalkboard-teacher me-2"></i>
                                                {selectedKelas.nama_kelas}
                                            </h6>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <p className="mb-1">
                                                        <small>
                                                            <i className="fas fa-book me-1 text-muted"></i>
                                                            <strong>Mata Kuliah:</strong><br/>
                                                            {selectedKelas.kode_mata_kuliah} - {selectedKelas.nama_mata_kuliah}
                                                        </small>
                                                    </p>
                                                </div>
                                                <div className="col-md-6">
                                                    <p className="mb-1">
                                                        <small>
                                                            <i className="fas fa-graduation-cap me-1 text-muted"></i>
                                                            <strong>Program Studi:</strong><br/>
                                                            <span className={`badge bg-${prodiColor}`}>
                                                                {data.prodi}
                                                            </span>
                                                        </small>
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pilih Dosen */}
                                    <div className="mb-3">
                                        <label className="form-label">
                                            <i className="fas fa-user-tie me-1"></i>
                                            Pilih Dosen <span className="text-danger">*</span>
                                            <span className="badge bg-info ms-2">
                                                Hanya dosen di prodi {data.prodi}
                                            </span>
                                        </label>
                                        <div className="input-group">
                                            <span className="input-group-text">
                                                <i className="fas fa-search"></i>
                                            </span>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Cari dosen (nama atau NIP)..."
                                                value={searchDosen}
                                                onChange={(e) => setSearchDosen(e.target.value)}
                                                onKeyPress={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        handleSearchDosen();
                                                    }
                                                }}
                                            />
                                            <button 
                                                className="btn btn-outline-secondary" 
                                                type="button"
                                                onClick={handleSearchDosen}
                                            >
                                                <i className="fas fa-search"></i>
                                            </button>
                                        </div>
                                        
                                        {loadingDosen ? (
                                            <div className="text-center py-3">
                                                <div className="spinner-border spinner-border-sm" role="status">
                                                    <span className="visually-hidden">Loading...</span>
                                                </div>
                                                <span className="ms-2">Memuat data dosen...</span>
                                            </div>
                                        ) : (
                                            <div className="mt-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                                {dosenLain.length === 0 ? (
                                                    <div className="alert alert-warning py-2">
                                                        <i className="fas fa-exclamation-triangle me-2"></i>
                                                        Tidak ada dosen lain di prodi {data.prodi}
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <p className="small text-muted mb-2">
                                                            <i className="fas fa-info-circle me-1"></i>
                                                            Klik untuk memilih dosen
                                                        </p>
                                                        {dosenLain.map(dosen => (
                                                            <div 
                                                                key={dosen.id_dosen}
                                                                className={`p-2 border rounded mb-1 cursor-pointer ${formData.dosen_diberi_akses_id === dosen.id_dosen ? 'bg-primary text-white' : 'hover-bg-light'}`}
                                                                onClick={() => setFormData({
                                                                    ...formData,
                                                                    dosen_diberi_akses_id: dosen.id_dosen
                                                                })}
                                                            >
                                                                <div className="d-flex align-items-center">
                                                                    <div className="flex-shrink-0">
                                                                        <i className={`fas fa-user-circle ${formData.dosen_diberi_akses_id === dosen.id_dosen ? 'text-white' : 'text-primary'}`}></i>
                                                                    </div>
                                                                    <div className="flex-grow-1 ms-2">
                                                                        <h6 className="mb-0">{dosen.nama}</h6>
                                                                        <small className={formData.dosen_diberi_akses_id === dosen.id_dosen ? 'text-white' : 'text-muted'}>
                                                                            NIP: {dosen.nip}
                                                                        </small>
                                                                    </div>
                                                                    {formData.dosen_diberi_akses_id === dosen.id_dosen && (
                                                                        <div>
                                                                            <i className="fas fa-check-circle"></i>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        
                                        {formData.dosen_diberi_akses_id && (
                                            <div className="mt-2 alert alert-success py-2">
                                                <i className="fas fa-check-circle me-2"></i>
                                                Dosen telah dipilih
                                            </div>
                                        )}
                                    </div>

                                    {/* Hak Akses */}
                                    <div className="mb-3">
                                        <label className="form-label">
                                            <i className="fas fa-shield-alt me-1"></i>
                                            Hak Akses yang Diberikan
                                        </label>
                                        <div className="row">
                                            <div className="col-md-6">
                                                <div className="form-check mb-2">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        id="aksesMateri"
                                                        checked={formData.akses_materi}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            akses_materi: e.target.checked
                                                        })}
                                                    />
                                                    <label className="form-check-label" htmlFor="aksesMateri">
                                                        <i className="fas fa-book text-info me-1"></i>
                                                        Materi
                                                    </label>
                                                </div>
                                                <div className="form-check mb-2">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        id="aksesTugas"
                                                        checked={formData.akses_tugas}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            akses_tugas: e.target.checked
                                                        })}
                                                    />
                                                    <label className="form-check-label" htmlFor="aksesTugas">
                                                        <i className="fas fa-tasks text-warning me-1"></i>
                                                        Tugas
                                                    </label>
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <div className="form-check mb-2">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        id="aksesPresensi"
                                                        checked={formData.akses_presensi}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            akses_presensi: e.target.checked
                                                        })}
                                                    />
                                                    <label className="form-check-label" htmlFor="aksesPresensi">
                                                        <i className="fas fa-calendar-check text-success me-1"></i>
                                                        Presensi
                                                    </label>
                                                </div>
                                                <div className="form-check mb-2">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        id="aksesNilai"
                                                        checked={formData.akses_nilai}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            akses_nilai: e.target.checked
                                                        })}
                                                    />
                                                    <label className="form-check-label" htmlFor="aksesNilai">
                                                        <i className="fas fa-chart-bar text-danger me-1"></i>
                                                        Nilai
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Opsi Lainnya */}
                                    <div className="mb-3">
                                        <div className="form-check">
                                            <input
                                                type="checkbox"
                                                className="form-check-input"
                                                id="bisaEdit"
                                                checked={formData.bisa_edit}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    bisa_edit: e.target.checked
                                                })}
                                            />
                                            <label className="form-check-label" htmlFor="bisaEdit">
                                                <i className="fas fa-edit me-1"></i>
                                                Izinkan untuk mengedit konten
                                                <small className="d-block text-muted">
                                                    Dosen dapat menambah, mengedit, dan menghapus konten
                                                </small>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Tanggal Berlaku */}
                                    <div className="mb-3">
                                        <label className="form-label">
                                            <i className="fas fa-calendar-alt me-1"></i>
                                            Berlaku Sampai (Opsional)
                                        </label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={formData.berlaku_sampai}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                berlaku_sampai: e.target.value
                                            })}
                                            min={new Date().toISOString().split('T')[0]}
                                        />
                                        <small className="text-muted">
                                            Kosongkan jika tidak ada batas waktu
                                        </small>
                                    </div>

                                    {/* Catatan */}
                                    <div className="mb-3">
                                        <label className="form-label">
                                            <i className="fas fa-sticky-note me-1"></i>
                                            Catatan (Opsional)
                                        </label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            placeholder="Tambahkan catatan jika perlu..."
                                            value={formData.catatan}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                catatan: e.target.value
                                            })}
                                        ></textarea>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button 
                                        type="button" 
                                        className="btn btn-secondary"
                                        onClick={() => {
                                            setShowModal(false);
                                            resetForm();
                                        }}
                                    >
                                        <i className="fas fa-times me-1"></i> Batal
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="btn btn-primary"
                                        disabled={!formData.dosen_diberi_akses_id}
                                    >
                                        <i className="fas fa-paper-plane me-1"></i> Berikan Akses
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Styling tambahan */}
            <style jsx>{`
                .access-icon {
                    width: 50px;
                    height: 50px;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                }
                .hover-shadow:hover {
                    box-shadow: 0 .5rem 1rem rgba(0,0,0,.15);
                    transform: translateY(-2px);
                    transition: all 0.3s ease;
                }
                .hover-lift:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
                    transition: all 0.3s ease;
                }
                .cursor-pointer {
                    cursor: pointer;
                }
                .hover-bg-light:hover {
                    background-color: #f8f9fa;
                }
                .nav-tabs .nav-link.active {
                    border-bottom: 3px solid #007bff;
                    font-weight: 600;
                }
                .border-purple {
                    border-color: #6f42c1 !important;
                }
                .bg-purple {
                    background-color: #6f42c1 !important;
                }
                .modal-backdrop {
                    background-color: rgba(0,0,0,0.5);
                }
                .card-title {
                    font-weight: 600;
                }
                .badge {
                    font-size: 0.75em;
                }
                .border-left-primary {
                    border-left: 0.25rem solid #007bff !important;
                }
                .border-left-success {
                    border-left: 0.25rem solid #1cc88a !important;
                }
                .border-left-info {
                    border-left: 0.25rem solid #36b9cc !important;
                }
                .border-left-warning {
                    border-left: 0.25rem solid #f6c23e !important;
                }
                .activity-item {
                    padding-bottom: 10px;
                    border-bottom: 1px solid #eee;
                }
                .activity-item:last-child {
                    border-bottom: none;
                }
            `}</style>
        </div>
    );
}