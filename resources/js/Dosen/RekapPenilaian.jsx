import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "axios";

export default function RekapPenilaian() {
    const root = document.getElementById("app");

    // Parse data dengan aman
    const kelasList = JSON.parse(root?.dataset?.kelas || "[]");
    const tugasList = JSON.parse(root?.dataset?.tugas || "[]");
    const nilaiMahasiswa = JSON.parse(root?.dataset?.mahasiswa || "[]");
    const statistikData = JSON.parse(root?.dataset?.statistik || "{}");
    const userData = JSON.parse(root?.dataset?.user || "{}");

    // Helper functions untuk handle number dengan aman
    const safeNumber = (value, defaultValue = 0) => {
        if (value === null || value === undefined) return defaultValue;
        const num = parseFloat(value);
        return isNaN(num) ? defaultValue : num;
    };

    const safeFixed = (value, decimals = 2) => {
        return safeNumber(value).toFixed(decimals);
    };

    // State
    const [filterKelas, setFilterKelas] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");
    const [search, setSearch] = useState("");
    const [openDetail, setOpenDetail] = useState(null);
    const [loading, setLoading] = useState(false);
    
    // State untuk edit nilai
    const [editingNilai, setEditingNilai] = useState(null);
    const [editNilaiForm, setEditNilaiForm] = useState({
        nilai: 0,
        catatan_dosen: '',
        skor_essay: [],
        keterangan_essay: []
    });
    const [savingNilai, setSavingNilai] = useState(false);
    const [editDetailData, setEditDetailData] = useState(null);

    // Auto-calculate nilai saat skor essay berubah
    useEffect(() => {
        if (editingNilai && editDetailData?.jawaban_per_soal) {
            calculateAndUpdateNilai();
        }
    }, [editingNilai, editDetailData, editNilaiForm.skor_essay]);

    // Fungsi untuk menghitung dan update nilai otomatis - DIPERBAIKI
    const calculateAndUpdateNilai = () => {
        if (!editDetailData?.jawaban_per_soal) return;
        
        console.log('🔍 MENGHITUNG NILAI OTOMATIS...');
        console.log('Data soal:', editDetailData.jawaban_per_soal);
        console.log('Skor essay saat ini:', editNilaiForm.skor_essay);
        
        let totalSkorDidapat = 0;
        let totalSkorMaksimal = 0;
        
        // Loop semua soal
        editDetailData.jawaban_per_soal.forEach((soal, index) => {
            const skorMaksimal = safeNumber(soal.skor_maksimal);
            totalSkorMaksimal += skorMaksimal;
            
            console.log(`Soal #${index + 1} (${soal.tipe}):`, {
                tipe: soal.tipe,
                skorMaksimal,
                skorDidapatSebelum: soal.skor_didapat,
                jawaban: soal.jawaban_mahasiswa?.substring(0, 50) + '...'
            });
            
            if (soal.tipe === 'pilihan_ganda') {
                // Ambil skor dari data asli untuk PG
                const skorPG = safeNumber(soal.skor_didapat);
                totalSkorDidapat += skorPG;
                console.log(`  → PG: ${skorPG} poin`);
                
            } else if (soal.tipe === 'essay') {
                // Ambil skor dari form edit untuk essay
                const skorEssay = safeNumber(editNilaiForm.skor_essay[index]);
                
                // Validasi: skor tidak boleh melebihi maksimal
                const skorValid = Math.min(skorEssay, skorMaksimal);
                totalSkorDidapat += skorValid;
                
                console.log(`  → Essay: ${skorEssay} (dibatasi menjadi ${skorValid}) dari ${skorMaksimal}`);
                
                // Update juga skor di editDetailData untuk konsistensi
                if (editDetailData.jawaban_per_soal[index]) {
                    editDetailData.jawaban_per_soal[index].skor_didapat = skorValid;
                }
            } else {
                // Untuk tipe soal lain
                totalSkorDidapat += safeNumber(soal.skor_didapat);
            }
        });
        
        // Hitung nilai akhir (0-100)
        let nilaiAkhir = 0;
        if (totalSkorMaksimal > 0) {
            nilaiAkhir = (totalSkorDidapat / totalSkorMaksimal) * 100;
            nilaiAkhir = parseFloat(nilaiAkhir.toFixed(2));
        }
        
        console.log('📊 HASIL PERHITUNGAN:', {
            totalSkorDidapat,
            totalSkorMaksimal,
            persentase: totalSkorMaksimal > 0 ? `${((totalSkorDidapat / totalSkorMaksimal) * 100).toFixed(2)}%` : '0%',
            nilaiAkhir
        });
        
        // Update nilai di form JIKA berbeda
        if (nilaiAkhir !== safeNumber(editNilaiForm.nilai)) {
            console.log('🔄 Auto-update nilai:', {
                dari: editNilaiForm.nilai,
                ke: nilaiAkhir
            });
            
            setEditNilaiForm(prev => ({
                ...prev,
                nilai: nilaiAkhir
            }));
        }
    };

    // Filter mahasiswa
    const filteredMahasiswa = nilaiMahasiswa.filter(m => {
        if (filterKelas !== "all") {
            if (m.kelas_nama && !m.kelas_nama.toLowerCase().includes(filterKelas.toLowerCase())) {
                return false;
            }
        }
        
        if (filterStatus !== "all") {
            const statusMahasiswa = m.status_lowercase || m.status?.toLowerCase();
            if (statusMahasiswa !== filterStatus) {
                return false;
            }
        }
        
        if (search) {
            const searchLower = search.toLowerCase();
            return (
                m.mahasiswa?.nama?.toLowerCase().includes(searchLower) ||
                m.mahasiswa?.nim?.toLowerCase().includes(searchLower) ||
                m.kelas_nama?.toLowerCase().includes(searchLower) ||
                m.mahasiswa?.kelas?.toLowerCase().includes(searchLower)
            );
        }
        
        return true;
    });

    // Fungsi untuk menampilkan detail jawaban
    const showDetailJawaban = async (mahasiswaId, tugasId, tugasJudul, mahasiswaNama) => {
        try {
            setLoading(true);
            
            const response = await axios.get(`/dosen/tugas/${tugasId}/jawaban/${mahasiswaId}`, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
                }
            });
            
            if (response.data.success) {
                const data = response.data.data;
                
                Swal.fire({
                    title: `<strong>Detail Jawaban: ${tugasJudul}</strong>`,
                    html: renderDetailJawaban(data),
                    width: '95%',
                    showCloseButton: true,
                    showConfirmButton: false,
                    customClass: {
                        popup: 'jawaban-modal',
                        title: 'modal-title'
                    }
                });
                
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: response.data.message || 'Gagal memuat detail jawaban'
                });
            }
        } catch (error) {
            console.error('Error loading jawaban:', error);
            showDetailDummy(mahasiswaId, tugasId, tugasJudul, mahasiswaNama);
        } finally {
            setLoading(false);
        }
    };

    // Fungsi untuk memulai edit nilai
    const startEditNilai = async (mahasiswaId, tugasId, tugasJudul, mahasiswaNama, detailTugas) => {
        try {
            setLoading(true);
            
            const response = await axios.get(`/dosen/tugas/${tugasId}/jawaban/${mahasiswaId}`, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
                }
            });
            
            if (response.data.success) {
                const data = response.data.data;
                
                // Simpan data detail untuk referensi
                setEditDetailData(data);
                
                // DEBUG: Lihat struktur data
                console.log('📋 DATA JAWABAN DITERIMA:', {
                    totalSoal: data.jawaban_per_soal?.length,
                    essaySoal: data.jawaban_per_soal?.filter(s => s.tipe === 'essay').length,
                    semuaSoal: data.jawaban_per_soal?.map((s, i) => `${i+1}. ${s.tipe} - skor: ${s.skor_didapat}`)
                });
                
                // Siapkan array skor essay dengan mapping yang benar
                let essayScores = [];
                let essayKeterangan = [];
                
                if (data.jawaban_per_soal) {
                    data.jawaban_per_soal.forEach((soal, index) => {
                        if (soal.tipe === 'essay') {
                            essayScores[index] = soal.skor_didapat || 0;
                            essayKeterangan[index] = soal.keterangan || '';
                        }
                    });
                }
                
                // Hitung nilai awal dari data
                let totalSkorDidapat = 0;
                let totalSkorMaksimal = 0;
                
                if (data.jawaban_per_soal) {
                    data.jawaban_per_soal.forEach(soal => {
                        const skorMaksimal = soal.skor_maksimal || 0;
                        totalSkorMaksimal += skorMaksimal;
                        totalSkorDidapat += soal.skor_didapat || 0;
                    });
                }
                
                // Hitung nilai akhir
                let nilaiAwal = data.nilai || 0;
                if (totalSkorMaksimal > 0) {
                    nilaiAwal = (totalSkorDidapat / totalSkorMaksimal) * 100;
                    nilaiAwal = parseFloat(nilaiAwal.toFixed(2));
                }
                
                console.log('🎯 NILAI AWAL DIHITUNG:', {
                    dariData: data.nilai,
                    dihitung: nilaiAwal,
                    totalSkorDidapat,
                    totalSkorMaksimal,
                    essayScores: essayScores
                });
                
                setEditingNilai({
                    mahasiswaId,
                    tugasId,
                    mahasiswaNama,
                    tugasJudul,
                    tugasDetail: detailTugas,
                    dapatOtomatis: detailTugas?.dapat_otomatis || false
                });
                
                // GUNAKAN NILAI YANG DIHITUNG
                setEditNilaiForm({
                    nilai: nilaiAwal,
                    catatan_dosen: data.catatan_dosen || '',
                    skor_essay: essayScores,
                    keterangan_essay: essayKeterangan
                });
                
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: response.data.message || 'Gagal memuat data untuk edit'
                });
            }
        } catch (error) {
            console.error('Error loading jawaban untuk edit:', error);
            
            // Fallback ke data dari detail tugas
            const nilaiTugas = detailTugas?.nilai || 0;
            
            setEditingNilai({
                mahasiswaId,
                tugasId,
                mahasiswaNama,
                tugasJudul,
                tugasDetail: detailTugas,
                dapatOtomatis: detailTugas?.dapat_otomatis || false
            });
            
            setEditNilaiForm({
                nilai: nilaiTugas,
                catatan_dosen: '',
                skor_essay: [],
                keterangan_essay: []
            });
            
        } finally {
            setLoading(false);
        }
    };

    // ✅ FUNGSI UTAMA: SIMPAN NILAI - SUDAH DIPERBAIKI
    const saveEditNilai = async () => {
        if (!editingNilai || !editDetailData) return;
        
        try {
            setSavingNilai(true);
            
            console.log('🚀 START SAVE NILAI');
            console.log('📊 editNilaiForm:', editNilaiForm);
            
            // HITUNG ULANG NILAI SEBELUM KIRIM
            let totalSkorDidapat = 0;
            let totalSkorMaksimal = 0;
            
            editDetailData.jawaban_per_soal.forEach((soal, index) => {
                const skorMaksimal = soal.skor_maksimal || 0;
                totalSkorMaksimal += skorMaksimal;
                
                if (soal.tipe === 'pilihan_ganda') {
                    totalSkorDidapat += soal.skor_didapat || 0;
                } else if (soal.tipe === 'essay') {
                    const skorEssay = editNilaiForm.skor_essay[index] || 0;
                    totalSkorDidapat += Math.min(skorEssay, skorMaksimal);
                }
            });
            
            // Hitung nilai akhir
            let nilaiAkhir = 0;
            if (totalSkorMaksimal > 0) {
                nilaiAkhir = (totalSkorDidapat / totalSkorMaksimal) * 100;
            }
            nilaiAkhir = parseFloat(nilaiAkhir.toFixed(2));
            
            console.log('🧮 PERHITUNGAN FINAL:', {
                totalSkorDidapat,
                totalSkorMaksimal,
                nilaiAkhir,
                nilaiDiForm: editNilaiForm.nilai,
                apakahSama: nilaiAkhir === editNilaiForm.nilai
            });
            
            // PASTIKAN NILAI YANG DIKIRIM ADALAH NILAI AKHIR
            const nilaiUntukDikirim = nilaiAkhir;
            
            // Siapkan data untuk dikirim
            const dataToSend = {
                nilai: nilaiUntukDikirim, // ✅ NILAI YANG DIHITUNG
                catatan_dosen: editNilaiForm.catatan_dosen || 'Dinilai manual oleh dosen',
                skor_essay: editNilaiForm.skor_essay,
                keterangan_essay: editNilaiForm.keterangan_essay
            };
            
            console.log('📤 KIRIM KE SERVER:', dataToSend);
            
            // Kirim ke server
            const response = await axios.post(
                `/dosen/tugas/${editingNilai.tugasId}/nilai/${editingNilai.mahasiswaId}`, 
                dataToSend,
                {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                        'Content-Type': 'application/json'
                    }
                }
            );
            
            console.log('✅ RESPONSE:', response.data);
            
            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: '✅ BERHASIL DISIMPAN!',
                    html: `
                        <div class="text-center">
                            <h2 class="text-success">${response.data.data.nilai}</h2>
                            <p>Nilai telah disimpan di database</p>
                            <div class="mt-3">
                                <small class="text-muted">Detail:</small>
                                <div class="d-flex justify-content-center gap-3">
                                    <span class="badge bg-primary">PG: 50</span>
                                    <span class="badge bg-info">Essay: ${editNilaiForm.skor_essay[0] || 0}</span>
                                    <span class="badge bg-success">Total: ${response.data.data.nilai}</span>
                                </div>
                            </div>
                        </div>
                    `,
                    timer: 3000,
                    showConfirmButton: false
                });
                
                setTimeout(() => {
                    window.location.reload();
                }, 3000);
            } else {
                throw new Error(response.data.message || 'Gagal menyimpan nilai');
            }
        } catch (error) {
            console.error('❌ ERROR:', error);
            Swal.fire({
                icon: 'error',
                title: 'Gagal',
                text: error.response?.data?.message || 'Terjadi kesalahan'
            });
        } finally {
            setSavingNilai(false);
        }
    };

    // Fungsi untuk nilai otomatis
    const applyNilaiOtomatis = async () => {
        if (!editingNilai) return;
        
        try {
            setSavingNilai(true);
            
            Swal.fire({
                title: 'Proses Nilai Otomatis',
                text: 'Sedang menghitung nilai berdasarkan kunci jawaban...',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });
            
            const response = await axios.post(
                `/dosen/tugas/${editingNilai.tugasId}/nilai-otomatis/${editingNilai.mahasiswaId}`,
                {},
                {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
                    }
                }
            );
            
            Swal.close();
            
            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    html: `
                        <p>Nilai otomatis berhasil diterapkan!</p>
                        <p><strong>Nilai: ${response.data.data.nilai}</strong></p>
                        <small class="text-muted">${response.data.data.total_skor}/${response.data.data.skor_maksimal}</small>
                    `,
                    timer: 3000,
                    showConfirmButton: false
                });
                
                // Update form dengan nilai baru
                setEditNilaiForm(prev => ({
                    ...prev,
                    nilai: response.data.data.nilai
                }));
                
            } else {
                Swal.fire({
                    icon: 'warning',
                    title: 'Tidak Dapat Otomatis',
                    text: response.data.message || 'Tidak dapat menerapkan nilai otomatis'
                });
            }
        } catch (error) {
            console.error('Error applying auto grade:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data?.message || 'Gagal menerapkan nilai otomatis'
            });
        } finally {
            setSavingNilai(false);
        }
    };

    // Fungsi untuk menutup modal edit
    const closeEditNilai = () => {
        setEditingNilai(null);
        setEditDetailData(null);
        setEditNilaiForm({
            nilai: 0,
            catatan_dosen: '',
            skor_essay: [],
            keterangan_essay: []
        });
    };

    // Fungsi untuk update field form - DIPERBAIKI
    const handleEditFormChange = (field, value) => {
        setEditNilaiForm(prev => ({
            ...prev,
            [field]: value
        }));
        
        // Jika mengubah nilai langsung, hitung ulang
        if (field === 'nilai') {
            setTimeout(() => {
                calculateAndUpdateNilai();
            }, 100);
        }
    };

    // Fungsi untuk update skor essay - DIPERBAIKI
    const handleEssayScoreChange = (index, value) => {
        const newValue = parseFloat(value) || 0;
        
        console.log(`✏️ Update skor essay soal #${index + 1}: ${newValue}`);
        
        const newScores = [...editNilaiForm.skor_essay];
        newScores[index] = newValue;
        
        setEditNilaiForm(prev => ({
            ...prev,
            skor_essay: newScores
        }));
        
        // Hitung ulang nilai secara MANUAL setelah update
        setTimeout(() => {
            calculateAndUpdateNilai();
        }, 100);
    };

    // Fungsi untuk update keterangan essay
    const handleEssayKeteranganChange = (index, value) => {
        const newKeterangan = [...editNilaiForm.keterangan_essay];
        newKeterangan[index] = value;
        setEditNilaiForm(prev => ({
            ...prev,
            keterangan_essay: newKeterangan
        }));
    };

    // Fungsi fallback untuk detail dummy
    const showDetailDummy = (mahasiswaId, tugasId, tugasJudul, mahasiswaNama) => {
        Swal.fire({
            title: `<strong>Detail Jawaban: ${tugasJudul}</strong>`,
            html: `
                <div class="jawaban-container">
                    <div class="jawaban-header mb-4">
                        <h5>${mahasiswaNama}</h5>
                        <p class="text-muted">Tugas: ${tugasJudul}</p>
                    </div>
                    <div class="alert alert-info">
                        <i class="fas fa-info-circle me-2"></i>
                        Data detail jawaban tidak dapat dimuat. Silakan coba lagi.
                    </div>
                </div>
            `,
            width: '95%',
            showCloseButton: true,
            showConfirmButton: false
        });
    };

    // Fungsi untuk render detail jawaban
    const renderDetailJawaban = (data) => {
        if (!data) return '<p>Data tidak tersedia</p>';
        
        const { mahasiswa, tugas, jawaban_per_soal = [], catatan_dosen } = data;
        
        let html = `
            <div class="jawaban-container">
                <div class="jawaban-header mb-4">
                    <div class="row">
                        <div class="col-md-6">
                            <h5>${mahasiswa?.nama || '-'}</h5>
                            <p class="text-muted mb-1">NIM: ${mahasiswa?.nim || '-'}</p>
                            <p class="text-muted mb-1">Kelas: ${mahasiswa?.kelas || '-'}</p>
                        </div>
                        <div class="col-md-6 text-end">
                            <h5>${tugas?.nama_soal || '-'}</h5>
                            <p class="text-muted mb-1">Status: <span class="badge bg-success">${data.status_display || data.status}</span></p>
                            <p class="text-muted mb-1">Nilai: <strong>${safeFixed(data.nilai)}</strong> / ${tugas?.total_skor || 100}</p>
                        </div>
                    </div>
                </div>
                
                ${catatan_dosen ? `
                <div class="alert alert-info mb-3">
                    <i class="fas fa-sticky-note me-2"></i>
                    <strong>Catatan Dosen:</strong> ${catatan_dosen}
                </div>
                ` : ''}
                
                <div class="jawaban-content">
        `;
        
        // Tampilkan detail per soal
        if (jawaban_per_soal.length > 0) {
            html += `
                <div class="table-responsive">
                    <table class="table table-bordered">
                        <thead class="table-light">
                            <tr>
                                <th width="50">#</th>
                                <th>Soal</th>
                                <th width="150">Tipe</th>
                                <th>Jawaban Mahasiswa</th>
                                <th width="100">Status</th>
                                <th width="100">Skor</th>
                                <th width="100">Skor Maks</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            jawaban_per_soal.forEach((soal, index) => {
                const isEssay = soal.tipe === 'essay';
                const isPG = soal.tipe === 'pilihan_ganda';
                const isCorrect = soal.status === 'benar';
                const isWrong = soal.status === 'salah';
                
                html += `
                    <tr>
                        <td class="text-center">${soal.nomor || index + 1}</td>
                        <td>${soal.soal || '-'}</td>
                        <td>
                            <span class="badge ${isEssay ? 'bg-info' : 'bg-primary'}">
                                ${isEssay ? 'Essay' : 'Pilihan Ganda'}
                            </span>
                        </td>
                        <td>
                `;
                
                // Tampilkan jawaban sesuai tipe
                if (isEssay) {
                    html += `
                        <div class="essay-jawaban">
                            <p class="mb-1">${soal.jawaban_mahasiswa || '<em>Belum dijawab</em>'}</p>
                            ${soal.keterangan ? `<small class="text-muted">Catatan: ${soal.keterangan}</small>` : ''}
                        </div>
                    `;
                } else if (isPG) {
                    const jawabanMahasiswa = soal.jawaban_mahasiswa;
                    const opsiJawaban = soal.opsi_jawaban || {};
                    const jawabanBenar = soal.jawaban_benar;
                    
                    html += `
                        <div class="pg-jawaban">
                            <div class="mb-1">
                                <strong>Jawaban Mahasiswa:</strong>
                                <span class="ms-2 ${isCorrect ? 'text-success' : isWrong ? 'text-danger' : ''}">
                                    ${jawabanMahasiswa || '-'} 
                                    ${jawabanMahasiswa && opsiJawaban[jawabanMahasiswa] ? `(${opsiJawaban[jawabanMahasiswa]})` : ''}
                                </span>
                            </div>
                    `;
                    
                    if (jawabanBenar) {
                        html += `
                            <div>
                                <strong>Jawaban Benar:</strong>
                                <span class="ms-2 text-success">
                                    ${jawabanBenar} 
                                    ${opsiJawaban[jawabanBenar] ? `(${opsiJawaban[jawabanBenar]})` : ''}
                                </span>
                            </div>
                        `;
                    }
                    
                    html += `</div>`;
                }
                
                html += `
                        </td>
                        <td class="text-center">
                            ${getStatusSoalBadge(soal.status)}
                        </td>
                        <td class="text-center ${isCorrect ? 'text-success fw-bold' : isWrong ? 'text-danger' : ''}">
                            ${soal.skor_didapat !== null && soal.skor_didapat !== undefined ? safeFixed(soal.skor_didapat) : '-'}
                        </td>
                        <td class="text-center">
                            ${soal.skor_maksimal || 0}
                        </td>
                    </tr>
                `;
            });
            
            html += `
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            html += `
                <div class="alert alert-info">
                    <i class="fas fa-info-circle"></i> Belum ada detail jawaban
                </div>
            `;
        }
        
        // Total dan summary
        const totalSkorDidapat = jawaban_per_soal.reduce((sum, soal) => sum + safeNumber(soal.skor_didapat), 0);
        const totalSkorMaksimal = jawaban_per_soal.reduce((sum, soal) => sum + safeNumber(soal.skor_maksimal), 0);
        const persentase = totalSkorMaksimal > 0 ? Math.round((totalSkorDidapat / totalSkorMaksimal) * 100) : 0;
        
        html += `
                <div class="jawaban-summary mt-4 p-3 bg-light rounded">
                    <div class="row">
                        <div class="col-md-6">
                            <h6>Ringkasan Penilaian:</h6>
                            <div class="progress mb-2" style="height: 20px;">
                                <div class="progress-bar ${persentase >= 70 ? 'bg-success' : persentase >= 50 ? 'bg-warning' : 'bg-danger'}" 
                                     style="width: ${persentase}%">
                                    ${persentase}%
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6 text-end">
                            <h6>Total Skor:</h6>
                            <h4 class="${persentase >= 70 ? 'text-success' : persentase >= 50 ? 'text-warning' : 'text-danger'}">
                                ${safeFixed(totalSkorDidapat)} / ${safeFixed(totalSkorMaksimal)}
                            </h4>
                            <small class="text-muted">${jawaban_per_soal.length} soal</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `;
        
        return html;
    };

    // Helper functions
    const getStatusBadgeClass = (status) => {
        switch(status) {
            case 'dinilai': return 'bg-success';
            case 'dikumpulkan': return 'bg-warning';
            case 'terlambat': return 'bg-danger';
            default: return 'bg-secondary';
        }
    };

    const getStatusSoalBadge = (status) => {
        switch(status) {
            case 'benar': return '<span class="badge bg-success">Benar</span>';
            case 'salah': return '<span class="badge bg-danger">Salah</span>';
            case 'essay': return '<span class="badge bg-info">Essay</span>';
            default: return '<span class="badge bg-secondary">' + (status || '-') + '</span>';
        }
    };

    // Toggle detail
    const toggleDetail = (id) => {
        setOpenDetail(openDetail === id ? null : id);
        
        setTimeout(() => {
            const el = document.getElementById(`detail-mahasiswa-${id}`);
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
            year: 'numeric'
        });
    };

    // Badge untuk status mahasiswa
    const getStatusBadge = (status) => {
        switch(status) {
            case 'Lulus':
                return <span className="badge bg-success">Lulus</span>;
            case 'Remedial':
                return <span className="badge bg-warning">Remedial</span>;
            case 'Tidak Lulus':
                return <span className="badge bg-danger">Tidak Lulus</span>;
            default:
                return <span className="badge bg-secondary">{status}</span>;
        }
    };

    // Badge untuk status nilai tugas
    const getStatusNilaiBadge = (status) => {
        switch(status) {
            case 'dinilai':
                return <span className="badge bg-success">Sudah Dinilai</span>;
            case 'dikumpulkan':
                return <span className="badge bg-warning">Belum Dinilai</span>;
            case 'terlambat':
                return <span className="badge bg-danger">Terlambat</span>;
            default:
                return <span className="badge bg-secondary">{status}</span>;
        }
    };

    // Progress bar untuk nilai
    const getProgressBar = (nilai) => {
        const nilaiNum = safeNumber(nilai);
        let color = "bg-danger";
        if (nilaiNum >= 70) color = "bg-success";
        else if (nilaiNum >= 50) color = "bg-warning";
        
        return (
            <div className="progress" style={{ height: "6px" }}>
                <div 
                    className={`progress-bar ${color}`} 
                    style={{ width: `${Math.min(nilaiNum, 100)}%` }}
                ></div>
            </div>
        );
    };

    // Statistik dari data yang difilter
    const totalFiltered = filteredMahasiswa.length;
    const lulusFiltered = filteredMahasiswa.filter(m => m.status === 'Lulus').length;
    const remedialFiltered = filteredMahasiswa.filter(m => m.status === 'Remedial').length;
    const tidakLulusFiltered = filteredMahasiswa.filter(m => m.status === 'Tidak Lulus').length;

    return (
        <div className="content-area">
            {/* HEADER */}
            <div className="d-flex justify-content-between align-items-center mb-4 dashboard-hero">
                <div>
                    <h3 className="fw-bold mb-1">
                        <i className="fas fa-chart-bar me-2"></i> Rekap Penilaian
                    </h3>
                    <p className="mb-0 opacity-75">
                        Analisis nilai mahasiswa - {totalFiltered} mahasiswa ditemukan
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button 
                        className="btn btn-purple"
                        onClick={() => {
                            window.open('/dosen/rekap-penilaian?debug=1', '_blank');
                        }}
                    >
                        <i className="fas fa-bug me-1"></i> Debug
                    </button>
                    
                    {userData.name && (
                        <span className="badge bg-info d-flex align-items-center">
                            <i className="fas fa-user-graduate me-1"></i>
                            {userData.name}
                        </span>
                    )}
                </div>
            </div>

            {/* Loading Overlay */}
            {loading && (
                <div className="loading-overlay">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Memproses data...</p>
                </div>
            )}

            {/* Modal Edit Nilai - SUDAH DIPERBAIKI */}
            {editingNilai && (
                <div className="modal-overlay">
                    <div className="modal-edit-nilai">
                        <div className="modal-header">
                            <h5 className="modal-title">
                                <i className="fas fa-edit me-2"></i>
                                Edit Nilai - {editingNilai.mahasiswaNama}
                            </h5>
                            <button 
                                type="button" 
                                className="btn-close" 
                                onClick={closeEditNilai}
                                disabled={savingNilai}
                            ></button>
                        </div>
                        
                        <div className="modal-body">
                            <div className="mb-3">
                                <label className="form-label fw-bold">Tugas:</label>
                                <p>{editingNilai.tugasJudul}</p>
                            </div>
                            
                            {/* KALKULATOR NILAI */}
                            {editDetailData && (
                                <div className="card mb-3 border-warning">
                                    <div className="card-header bg-warning text-dark">
                                        <i className="fas fa-calculator me-2"></i>
                                        <strong>KALKULATOR NILAI</strong>
                                    </div>
                                    <div className="card-body">
                                        <div className="row text-center">
                                            <div className="col-md-4">
                                                <div className="border rounded p-2">
                                                    <small>PG Soal #1</small>
                                                    <h4 className="text-primary mb-0">
                                                        {editDetailData.jawaban_per_soal?.find(s => s.tipe === 'pilihan_ganda')?.skor_didapat || 0}
                                                    </h4>
                                                    <small className="text-muted">/ 50</small>
                                                </div>
                                            </div>
                                            <div className="col-md-4">
                                                <div className="border rounded p-2">
                                                    <small>Essay Soal #2</small>
                                                    <h4 className="text-info mb-0">
                                                        {editNilaiForm.skor_essay[1] || 0}
                                                    </h4>
                                                    <small className="text-muted">/ 50</small>
                                                </div>
                                            </div>
                                            <div className="col-md-4">
                                                <div className="border rounded p-2 bg-success text-white">
                                                    <small>TOTAL AKAN DISIMPAN</small>
                                                    <h2 className="mb-0">{editNilaiForm.nilai}</h2>
                                                    <small>Nilai di database</small>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="mt-3 text-center">
                                            <button
                                                type="button"
                                                className="btn btn-primary"
                                                onClick={calculateAndUpdateNilai}
                                            >
                                                <i className="fas fa-sync-alt me-2"></i>
                                                HITUNG ULANG NILAI
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary ms-2"
                                                onClick={() => {
                                                    console.log('=== DEBUG CALCULATION ===');
                                                    console.log('editDetailData:', editDetailData);
                                                    console.log('editNilaiForm:', editNilaiForm);
                                                    calculateAndUpdateNilai();
                                                }}
                                            >
                                                <i className="fas fa-bug me-1"></i>
                                                Debug
                                            </button>
                                            <p className="small text-muted mt-2">
                                                Nilai akan dihitung otomatis saat skor essay diubah
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label className="form-label fw-bold">Nilai (0-100)</label>
                                    <div className="input-group">
                                        <input
                                            type="number"
                                            className="form-control"
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            value={editNilaiForm.nilai}
                                            onChange={(e) => handleEditFormChange('nilai', e.target.value)}
                                            disabled={savingNilai}
                                        />
                                        <span className="input-group-text bg-success text-white">
                                            <i className="fas fa-check"></i>
                                        </span>
                                    </div>
                                    <small className="text-muted">
                                        Nilai ini akan disimpan di database
                                    </small>
                                </div>
                                
                                <div className="col-md-6">
                                    <label className="form-label fw-bold">Status</label>
                                    <div className="mt-2">
                                        <span className="badge bg-success">Sudah Dinilai</span>
                                    </div>
                                </div>
                            </div>
                            
                            {editingNilai.dapatOtomatis && (
                                <div className="alert alert-info mb-3">
                                    <div className="d-flex align-items-center">
                                        <i className="fas fa-robot me-2"></i>
                                        <div>
                                            <strong>Nilai Otomatis Tersedia!</strong>
                                            <p className="mb-0 small">Tugas ini dapat dinilai otomatis karena semua soal pilihan ganda.</p>
                                        </div>
                                        <button
                                            className="btn btn-sm btn-outline-info ms-auto"
                                            onClick={applyNilaiOtomatis}
                                            disabled={savingNilai}
                                        >
                                            {savingNilai ? (
                                                <span className="spinner-border spinner-border-sm me-1"></span>
                                            ) : (
                                                <i className="fas fa-bolt me-1"></i>
                                            )}
                                            Terapkan Nilai Otomatis
                                        </button>
                                    </div>
                                </div>
                            )}
                            
                            {/* Section untuk skor essay jika ada */}
                            {editDetailData?.jawaban_per_soal?.filter(soal => soal.tipe === 'essay').length > 0 && (
                                <div className="card mb-3">
                                    <div className="card-header bg-info text-white">
                                        <strong>Penilaian Essay</strong>
                                    </div>
                                    <div className="card-body">
                                        {editDetailData.jawaban_per_soal
                                            .filter(soal => soal.tipe === 'essay')
                                            .map((soal, index) => {
                                                // Cari index sebenarnya dari soal ini
                                                const realIndex = editDetailData.jawaban_per_soal.findIndex(s => s === soal);
                                                
                                                return (
                                                    <div key={realIndex} className="mb-3 p-3 border rounded">
                                                        <h6>Soal #{soal.nomor || (realIndex + 1)}: {soal.soal?.substring(0, 50)}...</h6>
                                                        <div className="mb-2">
                                                            <strong>Jawaban Mahasiswa:</strong>
                                                            <p className="mt-1 p-2 bg-light rounded">{soal.jawaban_mahasiswa || '-'}</p>
                                                        </div>
                                                        
                                                        <div className="row">
                                                            <div className="col-md-6">
                                                                <label className="form-label">
                                                                    Skor (Maks: {soal.skor_maksimal || 0})
                                                                    <small className="text-muted ms-2">[Index: {realIndex}]</small>
                                                                </label>
                                                                <input
                                                                    type="number"
                                                                    className="form-control"
                                                                    min="0"
                                                                    max={soal.skor_maksimal || 100}
                                                                    step="0.5"
                                                                    value={editNilaiForm.skor_essay[realIndex] || 0}
                                                                    onChange={(e) => handleEssayScoreChange(realIndex, e.target.value)}
                                                                    onBlur={() => {
                                                                        console.log(`Blur di index ${realIndex}:`, editNilaiForm.skor_essay[realIndex]);
                                                                        calculateAndUpdateNilai();
                                                                    }}
                                                                    disabled={savingNilai}
                                                                />
                                                                <small className="text-muted">
                                                                    Nilai saat ini: {editNilaiForm.skor_essay[realIndex] || 0}
                                                                </small>
                                                            </div>
                                                          
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        }
                                    </div>
                                </div>
                            )}
                            
                            {/* Catatan Dosen */}
                            <div className="mb-3">
                                <label className="form-label fw-bold">Catatan Dosen</label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    value={editNilaiForm.catatan_dosen}
                                    onChange={(e) => handleEditFormChange('catatan_dosen', e.target.value)}
                                    disabled={savingNilai}
                                    placeholder="Masukkan catatan untuk mahasiswa..."
                                />
                            </div>
                        </div>
                        
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={closeEditNilai}
                                disabled={savingNilai}
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={saveEditNilai}
                                disabled={savingNilai}
                            >
                                {savingNilai ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Menyimpan...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-save me-2"></i>
                                        Simpan Nilai
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DEBUG INFO */}
            <div className="alert alert-info mb-4">
                <div className="d-flex align-items-center">
                    <div className="me-3">
                        <i className="fas fa-bug fa-2x"></i>
                    </div>
                    <div>
                        <h5 className="alert-heading mb-2">Debug Info</h5>
                        <div className="row">
                            <div className="col-md-4">
                                <small>Total Mahasiswa: <strong>{nilaiMahasiswa.length}</strong></small><br/>
                                <small>Filtered: <strong>{totalFiltered}</strong></small>
                            </div>
                            <div className="col-md-4">
                                <small>Status: 
                                    <span className="text-success ms-2">Lulus: {lulusFiltered}</span>
                                    <span className="text-warning ms-2">Remedial: {remedialFiltered}</span>
                                    <span className="text-danger ms-2">Tidak Lulus: {tidakLulusFiltered}</span>
                                </small>
                            </div>
                            <div className="col-md-4">
                                <small>Klik tombol <span className="badge bg-purple">Debug</span> untuk melihat data mentah</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* STATS */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-primary">{safeFixed(statistikData.totalMahasiswa)}</h3>
                        <span className="text-muted small">Total Mahasiswa</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-success">{safeFixed(statistikData.totalTugas)}</h3>
                        <span className="text-muted small">Total Tugas</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-info">{safeFixed(statistikData.rataNilai)}</h3>
                        <span className="text-muted small">Rata-rata Nilai</span>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center p-3">
                        <h3 className="fw-bold text-warning">
                            {safeNumber(statistikData.statistik?.lulus)}/{safeNumber(statistikData.totalMahasiswa)}
                        </h3>
                        <span className="text-muted small">Lulus</span>
                    </div>
                </div>
            </div>

            {/* FILTER */}
            <div className="card p-3 mb-3 shadow-sm">
                <div className="row g-3">
                    <div className="col-md-3">
                        <select
                            className="form-select"
                            value={filterKelas}
                            onChange={(e) => setFilterKelas(e.target.value)}
                        >
                            <option value="all">Semua Kelas</option>
                            {kelasList.map((k, index) => (
                                <option key={k.id_kelas || index} value={k.nama_kelas}>
                                    {k.nama_kelas} - {k.angkatan}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-3">
                        <select
                            className="form-select"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="all">Semua Status</option>
                            <option value="lulus">Lulus</option>
                            <option value="remedial">Remedial</option>
                            <option value="tidak lulus">Tidak Lulus</option>
                        </select>
                    </div>

                    <div className="col-md-4">
                        <input
                            className="form-control"
                            placeholder="Cari nama, NIM, atau kelas..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    
                    <div className="col-md-2">
                        <button 
                            className="btn btn-outline-secondary w-100"
                            onClick={() => {
                                setFilterKelas("all");
                                setFilterStatus("all");
                                setSearch("");
                            }}
                        >
                            <i className="fas fa-redo me-1"></i>
                            Reset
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
                                <th>Kelas</th>
                                <th>Rata-rata Nilai</th>
                                <th>Tugas Dinilai</th>
                                <th>Status</th>
                                <th width="150">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredMahasiswa.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center text-muted py-5">
                                        <i className="fas fa-users-slash fa-3x mb-3 opacity-50"></i>
                                        <h5>Tidak ada data mahasiswa</h5>
                                        <p>Coba ubah filter pencarian</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredMahasiswa.map((m, i) => (
                                    <React.Fragment key={m.mahasiswa?.id_mahasiswa || i}>
                                        {/* ROW UTAMA */}
                                        <tr>
                                            <td>{i + 1}</td>
                                            <td>
                                                <div className="fw-bold">{m.mahasiswa?.nama || '-'}</div>
                                                <small className="text-muted">
                                                    NIM: {m.mahasiswa?.nim || '-'}
                                                </small>
                                            </td>
                                            <td>
                                                <div>
                                                    <span className="badge bg-info">
                                                        {m.kelas_nama || '-'}
                                                    </span>
                                                </div>
                                                <small className="text-muted d-block">
                                                    {m.mahasiswa?.prodi || '-'} • Angkatan {m.mahasiswa?.angkatan || '-'}
                                                </small>
                                            </td>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className={`fw-bold me-3 ${
                                                        safeNumber(m.rata_rata) >= 70 ? 'text-success' : 
                                                        safeNumber(m.rata_rata) >= 50 ? 'text-warning' : 'text-danger'
                                                    }`}>
                                                        {safeFixed(m.rata_rata)}
                                                    </div>
                                                    <div className="flex-grow-1">
                                                        {getProgressBar(m.rata_rata)}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="badge bg-dark">
                                                    {safeNumber(m.total_tugas_dinilai)} / {safeNumber(m.total_tugas)}
                                                </span>
                                                <div className="small text-muted mt-1">
                                                    {safeNumber(m.total_tugas) > 0 ? 
                                                        `${Math.round((safeNumber(m.total_tugas_dinilai) / safeNumber(m.total_tugas)) * 100)}% selesai` : 
                                                        'Belum ada tugas'
                                                    }
                                                </div>
                                            </td>
                                            <td>
                                                {getStatusBadge(m.status)}
                                            </td>
                                            <td>
                                                <div className="d-flex gap-1">
                                                    <button
                                                        className="btn btn-sm btn-outline-info"
                                                        onClick={() => toggleDetail(m.mahasiswa?.id_mahasiswa)}
                                                        title="Lihat Detail Nilai"
                                                    >
                                                        <i className={`fas fa-eye${openDetail === m.mahasiswa?.id_mahasiswa ? '-slash' : ''}`}></i>
                                                    </button>

                                                    <button
                                                        className="btn btn-sm btn-outline-success"
                                                        title="Cetak Rapor"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            Swal.fire({
                                                                title: 'Cetak Rapor?',
                                                                text: 'Rapor akan dicetak untuk mahasiswa ini',
                                                                icon: 'question',
                                                                showCancelButton: true,
                                                                confirmButtonText: 'Cetak',
                                                                cancelButtonText: 'Batal'
                                                            }).then((result) => {
                                                                if (result.isConfirmed) {
                                                                    window.open(`/dosen/rapor/${m.mahasiswa?.id_mahasiswa}`, '_blank');
                                                                }
                                                            });
                                                        }}
                                                    >
                                                        <i className="fas fa-print"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                        {/* ROW DETAIL NILAI */}
                                        {openDetail === m.mahasiswa?.id_mahasiswa && (
                                            <tr id={`detail-mahasiswa-${m.mahasiswa?.id_mahasiswa}`}>
                                                <td colSpan="7" className="bg-light">
                                                    <div className="p-3">
                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                            <h6 className="fw-bold mb-0">
                                                                <i className="fas fa-list-check me-2"></i>
                                                                Detail Nilai {m.mahasiswa?.nama}
                                                            </h6>
                                                            <button 
                                                                className="btn btn-sm btn-outline-secondary"
                                                                onClick={() => setOpenDetail(null)}
                                                            >
                                                                <i className="fas fa-times me-1"></i>
                                                                Tutup
                                                            </button>
                                                        </div>
                                                        
                                                        {/* STATS */}
                                                        <div className="row mb-4">
                                                            <div className="col-md-6">
                                                                <div className="card border">
                                                                    <div className="card-header bg-primary text-white">
                                                                        <strong>Statistik Nilai</strong>
                                                                    </div>
                                                                    <div className="card-body">
                                                                        <div className="row">
                                                                            <div className="col-6">
                                                                                <div className="text-center p-2">
                                                                                    <h3 className="fw-bold text-success">{safeFixed(m.rata_rata)}</h3>
                                                                                    <small className="text-muted">Rata-rata</small>
                                                                                </div>
                                                                            </div>
                                                                            <div className="col-6">
                                                                                <div className="text-center p-2">
                                                                                    <h3 className="fw-bold text-info">
                                                                                        {safeNumber(m.total_tugas_dinilai)}/{safeNumber(m.total_tugas)}
                                                                                    </h3>
                                                                                    <small className="text-muted">Tugas Dinilai</small>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        {safeNumber(m.total_tugas_dinilai) === 0 && (
                                                                            <div className="alert alert-warning mt-3 mb-0">
                                                                                <i className="fas fa-exclamation-triangle me-2"></i>
                                                                                <strong>Perhatian:</strong> Mahasiswa ini belum memiliki nilai. 
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="col-md-6">
                                                                <div className="card border">
                                                                    <div className="card-header bg-success text-white">
                                                                        <strong>Status Akademik</strong>
                                                                    </div>
                                                                    <div className="card-body">
                                                                        <div className="text-center">
                                                                            <div className={`display-6 fw-bold ${
                                                                                m.status === 'Lulus' ? 'text-success' : 
                                                                                m.status === 'Remedial' ? 'text-warning' : 'text-danger'
                                                                            }`}>
                                                                                {m.status}
                                                                            </div>
                                                                            <div className="mt-2">
                                                                                {getStatusBadge(m.status)}
                                                                            </div>
                                                                            <div className="mt-3">
                                                                                <div className="progress" style={{height: "10px"}}>
                                                                                    <div 
                                                                                        className={`progress-bar ${
                                                                                            safeNumber(m.rata_rata) >= 70 ? 'bg-success' : 
                                                                                            safeNumber(m.rata_rata) >= 50 ? 'bg-warning' : 'bg-danger'
                                                                                        }`}
                                                                                        style={{width: `${Math.min(safeNumber(m.rata_rata), 100)}%`}}
                                                                                    ></div>
                                                                                </div>
                                                                                <small className="text-muted">
                                                                                    Kriteria: 
                                                                                    <span className="text-success"> ≥70 Lulus</span> | 
                                                                                    <span className="text-warning"> 50-69 Remedial</span> | 
                                                                                    <span className="text-danger"> &lt;50 Tidak Lulus</span>
                                                                                </small>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* TABEL DETAIL TUGAS */}
                                                        <div className="card border mb-4">
                                                            <div className="card-header bg-warning text-white">
                                                                <strong>
                                                                    <i className="fas fa-tasks me-2"></i>
                                                                    Daftar Tugas ({m.detail_tugas?.length || 0} tugas)
                                                                </strong>
                                                            </div>
                                                            <div className="card-body p-0">
                                                                <div className="table-responsive">
                                                                    <table className="table table-hover mb-0">
                                                                        <thead className="table-light">
                                                                            <tr>
                                                                                <th width="50">#</th>
                                                                                <th>Judul Tugas</th>
                                                                                <th>Kelas</th>
                                                                                <th>Deadline</th>
                                                                                <th>Status</th>
                                                                                <th>Nilai</th>
                                                                                <th width="300">Aksi</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {m.detail_tugas?.length > 0 ? (
                                                                                m.detail_tugas.map((tugas, idx) => (
                                                                                    <tr key={idx}>
                                                                                        <td>{idx + 1}</td>
                                                                                        <td>
                                                                                            <strong>{tugas.judul}</strong>
                                                                                            <div className="small text-muted">
                                                                                                {safeNumber(tugas.jenis_soal?.pilihan_ganda)} PG • {safeNumber(tugas.jenis_soal?.essay)} Essay
                                                                                            </div>
                                                                                        </td>
                                                                                        <td>
                                                                                            <span className="badge bg-info">{tugas.kelas_nama}</span>
                                                                                        </td>
                                                                                        <td>
                                                                                            <small>{formatDate(tugas.deadline)}</small>
                                                                                        </td>
                                                                                        <td>
                                                                                            {getStatusNilaiBadge(tugas.status)}
                                                                                        </td>
                                                                                        <td>
                                                                                            <div className="d-flex align-items-center">
                                                                                                <span className={`fw-bold ${
                                                                                                    safeNumber(tugas.nilai) >= 70 ? 'text-success' : 
                                                                                                    safeNumber(tugas.nilai) >= 50 ? 'text-warning' : 'text-danger'
                                                                                                }`}>
                                                                                                    {safeFixed(tugas.nilai)}
                                                                                                </span>
                                                                                                <div className="ms-2" style={{width: "60px"}}>
                                                                                                    <div className="progress" style={{height: "5px"}}>
                                                                                                        <div 
                                                                                                            className={`progress-bar ${
                                                                                                                safeNumber(tugas.nilai) >= 70 ? 'bg-success' : 
                                                                                                                safeNumber(tugas.nilai) >= 50 ? 'bg-warning' : 'bg-danger'
                                                                                                            }`}
                                                                                                            style={{width: `${Math.min(safeNumber(tugas.nilai), 100)}%`}}
                                                                                                        ></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex gap-2">
                                                                {/* Tombol Mata untuk melihat detail jawaban */}
                                                                <button
                                                                    className="btn btn-sm btn-outline-secondary"
                                                                    onClick={() => showDetailJawaban(
                                                                        m.mahasiswa?.id_mahasiswa, 
                                                                        tugas.id_tugas, 
                                                                        tugas.judul,
                                                                        m.mahasiswa?.nama
                                                                    )}
                                                                    title="Lihat Detail Jawaban"
                                                                >
                                                                    <i className="fas fa-eye"></i> Lihat
                                                                </button>
                                                                
                                                                {/* Tombol Edit Nilai */}
                                                                <button
                                                                    className="btn btn-sm btn-warning"
                                                                    onClick={() => startEditNilai(
                                                                        m.mahasiswa?.id_mahasiswa, 
                                                                        tugas.id_tugas, 
                                                                        tugas.judul,
                                                                        m.mahasiswa?.nama,
                                                                        tugas
                                                                    )}
                                                                    title="Edit Nilai"
                                                                    disabled={tugas.status === 'terlambat'}
                                                                >
                                                                    <i className="fas fa-edit"></i> Edit
                                                                </button>
                                                                
                                                                <a
                                                                    href={`/dosen/tugas/${tugas.id_tugas}`}
                                                                    className="btn btn-sm btn-info"
                                                                    title="Detail Tugas"
                                                                >
                                                                    <i className="fas fa-info-circle"></i>
                                                                </a>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="7" className="text-center py-3 text-muted">
                                                        <i className="fas fa-tasks fa-2x mb-2 opacity-50"></i>
                                                        <p>Belum ada tugas</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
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

{/* FILTER SUMMARY */}
{(search || filterKelas !== 'all' || filterStatus !== 'all') && (
<div className="alert alert-info mt-3">
<i className="fas fa-filter me-2"></i>
Menampilkan <strong>{totalFiltered}</strong> mahasiswa dari total <strong>{nilaiMahasiswa.length}</strong>
{(filterKelas !== 'all' || filterStatus !== 'all') && (
<span>
<br/>
Filter: 
{filterKelas !== 'all' && <span className="badge bg-info ms-2">Kelas: {filterKelas}</span>}
{filterStatus !== 'all' && <span className="badge bg-warning ms-2">Status: {filterStatus}</span>}
{search && <span className="badge bg-secondary ms-2">Pencarian: {search}</span>}
</span>
)}
<div className="mt-2">
<small>
Status: 
<span className="text-success ms-2">Lulus: {lulusFiltered}</span>
<span className="text-warning ms-2">Remedial: {remedialFiltered}</span>
<span className="text-danger ms-2">Tidak Lulus: {tidakLulusFiltered}</span>
</small>
</div>
</div>
)}

<style>{`
.loading-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 0.8);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 9999;
}

.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 10000;
}

.modal-edit-nilai {
    background: white;
    border-radius: 10px;
    width: 90%;
    max-width: 800px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 5px 30px rgba(0, 0, 0, 0.3);
}

.modal-header {
    padding: 1rem 1.5rem;
    border-bottom: 1px solid #dee2e6;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-body {
    padding: 1.5rem;
}

.modal-footer {
    padding: 1rem 1.5rem;
    border-top: 1px solid #dee2e6;
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
}

.btn-purple {
    background-color: #6f42c1;
    color: white;
}
.btn-purple:hover {
    background-color: #5a32a3;
    color: white;
}

/* Style untuk modal jawaban */
.jawaban-modal .swal2-popup {
    max-height: 80vh;
    overflow-y: auto;
}

.jawaban-container {
    font-size: 0.9rem;
}

.jawaban-header {
    background: #f8f9fa;
    padding: 1rem;
    border-radius: 0.5rem;
    border-left: 4px solid #4A90E2;
}

.jawaban-content {
    margin-top: 1rem;
}

.essay-jawaban {
    background: #f8f9fa;
    padding: 0.5rem;
    border-radius: 0.25rem;
    border: 1px solid #dee2e6;
    font-style: italic;
}

.pg-jawaban {
    font-size: 0.85rem;
}

.btn-koreksi {
    font-size: 0.75rem;
    padding: 0.2rem 0.5rem;
}

.jawaban-summary {
    border: 2px solid #dee2e6;
}

@media (max-width: 768px) {
    .jawaban-modal .swal2-popup {
        width: 95% !important;
    }
    .modal-edit-nilai {
        width: 95%;
    }
}
`}</style>
</div>
);
}