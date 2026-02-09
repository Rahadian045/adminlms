import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft, Save, Trash2, Plus, AlertCircle,
    CheckCircle, X, Info, Star, RotateCcw, ListChecks
} from 'lucide-react';
import api from '../api';
import Swal from 'sweetalert2';

export default function TugasCreate() {
    const navigate = useNavigate();
    const deadlineRef = useRef(null);

    // Initial State
    const [form, setForm] = useState({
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

    const [kelasList, setKelasList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [totalSkor, setTotalSkor] = useState(100);

    // Fetch Data
    useEffect(() => {
        const fetchKelas = async () => {
            try {
                const response = await api.get('/admin/classes');
                if (response.data.success && Array.isArray(response.data.data)) {
                    setKelasList(response.data.data);
                } else {
                    setKelasList([]);
                }
            } catch (error) {
                console.error('Error fetching kelas:', error);
                setKelasList([]);
            }
        };
        fetchKelas();
        // Removed auto-focus to prevent potential crash if ref is not ready
    }, []);

    /* ================= HANDLERS ================= */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
        if (errors[name]) setErrors({ ...errors, [name]: null });
    };

    /* ================= SOAL LOGIC ================= */
    const tambahSoal = () => {
        const jumlahSoal = form.soals.length + 1;
        const defaultSkor = jumlahSoal > 0 ? Math.round(100 / jumlahSoal) : 100;

        const updatedSoals = form.soals.map(soal => ({ ...soal, skor: defaultSkor }));
        updatedSoals.push({
            tipe_soal: "pilihan_ganda",
            soal: "",
            skor: defaultSkor,
            opsi_jawaban: [{ label: "A", value: "" }, { label: "B", value: "" }],
            jawaban_benar: "A"
        });

        recalculateTotal(updatedSoals);

        setTimeout(() => {
            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }, 100);
    };

    const hapusSoal = (index) => {
        if (form.soals.length === 1) {
            Swal.fire({ icon: 'warning', title: 'Minimal 1 soal' });
            return;
        }

        const updatedSoals = form.soals.filter((_, i) => i !== index);

        // Redistribute score
        const jumlahSoal = updatedSoals.length;
        const defaultSkor = jumlahSoal > 0 ? Math.round(100 / jumlahSoal) : 100;
        const adjustedSoals = updatedSoals.map(soal => ({ ...soal, skor: defaultSkor }));

        recalculateTotal(adjustedSoals);
    };

    const updateSoal = (index, key, value) => {
        const soals = [...form.soals];
        soals[index][key] = value;

        if (key === 'skor') {
            recalculateTotal(soals, false); // Don't auto-distribute if manually changing
        } else {
            setForm({ ...form, soals });
        }
    };

    const recalculateTotal = (newSoals, updateState = true) => {
        const newTotal = newSoals.reduce((sum, s) => sum + (Number(s.skor) || 0), 0);
        setTotalSkor(newTotal);
        if (updateState) setForm({ ...form, soals: newSoals });
        else setForm({ ...form, soals: newSoals }); // Still need to update state
    };

    /* ================= OPSI LOGIC ================= */
    const tambahOpsi = (sIndex) => {
        const soals = [...form.soals];
        const nextLabel = String.fromCharCode(65 + soals[sIndex].opsi_jawaban.length);
        soals[sIndex].opsi_jawaban.push({ label: nextLabel, value: "" });
        setForm({ ...form, soals });
    };

    const hapusOpsi = (sIndex, oIndex) => {
        const soals = [...form.soals];
        if (soals[sIndex].opsi_jawaban.length <= 2) return;

        soals[sIndex].opsi_jawaban.splice(oIndex, 1);

        // Re-label
        soals[sIndex].opsi_jawaban = soals[sIndex].opsi_jawaban.map((opsi, idx) => ({
            ...opsi,
            label: String.fromCharCode(65 + idx)
        }));

        setForm({ ...form, soals });
    };

    const updateOpsi = (sIndex, oIndex, value) => {
        const soals = [...form.soals];
        soals[sIndex].opsi_jawaban[oIndex].value = value;
        setForm({ ...form, soals });
    };

    /* ================= SUBMIT ================= */
    const validateForm = () => {
        const newErrors = {};
        if (!form.nama_soal.trim()) newErrors.nama_soal = "Nama tugas wajib diisi";
        if (!form.id_kelas) newErrors.id_kelas = "Kelas wajib dipilih";
        if (!form.deadline) newErrors.deadline = "Deadline wajib diisi";

        if (totalSkor !== 100) newErrors.total_skor = `Total skor harus 100 (Saat ini: ${totalSkor})`;

        form.soals.forEach((s, i) => {
            if (!s.soal.trim()) newErrors[`soal_${i}`] = "Pertanyaan wajib diisi";
            if (s.tipe_soal === 'pilihan_ganda') {
                s.opsi_jawaban.forEach((o, oi) => {
                    if (!o.value.trim()) newErrors[`opsi_${i}_${oi}`] = "Opsi wajib diisi";
                });
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) {
            Swal.fire({ icon: 'error', title: 'Validasi Gagal', text: 'Periksa kembali form anda' });
            return;
        }

        setLoading(true);
        try {
            // Transform payload to matches backend expectation
            const payload = {
                nama_soal: form.nama_soal,
                id_kelas: form.id_kelas,
                deadline: form.deadline,
                status: form.status,
                soals: form.soals.map(s => {
                    const soalData = {
                        tipe_soal: s.tipe_soal,
                        soal: s.soal,
                        skor: Number(s.skor)
                    };
                    if (s.tipe_soal === 'pilihan_ganda') {
                        soalData.jawaban_benar = s.jawaban_benar;
                        soalData.opsi_jawaban = s.opsi_jawaban.reduce((acc, curr) => {
                            acc[curr.label] = curr.value;
                            return acc;
                        }, {});
                    }
                    return soalData;
                })
            };

            await api.post('/admin/tugas', payload);
            Swal.fire({
                icon: 'success',
                title: 'Berhasil',
                text: 'Tugas berhasil dibuat',
                timer: 1500,
                showConfirmButton: false
            }).then(() => navigate('/assignments'));
        } catch (error) {
            console.error(error);
            Swal.fire({ icon: 'error', title: 'Gagal', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <Plus className="bg-white/20 p-1 rounded-lg" size={32} />
                                Tambah Tugas Baru
                            </h2>
                            <p className="text-purple-100 text-sm mt-1">Buat tugas baru untuk mahasiswa</p>
                        </div>
                        <div className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 ${totalSkor === 100 ? 'bg-green-500/20 text-white border border-green-400/50' : 'bg-red-500/20 text-white border border-red-400/50'}`}>
                            <span>Total Skor:</span>
                            <span className="text-xl">{totalSkor}/100</span>
                            {totalSkor !== 100 && <AlertCircle size={18} />}
                        </div>
                    </div>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="p-6">
                    {errors.total_skor && (
                        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
                            <AlertCircle size={20} />
                            {errors.total_skor}
                        </div>
                    )}

                    {/* General Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div className="col-span-2">
                            <label className="block text-sm font-bold text-gray-700 mb-2">Nama Tugas</label>
                            <input
                                name="nama_soal"
                                value={form.nama_soal}
                                onChange={handleChange}
                                className={`w-full px-4 py-2 rounded-xl border-2 focus:outline-none focus:border-purple-500 transition-colors text-black ${errors.nama_soal ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                placeholder="Contoh: Kuis Pertemuan 1"
                            />
                            {errors.nama_soal && <p className="text-red-500 text-xs mt-1">{errors.nama_soal}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Kelas</label>
                            <select
                                name="id_kelas"
                                value={form.id_kelas}
                                onChange={handleChange}
                                className={`w-full px-4 py-2 rounded-xl border-2 focus:outline-none focus:border-purple-500 transition-colors text-black ${errors.id_kelas ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                            >
                                <option value="">Pilih Kelas</option>
                                {(kelasList || []).map(k => (
                                    <option key={k.id_kelas} value={k.id_kelas}>
                                        {k.nama_kelas} - {k.nama_mata_kuliah}
                                    </option>
                                ))}
                            </select>
                            {errors.id_kelas && <p className="text-red-500 text-xs mt-1">{errors.id_kelas}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Status</label>
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-purple-500 transition-colors text-black"
                                >
                                    <option value="aktif">Aktif</option>
                                    <option value="tidak_aktif">Tidak Aktif</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Deadline</label>
                                <input
                                    ref={deadlineRef}
                                    type="datetime-local"
                                    name="deadline"
                                    value={form.deadline}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-2 rounded-xl border-2 focus:outline-none focus:border-purple-500 transition-colors text-black ${errors.deadline ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                />
                                {errors.deadline && <p className="text-red-500 text-xs mt-1">{errors.deadline}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-gray-100 my-6"></div>

                    {/* Questions List */}
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <ListChecks className="text-purple-600" />
                                Daftar Pertanyaan
                            </h3>
                            <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                                {form.soals.length} Soal
                            </span>
                        </div>

                        {form.soals.map((soal, idx) => (
                            <div key={idx} className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden transition-all hover:shadow-md">
                                {/* Question Header */}
                                <div className="bg-gray-100/50 px-4 py-3 flex justify-between items-center border-b border-gray-200">
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-gray-700">Soal #{idx + 1}</span>
                                        <div className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-gray-200">
                                            <Star size={14} className="text-yellow-500" fill="currentColor" />
                                            <input
                                                type="number"
                                                value={soal.skor}
                                                onChange={(e) => updateSoal(idx, 'skor', e.target.value)}
                                                className="w-12 text-sm font-bold text-black text-center focus:outline-none"
                                            />
                                            <span className="text-xs text-gray-400">pts</span>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => hapusSoal(idx)}
                                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors text-sm flex items-center gap-1"
                                    >
                                        <Trash2 size={16} /> Hapus
                                    </button>
                                </div>

                                {/* Question Body */}
                                <div className="p-4 space-y-4">
                                    {/* Type & Question */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div className="md:col-span-1">
                                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Tipe Soal</label>
                                            <select
                                                value={soal.tipe_soal}
                                                onChange={(e) => updateSoal(idx, 'tipe_soal', e.target.value)}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-purple-500 focus:outline-none text-black"
                                            >
                                                <option value="pilihan_ganda">Pilihan Ganda</option>
                                                <option value="essay">Essay</option>
                                            </select>
                                        </div>
                                        <div className="md:col-span-3">
                                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Pertanyaan</label>
                                            <textarea
                                                rows={2}
                                                value={soal.soal}
                                                onChange={(e) => updateSoal(idx, 'soal', e.target.value)}
                                                placeholder="Tulis pertanyaan di sini..."
                                                className={`w-full px-3 py-2 rounded-lg border text-sm focus:border-purple-500 focus:outline-none resize-none text-black ${errors[`soal_${idx}`] ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                            />
                                            {errors[`soal_${idx}`] && <p className="text-red-500 text-xs mt-1">{errors[`soal_${idx}`]}</p>}
                                        </div>
                                    </div>

                                    {/* Options (PG Only) */}
                                    {soal.tipe_soal === 'pilihan_ganda' && (
                                        <div className="bg-white p-4 rounded-lg border border-gray-100">
                                            <label className="text-xs font-bold text-gray-500 uppercase mb-3 block">Opsi Jawaban</label>
                                            <div className="space-y-3">
                                                {soal.opsi_jawaban.map((opsi, oIdx) => (
                                                    <div key={oIdx} className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${soal.jawaban_benar === opsi.label ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                                            {opsi.label}
                                                        </div>
                                                        <input
                                                            value={opsi.value}
                                                            onChange={(e) => updateOpsi(idx, oIdx, e.target.value)}
                                                            placeholder={`Jawaban ${opsi.label}`}
                                                            className={`flex-1 px-3 py-2 rounded-lg border text-sm focus:border-purple-500 focus:outline-none text-black ${errors[`opsi_${idx}_${oIdx}`] ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                                        />
                                                        <input
                                                            type="radio"
                                                            name={`jawaban_benar_${idx}`}
                                                            checked={soal.jawaban_benar === opsi.label}
                                                            onChange={() => updateSoal(idx, 'jawaban_benar', opsi.label)}
                                                            className="w-5 h-5 text-purple-600 focus:ring-purple-500 cursor-pointer"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => hapusOpsi(idx, oIdx)}
                                                            className="text-gray-400 hover:text-red-500 transition-colors"
                                                            title="Hapus Opsi"
                                                        >
                                                            <X size={18} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => tambahOpsi(idx)}
                                                className="mt-3 text-sm text-purple-600 font-bold hover:text-purple-700 flex items-center gap-1"
                                            >
                                                <Plus size={16} /> Tambah Opsi
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Add Question Button */}
                        <button
                            type="button"
                            onClick={tambahSoal}
                            className="w-full py-3 border-2 border-dashed border-purple-200 rounded-xl text-purple-600 font-bold hover:bg-purple-50 hover:border-purple-300 transition-all flex items-center justify-center gap-2"
                        >
                            <Plus size={20} /> Tambah Pertanyaan Baru
                        </button>
                    </div>

                    {/* Actions */}
                    <div className="sticky bottom-6 mt-8 p-4 bg-white/80 backdrop-blur-md border border-gray-200 shadow-lg rounded-2xl flex justify-between items-center z-10">
                        <button
                            type="button"
                            onClick={() => navigate('/assignments')}
                            className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-bold hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                            <ArrowLeft size={18} /> Kembali
                        </button>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setForm({
                                        nama_soal: "",
                                        id_kelas: "",
                                        deadline: "",
                                        status: "aktif",
                                        soals: [{ tipe_soal: "pilihan_ganda", soal: "", skor: 100, opsi_jawaban: [{ label: "A", value: "" }, { label: "B", value: "" }], jawaban_benar: "A" }]
                                    });
                                    setTotalSkor(100);
                                }}
                                className="px-6 py-2.5 rounded-xl border border-yellow-200 text-yellow-600 font-bold hover:bg-yellow-50 transition-colors flex items-center gap-2"
                            >
                                <RotateCcw size={18} /> Reset
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-2.5 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 shadow-lg shadow-purple-200 hover:shadow-purple-300 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Menyimpan...' : (
                                    <>
                                        <Save size={18} /> Simpan Tugas
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Stats Footer */}
            <div className="grid grid-cols-4 gap-4 mt-6">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                    <div className="text-2xl font-black text-purple-600">{form.soals.length}</div>
                    <div className="text-xs text-gray-500 font-bold uppercase">Total Soal</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                    <div className="text-2xl font-black text-blue-600">{form.soals.filter(s => s.tipe_soal === 'pilihan_ganda').length}</div>
                    <div className="text-xs text-gray-500 font-bold uppercase">Pilihan Ganda</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                    <div className="text-2xl font-black text-orange-500">{form.soals.filter(s => s.tipe_soal === 'essay').length}</div>
                    <div className="text-xs text-gray-500 font-bold uppercase">Essay</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                    <div className={`text-2xl font-black ${totalSkor === 100 ? 'text-green-600' : 'text-red-500'}`}>{totalSkor}</div>
                    <div className="text-xs text-gray-500 font-bold uppercase">Total Skor</div>
                </div>
            </div>
        </div>
    );
}
