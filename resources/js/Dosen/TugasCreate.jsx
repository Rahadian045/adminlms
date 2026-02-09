import React, { useState, useRef, useEffect } from "react";
import Swal from "sweetalert2";

export default function TugasCreate() {
    const root = document.getElementById("app");
    const kelasList = JSON.parse(root?.dataset?.kelas || "[]");
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

    const deadlineRef = useRef(null);

    useEffect(() => {
        deadlineRef.current?.focus();
    }, []);

    /* ================= STATE ================= */
    const [form, setForm] = useState({
        nama_soal: "",
        id_kelas: "",
        deadline: "",
        status: "aktif",
        soals: [
            {
                tipe_soal: "pilihan_ganda",
                soal: "",
                skor: 100, // 🔥 TAMBAHAN
                opsi_jawaban: [{ label: "A", value: "" }, { label: "B", value: "" }],
                jawaban_benar: "A"
            }
        ]
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [totalSkor, setTotalSkor] = useState(100); // 🔥 TAMBAHAN

    /* ================= HANDLER UMUM ================= */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ 
            ...form, 
            [name]: value 
        });
        if (errors[name]) {
            setErrors({ ...errors, [name]: null });
        }
    };

    /* ================= SOAL ================= */
    const tambahSoal = () => {
        const jumlahSoal = form.soals.length + 1;
        const defaultSkor = jumlahSoal > 0 ? Math.round(100 / jumlahSoal) : 100;
        
        // Sesuaikan skor soal yang sudah ada
        const updatedSoals = form.soals.map(soal => ({
            ...soal,
            skor: defaultSkor
        }));

        // Tambah soal baru
        updatedSoals.push({
            tipe_soal: "pilihan_ganda",
            soal: "",
            skor: defaultSkor, // 🔥 TAMBAHAN
            opsi_jawaban: [{ label: "A", value: "" }, { label: "B", value: "" }],
            jawaban_benar: "A"
        });

        // Update total skor
        const newTotalSkor = updatedSoals.reduce((sum, soal) => sum + (soal.skor || 0), 0);
        setTotalSkor(newTotalSkor);
        
        setForm({
            ...form,
            soals: updatedSoals
        });
        
        setTimeout(() => {
            window.scrollTo({
                top: document.documentElement.scrollHeight,
                behavior: 'smooth'
            });
        }, 100);
    };

    const hapusSoal = (index) => {
        if (form.soals.length === 1) {
            Swal.fire({
                icon: 'warning',
                title: 'Tidak bisa menghapus',
                text: 'Minimal harus ada 1 soal'
            });
            return;
        }
        
        Swal.fire({
            title: 'Hapus soal?',
            text: "Soal ini akan dihapus permanen",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                const updatedSoals = form.soals.filter((_, i) => i !== index);
                
                // Sesuaikan skor setelah penghapusan
                const jumlahSoal = updatedSoals.length;
                const defaultSkor = jumlahSoal > 0 ? Math.round(100 / jumlahSoal) : 100;
                
                const adjustedSoals = updatedSoals.map(soal => ({
                    ...soal,
                    skor: defaultSkor
                }));
                
                const newTotalSkor = adjustedSoals.reduce((sum, soal) => sum + (soal.skor || 0), 0);
                setTotalSkor(newTotalSkor);
                
                setForm({
                    ...form,
                    soals: adjustedSoals
                });
            }
        });
    };

    const updateSoal = (index, key, value) => {
        const soals = [...form.soals];
        soals[index][key] = value;
        
        // Jika mengubah skor, update total skor
        if (key === 'skor') {
            const newTotalSkor = soals.reduce((sum, soal) => sum + (Number(soal.skor) || 0), 0);
            setTotalSkor(newTotalSkor);
        }
        
        setForm({ ...form, soals });
    };

    /* ================= OPSI ================= */
    const tambahOpsi = (sIndex) => {
        const soals = [...form.soals];
        const nextLabel = String.fromCharCode(
            65 + soals[sIndex].opsi_jawaban.length
        );
        soals[sIndex].opsi_jawaban.push({ label: nextLabel, value: "" });
        setForm({ ...form, soals });
    };

    const hapusOpsi = (sIndex, oIndex) => {
        const soals = [...form.soals];
        if (soals[sIndex].opsi_jawaban.length <= 2) {
            Swal.fire({
                icon: 'warning',
                title: 'Tidak bisa menghapus',
                text: 'Minimal harus ada 2 opsi jawaban'
            });
            return;
        }

        Swal.fire({
            title: 'Hapus opsi?',
            text: "Opsi ini akan dihapus",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                const soalsCopy = [...form.soals];
                soalsCopy[sIndex].opsi_jawaban.splice(oIndex, 1);
                
                const currentJawabanBenar = soalsCopy[sIndex].jawaban_benar;
                const deletedLabel = String.fromCharCode(65 + oIndex);
                
                if (currentJawabanBenar === deletedLabel) {
                    soalsCopy[sIndex].jawaban_benar = soalsCopy[sIndex].opsi_jawaban[0]?.label || 'A';
                }
                
                setForm({ ...form, soals: soalsCopy });
            }
        });
    };

    const updateOpsi = (sIndex, oIndex, value) => {
        const soals = [...form.soals];
        soals[sIndex].opsi_jawaban[oIndex].value = value;
        setForm({ ...form, soals });
    };

    /* ================= VALIDASI ================= */
    const validateForm = () => {
        const newErrors = {};

        if (!form.nama_soal.trim()) {
            newErrors.nama_soal = "Nama tugas harus diisi";
        }

        if (!form.id_kelas) {
            newErrors.id_kelas = "Kelas harus dipilih";
        }

        if (!form.deadline) {
            newErrors.deadline = "Deadline harus diisi";
        } else {
            const deadlineDate = new Date(form.deadline);
            const now = new Date();
            if (deadlineDate <= now) {
                newErrors.deadline = "Deadline harus lebih dari waktu sekarang";
            }
        }

        // Validasi soal
        form.soals.forEach((soal, index) => {
            if (!soal.soal.trim()) {
                newErrors[`soal_${index}`] = `Soal #${index + 1} harus diisi`;
            }

            // Validasi skor
            if (!soal.skor || soal.skor <= 0) {
                newErrors[`skor_${index}`] = `Skor soal #${index + 1} harus lebih dari 0`;
            }

            if (soal.tipe_soal === "pilihan_ganda") {
                // Validasi opsi
                soal.opsi_jawaban.forEach((opsi, opsiIndex) => {
                    if (!opsi.value.trim()) {
                        newErrors[`opsi_${index}_${opsiIndex}`] = `Opsi ${opsi.label} harus diisi`;
                    }
                });

                if (soal.opsi_jawaban.length < 2) {
                    newErrors[`min_opsi_${index}`] = `Minimal harus ada 2 opsi jawaban`;
                }
                
                const opsiLabels = soal.opsi_jawaban.map(o => o.label);
                if (!opsiLabels.includes(soal.jawaban_benar)) {
                    newErrors[`jawaban_${index}`] = `Jawaban benar harus ada dalam opsi`;
                }
            }
        });

        // Validasi total skor
        if (totalSkor !== 100) {
            newErrors.total_skor = `Total skor harus 100, saat ini ${totalSkor}`;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /* ================= SUBMIT ================= */
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            Swal.fire({
                icon: 'error',
                title: 'Validasi gagal',
                text: 'Harap periksa semua field yang diisi',
            });
            return;
        }

        setLoading(true);

        try {
            const payload = {
                nama_soal: form.nama_soal,
                id_kelas: form.id_kelas,
                deadline: form.deadline,
                status: form.status,
                soals: form.soals.map(s => {
                    const soalData = {
                        tipe_soal: s.tipe_soal,
                        soal: s.soal,
                        skor: Number(s.skor), // 🔥 TAMBAHAN
                    };
                    
                    if (s.tipe_soal === "pilihan_ganda") {
                        soalData.jawaban_benar = s.jawaban_benar;
                        soalData.opsi_jawaban = Object.fromEntries(
                            s.opsi_jawaban.map(o => [o.label, o.value])
                        );
                    }
                    
                    return soalData;
                })
            };

            const res = await fetch("/dosen/tugas", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN": csrfToken,
                    "Accept": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (res.ok && data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    text: 'Tugas & soal berhasil disimpan',
                    timer: 2000,
                    showConfirmButton: false
                }).then(() => {
                    window.location.href = "/dosen/tugas";
                });
            } else {
                throw new Error(data.message || 'Terjadi kesalahan server');
            }
        } catch (error) {
            console.error('Error:', error);
            Swal.fire({
                icon: 'error',
                title: 'Gagal!',
                text: error.message || 'Terjadi kesalahan saat menyimpan tugas',
            });
        } finally {
            setLoading(false);
        }
    };

    /* ================= RENDER ================= */
    return (
        <div className="container-fluid py-3">
            <div className="card shadow-lg border-0">
                <div className="card-header bg-primary text-white py-3">
                    <h4 className="fw-bold mb-0">
                        <i className="fas fa-plus-circle me-2"></i>
                        Tambah Tugas Baru
                    </h4>
                    <div className="d-flex justify-content-between align-items-center mt-2">
                        <small>
                            <i className="fas fa-info-circle me-1"></i>
                            Setiap soal dapat memiliki skor berbeda
                        </small>
                        <div className="badge bg-light text-dark">
                            Total Skor: <strong>{totalSkor}/100</strong>
                            {totalSkor !== 100 && (
                                <span className="ms-1 text-danger">
                                    <i className="fas fa-exclamation-triangle"></i>
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                
                {errors.total_skor && (
                    <div className="alert alert-danger m-3 py-2">
                        <i className="fas fa-exclamation-circle me-2"></i>
                        {errors.total_skor}
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="p-3">
                    {/* NAMA TUGAS */}
                    <div className="mb-2">
                        <label className="form-label fw-bold">Nama Tugas</label>
                        <input
                            className={`form-control ${errors.nama_soal ? 'is-invalid' : ''}`}
                            name="nama_soal"
                            placeholder="Masukkan nama tugas..."
                            value={form.nama_soal}
                            onChange={handleChange}
                            required
                        />
                        {errors.nama_soal && (
                            <div className="invalid-feedback">{errors.nama_soal}</div>
                        )}
                    </div>

                    {/* KELAS */}
                    <div className="mb-2">
                        <label className="form-label fw-bold">Kelas</label>
                        <select
                            className={`form-select ${errors.id_kelas ? 'is-invalid' : ''}`}
                            name="id_kelas"
                            value={form.id_kelas}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Pilih Kelas</option>
                            {kelasList.map(k => (
                                <option key={k.id_kelas} value={k.id_kelas}>
                                    {k.nama_kelas} - {k.angkatan} | {k.kode_mata_kuliah} - {k.nama_mata_kuliah}
                                </option>
                            ))}
                        </select>
                        {errors.id_kelas && (
                            <div className="invalid-feedback">{errors.id_kelas}</div>
                        )}
                    </div>

                    {/* STATUS */}
                    <div className="mb-2">
                        <label className="form-label fw-bold">Status</label>
                        <select
                            className="form-select"
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                        >
                            <option value="aktif">Aktif</option>
                            <option value="tidak_aktif">Tidak Aktif</option>
                        </select>
                    </div>

                    {/* DEADLINE */}
                    <div className="mb-3">
                        <label className="form-label fw-bold">Deadline</label>
                        <input
                            ref={deadlineRef}
                            type="datetime-local"
                            className={`form-control ${errors.deadline ? 'is-invalid' : ''}`}
                            name="deadline"
                            value={form.deadline}
                            onChange={handleChange}
                            required
                        />
                        {errors.deadline && (
                            <div className="invalid-feedback">{errors.deadline}</div>
                        )}
                    </div>

                    <hr className="my-3" />

                    {/* LIST SOAL */}
                    <div className="mb-3">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <h5 className="fw-bold mb-0">Daftar Soal</h5>
                            <div className="text-muted small">
                                {form.soals.length} soal | Total: {totalSkor} poin
                            </div>
                        </div>

                        {form.soals.map((s, i) => (
                            <div key={i} className="card mb-2 border">
                                <div className="card-header bg-light py-2 d-flex justify-content-between align-items-center">
                                    <div>
                                        <strong className="text-dark">Soal #{i + 1}</strong>
                                        <span className="badge bg-info ms-2">
                                            {s.skor || 0} poin
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-danger"
                                        onClick={() => hapusSoal(i)}
                                    >
                                        <i className="fas fa-trash me-1"></i>
                                        Hapus Soal
                                    </button>
                                </div>
                                
                                <div className="card-body p-2">
                                    {/* SKOR SOAL - 🔥 TAMBAHAN */}
                                    <div className="mb-2">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <label className="form-label small fw-bold">
                                                <i className="fas fa-star me-1 text-warning"></i>
                                                Skor Soal (poin)
                                            </label>
                                            <div className="text-muted small">
                                                Maks: 100 poin
                                            </div>
                                        </div>
                                        <div className="input-group input-group-sm">
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.5"
                                                className={`form-control ${errors[`skor_${i}`] ? 'is-invalid' : ''}`}
                                                value={s.skor || 0}
                                                onChange={e => {
                                                    const value = e.target.value === '' ? 0 : Math.max(0, Math.min(100, parseFloat(e.target.value) || 0));
                                                    updateSoal(i, "skor", value);
                                                }}
                                                onBlur={(e) => {
                                                    if (!e.target.value || parseFloat(e.target.value) <= 0) {
                                                        updateSoal(i, "skor", 10);
                                                    }
                                                }}
                                            />
                                            <span className="input-group-text">poin</span>
                                        </div>
                                        {errors[`skor_${i}`] && (
                                            <div className="invalid-feedback small">{errors[`skor_${i}`]}</div>
                                        )}
                                        <div className="form-text small">
                                            Berapa poin untuk soal ini
                                        </div>
                                    </div>

                                    {/* TIPE SOAL */}
                                    <div className="mb-2">
                                        <label className="form-label small">Tipe Soal</label>
                                        <select
                                            className="form-select form-select-sm"
                                            value={s.tipe_soal}
                                            onChange={e =>
                                                updateSoal(i, "tipe_soal", e.target.value)
                                            }
                                        >
                                            <option value="pilihan_ganda">Pilihan Ganda</option>
                                            <option value="essay">Essay</option>
                                        </select>
                                    </div>

                                    {/* ISI SOAL */}
                                    <div className="mb-2">
                                        <label className="form-label small">Isi Soal</label>
                                        <textarea
                                            className={`form-control form-control-sm ${errors[`soal_${i}`] ? 'is-invalid' : ''}`}
                                            placeholder="Tulis soal di sini..."
                                            value={s.soal}
                                            onChange={e =>
                                                updateSoal(i, "soal", e.target.value)
                                            }
                                            rows="2"
                                            required
                                        />
                                        {errors[`soal_${i}`] && (
                                            <div className="invalid-feedback small">{errors[`soal_${i}`]}</div>
                                        )}
                                    </div>

                                    {/* PILIHAN GANDA */}
                                    {s.tipe_soal === "pilihan_ganda" && (
                                        <>
                                            {errors[`min_opsi_${i}`] && (
                                                <div className="alert alert-warning py-1 px-2 mb-2 small">
                                                    {errors[`min_opsi_${i}`]}
                                                </div>
                                            )}
                                            
                                            {errors[`jawaban_${i}`] && (
                                                <div className="alert alert-danger py-1 px-2 mb-2 small">
                                                    {errors[`jawaban_${i}`]}
                                                </div>
                                            )}
                                            
                                            <div className="mb-2">
                                                <label className="form-label small">Opsi Jawaban:</label>
                                                {s.opsi_jawaban.map((o, oi) => (
                                                    <div className="input-group input-group-sm mb-1" key={oi}>
                                                        <span className="input-group-text bg-primary text-white fw-bold" style={{width: '35px'}}>
                                                            {o.label}
                                                        </span>
                                                        <input
                                                            className={`form-control ${errors[`opsi_${i}_${oi}`] ? 'is-invalid' : ''}`}
                                                            value={o.value}
                                                            onChange={e =>
                                                                updateOpsi(i, oi, e.target.value)
                                                            }
                                                            placeholder={`Opsi ${o.label}...`}
                                                        />
                                                        <button
                                                            type="button"
                                                            className="btn btn-outline-danger"
                                                            onClick={() => hapusOpsi(i, oi)}
                                                            disabled={s.opsi_jawaban.length <= 2}
                                                            style={{padding: '0.25rem 0.5rem'}}
                                                        >
                                                            <i className="fas fa-times"></i>
                                                        </button>
                                                        {errors[`opsi_${i}_${oi}`] && (
                                                            <div className="invalid-feedback small">{errors[`opsi_${i}_${oi}`]}</div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>

                                            {/* JAWABAN BENAR */}
                                            <div className="mb-2">
                                                <label className="form-label small fw-bold">Jawaban Benar</label>
                                                <select
                                                    className="form-select form-select-sm"
                                                    value={s.jawaban_benar}
                                                    onChange={e =>
                                                        updateSoal(
                                                            i,
                                                            "jawaban_benar",
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    {s.opsi_jawaban.map(o => (
                                                        <option key={o.label} value={o.label}>
                                                            Opsi {o.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <button
                                                type="button"
                                                className="btn btn-outline-primary btn-sm mt-1"
                                                onClick={() => tambahOpsi(i)}
                                            >
                                                <i className="fas fa-plus me-1"></i>
                                                Tambah Opsi
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                        
                        {/* TOMBOL TAMBAH SOAL DI BAWAH */}
                        <div className="text-center mt-3 mb-2">
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={tambahSoal}
                            >
                                <i className="fas fa-plus me-2"></i>
                                Tambah Soal Baru
                            </button>
                            <div className="text-muted small mt-1">
                                Klik untuk menambah soal baru di bawah ini
                            </div>
                        </div>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="border-top pt-3 mt-2">
                        <div className="d-flex justify-content-between">
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => window.history.back()}
                            >
                                <i className="fas fa-arrow-left me-2"></i>
                                Kembali
                            </button>
                            
                            <div className="d-flex gap-2">
                                <button
                                    type="button"
                                    className="btn btn-outline-warning"
                                    onClick={() => {
                                        Swal.fire({
                                            title: 'Bersihkan Form?',
                                            text: 'Semua data yang sudah diisi akan dihapus',
                                            icon: 'warning',
                                            showCancelButton: true,
                                            confirmButtonColor: '#3085d6',
                                            cancelButtonColor: '#d33',
                                            confirmButtonText: 'Ya, Bersihkan',
                                            cancelButtonText: 'Batal'
                                        }).then((result) => {
                                            if (result.isConfirmed) {
                                                setForm({
                                                    nama_soal: "",
                                                    id_kelas: "",
                                                    deadline: "",
                                                    status: "aktif",
                                                    soals: [
                                                        {
                                                            tipe_soal: "pilihan_ganda",
                                                            soal: "",
                                                            skor: 100,
                                                            opsi_jawaban: [{ label: "A", value: "" }, { label: "B", value: "" }],
                                                            jawaban_benar: "A"
                                                        }
                                                    ]
                                                });
                                                setTotalSkor(100);
                                            }
                                        });
                                    }}
                                >
                                    <i className="fas fa-broom me-1"></i>
                                    Bersihkan
                                </button>
                                
                                <button 
                                    type="submit" 
                                    className="btn btn-success"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-save me-2"></i>
                                            Simpan Tugas
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            {/* INFORMASI */}
            <div className="card mt-3 border-0 bg-light">
                <div className="card-body p-2">
                    <div className="row">
                        <div className="col-md-3">
                            <div className="text-center">
                                <div className="badge bg-primary mb-1">
                                    {form.soals.length} soal
                                </div>
                                <div className="small text-muted">Total soal</div>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="text-center">
                                <div className="badge bg-info mb-1">
                                    {form.soals.filter(s => s.tipe_soal === 'pilihan_ganda').length} PG
                                </div>
                                <div className="small text-muted">Pilihan ganda</div>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="text-center">
                                <div className="badge bg-warning mb-1">
                                    {form.soals.filter(s => s.tipe_soal === 'essay').length} Essay
                                </div>
                                <div className="small text-muted">Tipe essay</div>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="text-center">
                                <div className={`badge mb-1 ${totalSkor === 100 ? 'bg-success' : 'bg-danger'}`}>
                                    {totalSkor}/100 poin
                                </div>
                                <div className="small text-muted">Total skor</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}