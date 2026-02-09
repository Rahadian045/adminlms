import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft, Save, Trash2, Plus, AlertCircle,
    CheckCircle, X, Info, Star, RotateCcw, Edit
} from 'lucide-react';
import api from '../api';
import Swal from 'sweetalert2';

export default function TugasEdit() {
    const navigate = useNavigate();
    const { id } = useParams();
    const deadlineRef = useRef(null);

    // Initial State
    const [form, setForm] = useState({
        nama_soal: "",
        id_kelas: "",
        deadline: "",
        status: "aktif",
        soals: []
    });

    const [kelasList, setKelasList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [errors, setErrors] = useState({});
    const [totalSkor, setTotalSkor] = useState(0);

    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Kelas
                const kelasRes = await api.get('/admin/classes');
                if (kelasRes.data.success && Array.isArray(kelasRes.data.data)) {
                    setKelasList(kelasRes.data.data);
                } else {
                    setKelasList([]);
                }

                // Fetch Tugas
                const tugasRes = await api.get(`/admin/tugas/${id}`);
                const data = tugasRes.data.data;

                if (!data) {
                    throw new Error("Data tugas tidak ditemukan");
                }

                // Process Soals
                let processedSoals = [];
                if (data.soal && Array.isArray(data.soal)) {
                    processedSoals = data.soal.map(s => {
                        // Parse opsi if it's an object/array from DB
                        let options = [];
                        if (s.tipe_soal === 'pilihan_ganda') {
                            if (Array.isArray(s.opsi_jawaban)) {
                                // If already array (rare case if structure changed)
                                options = s.opsi_jawaban;
                            } else if (typeof s.opsi_jawaban === 'object' && s.opsi_jawaban !== null) {
                                // If object {A: "val", B: "val"}
                                options = Object.entries(s.opsi_jawaban).map(([key, val]) => ({
                                    label: key,
                                    value: val
                                }));
                            }
                        }

                        return {
                            tipe_soal: s.tipe_soal || 'pilihan_ganda',
                            soal: s.soal || '',
                            skor: Number(s.skor) || 0,
                            opsi_jawaban: options.length > 0 ? options : [{ label: "A", value: "" }, { label: "B", value: "" }],
                            jawaban_benar: s.jawaban_benar || "A"
                        };
                    });
                }

                // FIX: If total score from DB > 0 but individual questions have 0 score (legacy data), distribute it
                const calculatedSum = processedSoals.reduce((sum, s) => sum + s.skor, 0);
                const dbTotalSkor = Number(data.total_skor) || 0;

                if (calculatedSum === 0 && processedSoals.length > 0) {
                    const targetTotal = dbTotalSkor > 0 ? dbTotalSkor : 100;
                    const distributedScore = targetTotal / processedSoals.length;
                    processedSoals = processedSoals.map(s => ({
                        ...s,
                        skor: distributedScore
                    }));
                }

                // Use functional update to access latest state if needed, but here we construct new state
                // Need to access current state for fallbacks? Actually better to simplify fallback logic
                // Avoid using 'prev' inside async unless necessary. Here we want to respect existing form if data is missing, 
                // but usually switching edit pages means fresh load. Let's assume we want data from API or defaults.
                // However, to fix the reset issue, we must ensure we don't overwrite with empty if API is partial.
                // We'll use a temp variable for 'prevForm' by not using functional update for the read, 
                // but wait, we need functional update to get 'prev'.
                // Let's just use the functional update pattern correctly.

                // Calculate finalSoals based on processedSoals or existing form.soals
                // Note: 'prevForm' in the instruction should be 'prev' from the functional update or 'form' from the current state.
                // Using 'prev' for consistency with functional update.
                const finalSoals = processedSoals.length > 0 ? processedSoals : (form.soals.length > 0 ? form.soals : [{
                    tipe_soal: "pilihan_ganda",
                    soal: "",
                    skor: 100,
                    opsi_jawaban: [{ label: "A", value: "" }, { label: "B", value: "" }],
                    jawaban_benar: "A"
                }]);

                const initialTotalSkor = finalSoals.reduce((sum, s) => sum + (Number(s.skor) || 0), 0);
                setTotalSkor(initialTotalSkor);

                setForm(prev => ({
                    ...prev,
                    nama_soal: data.nama_soal || prev.nama_soal || '',
                    id_kelas: data.id_kelas || prev.id_kelas || '',
                    deadline: data.deadline ? data.deadline.slice(0, 16).replace(' ', 'T') : (prev.deadline || ''),
                    status: data.status ? data.status.toLowerCase() : (prev.status || 'aktif'),
                    soals: finalSoals
                }));

            } catch (error) {
                console.error('Error fetching data:', error);
                Swal.fire({ icon: 'error', title: 'Error', text: 'Gagal mengambil data tugas. Pastikan data backend valid.' });
                navigate('/assignments');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, navigate]);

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
        else setForm({ ...form, soals: newSoals });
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

        setSaving(true);
        try {
            // Transform payload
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

            await api.put(`/admin/tugas/${id}`, payload);
            Swal.fire({
                icon: 'success',
                title: 'Berhasil',
                text: 'Perubahan berhasil disimpan',
                timer: 1500,
                showConfirmButton: false
            }).then(() => navigate('/assignments'));
        } catch (error) {
            console.error(error);
            Swal.fire({ icon: 'error', title: 'Gagal', text: error.message });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                <p className="mt-4 text-purple-600 font-bold">Memuat data tugas...</p>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                {/* Header */}
                <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-6 text-white">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <Edit className="bg-white/20 p-1 rounded-lg" size={32} />
                                Edit Tugas
                            </h2>
                            <p className="text-yellow-100 text-sm mt-1">Ubah detail dan soal tugas</p>
                        </div>
                        <div className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 ${totalSkor === 100 ? 'bg-green-500/20 text-white border border-green-400/50' : 'bg-red-500/20 text-white border border-red-400/50'}`}>
                            <span>Total Skor:</span>
                            <span className="text-xl">{totalSkor}/100</span>
                            {totalSkor !== 100 && <AlertCircle size={18} />}
                        </div>
                    </div>
                </div>

                {/* Form Body - Same as Create but with populated data */}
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
                                className={`w-full px-4 py-2 rounded-xl border-2 focus:outline-none focus:border-yellow-500 transition-colors text-black ${errors.nama_soal ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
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
                                className={`w-full px-4 py-2 rounded-xl border-2 focus:outline-none focus:border-yellow-500 transition-colors text-black ${errors.id_kelas ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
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
                                    className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-yellow-500 transition-colors text-black"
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
                                    className={`w-full px-4 py-2 rounded-xl border-2 focus:outline-none focus:border-yellow-500 transition-colors text-black ${errors.deadline ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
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
                                <Star className="text-yellow-500" fill="currentColor" />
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
                                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-yellow-500 focus:outline-none text-black"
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
                                                className={`w-full px-3 py-2 rounded-lg border text-sm focus:border-yellow-500 focus:outline-none resize-none text-black ${errors[`soal_${idx}`] ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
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
                                                            className={`flex-1 px-3 py-2 rounded-lg border text-sm focus:border-yellow-500 focus:outline-none text-black ${errors[`opsi_${idx}_${oIdx}`] ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                                        />
                                                        <input
                                                            type="radio"
                                                            name={`jawaban_benar_${idx}`}
                                                            checked={soal.jawaban_benar === opsi.label}
                                                            onChange={() => updateSoal(idx, 'jawaban_benar', opsi.label)}
                                                            className="w-5 h-5 text-yellow-600 focus:ring-yellow-500 cursor-pointer"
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
                                                className="mt-3 text-sm text-yellow-600 font-bold hover:text-yellow-700 flex items-center gap-1"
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
                            className="w-full py-3 border-2 border-dashed border-yellow-200 rounded-xl text-yellow-600 font-bold hover:bg-yellow-50 hover:border-yellow-300 transition-all flex items-center justify-center gap-2"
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
                            <ArrowLeft size={18} /> Batal
                        </button>

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-8 py-2.5 rounded-xl bg-yellow-500 text-white font-bold hover:bg-yellow-600 shadow-lg shadow-yellow-200 hover:shadow-yellow-300 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {saving ? 'Menyimpan...' : (
                                    <>
                                        <Save size={18} /> Simpan Perubahan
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
