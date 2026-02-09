import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft, Save, FileText, Video, AlertCircle,
    CheckCircle, Upload, X, Info
} from 'lucide-react';
import api from '../api';
import Swal from 'sweetalert2';

export default function MateriCreate() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        judul_materi: "",
        deskripsi_materi: "",
        id_kelas: "",
        pertemuan: "",
        file_materi: null,
        video_materi: null
    });

    const [kelasList, setKelasList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [autoPertemuan, setAutoPertemuan] = useState(false);
    const [videoPreview, setVideoPreview] = useState(null);
    const [errors, setErrors] = useState({});

    // Fetch Classes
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
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
        if (errors[name]) setErrors({ ...errors, [name]: null });
    };

    const handleFile = (e) => {
        const file = e.target.files[0];
        if (file) {
            setForm({
                ...form,
                file_materi: file,
                video_materi: null // Only one type allowed
            });
            setVideoPreview(null);
        }
    };

    const handleVideo = (e) => {
        const file = e.target.files[0];
        if (file) {
            setForm({
                ...form,
                video_materi: file,
                file_materi: null // Only one type allowed
            });
            setVideoPreview(URL.createObjectURL(file));
        }
    };

    const removeFile = () => {
        setForm({ ...form, file_materi: null });
    };

    const removeVideo = () => {
        setForm({ ...form, video_materi: null });
        setVideoPreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        const newErrors = {};
        if (!form.judul_materi) newErrors.judul_materi = "Judul materi wajib diisi";
        if (!form.id_kelas) newErrors.id_kelas = "Kelas wajib dipilih";
        if (!form.file_materi && !form.video_materi) newErrors.file = "Wajib upload file atau video";

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            Swal.fire({
                icon: 'warning',
                title: 'Validasi Gagal',
                text: 'Mohon lengkapi data yang wajib diisi'
            });
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append('judul_materi', form.judul_materi);
        formData.append('deskripsi_materi', form.deskripsi_materi);
        formData.append('id_kelas', form.id_kelas);

        if (!autoPertemuan && form.pertemuan) {
            formData.append('pertemuan', form.pertemuan);
        }

        if (form.file_materi) formData.append('file_materi', form.file_materi);
        if (form.video_materi) formData.append('video_materi', form.video_materi);

        try {
            await api.post('/admin/materi', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            Swal.fire({
                icon: 'success',
                title: 'Berhasil',
                text: 'Materi berhasil ditambahkan',
                timer: 1500,
                showConfirmButton: false
            }).then(() => navigate('/materials'));
        } catch (error) {
            console.error(error);
            Swal.fire({
                icon: 'error',
                title: 'Gagal',
                text: error.response?.data?.message || 'Terjadi kesalahan saat menyimpan materi'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <FileText className="bg-white/20 p-1 rounded-lg" size={32} />
                        Tambah Materi Baru
                    </h2>
                    <p className="text-blue-100 text-sm mt-1">Upload materi pembelajaran untuk mahasiswa</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    {/* Basic Info */}
                    <div className="mb-6">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Judul Materi <span className="text-red-500">*</span></label>
                        <input
                            name="judul_materi"
                            value={form.judul_materi}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:border-blue-500 transition-colors text-black ${errors.judul_materi ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                            placeholder="Contoh: Pengenalan Algoritma"
                        />
                        {errors.judul_materi && <p className="text-red-500 text-xs mt-1">{errors.judul_materi}</p>}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Deskripsi (Opsional)</label>
                        <textarea
                            name="deskripsi_materi"
                            value={form.deskripsi_materi}
                            onChange={handleChange}
                            rows="3"
                            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-blue-500 transition-colors text-black resize-none"
                            placeholder="Deskripsi singkat tentang materi..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Kelas <span className="text-red-500">*</span></label>
                            <select
                                name="id_kelas"
                                value={form.id_kelas}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:border-blue-500 transition-colors text-black ${errors.id_kelas ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                            >
                                <option value="">Pilih Kelas</option>
                                {kelasList.map(k => (
                                    <option key={k.id_kelas} value={k.id_kelas}>
                                        {k.nama_kelas} - {k.nama_mata_kuliah} ({k.dosen_name})
                                    </option>
                                ))}
                            </select>
                            {errors.id_kelas && <p className="text-red-500 text-xs mt-1">{errors.id_kelas}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Pertemuan Ke-</label>
                            <div className="flex gap-4">
                                <input
                                    type="number"
                                    name="pertemuan"
                                    value={form.pertemuan}
                                    onChange={handleChange}
                                    disabled={autoPertemuan}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-blue-500 transition-colors text-black disabled:bg-gray-100 disabled:text-gray-400"
                                    placeholder="Auto"
                                />
                                <div className="flex items-center gap-2 min-w-[140px]">
                                    <input
                                        type="checkbox"
                                        id="autoPertemuan"
                                        checked={autoPertemuan}
                                        onChange={(e) => setAutoPertemuan(e.target.checked)}
                                        className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                                    />
                                    <label htmlFor="autoPertemuan" className="text-sm text-gray-600 font-medium cursor-pointer select-none">
                                        Auto Generate
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-gray-100 my-8"></div>

                    {/* Upload Section */}
                    <div className="mb-8">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Upload className="text-blue-600" size={24} />
                            Upload Konten
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* File Upload */}
                            <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${form.file_materi ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'}`}>
                                <input
                                    type="file"
                                    id="fileUpload"
                                    className="hidden"
                                    accept=".pdf,.ppt,.pptx,.doc,.docx"
                                    onChange={handleFile}
                                    disabled={!!form.video_materi}
                                />

                                {form.file_materi ? (
                                    <div className="flex flex-col items-center">
                                        <FileText className="text-green-600 mb-2" size={48} />
                                        <p className="font-bold text-green-700 truncate max-w-full px-4">{form.file_materi.name}</p>
                                        <button
                                            type="button"
                                            onClick={removeFile}
                                            className="mt-4 px-4 py-2 bg-white text-red-500 border border-red-200 rounded-lg hover:bg-red-50 text-sm font-bold flex items-center gap-2 shadow-sm"
                                        >
                                            <X size={16} /> Hapus File
                                        </button>
                                    </div>
                                ) : (
                                    <label htmlFor="fileUpload" className={`cursor-pointer flex flex-col items-center ${form.video_materi ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                        <FileText className="text-gray-400 mb-2" size={48} />
                                        <span className="font-bold text-gray-600">Upload Dokumen</span>
                                        <span className="text-xs text-gray-400 mt-1">PDF, PPT, DOC (Max 20MB)</span>
                                    </label>
                                )}
                            </div>

                            {/* Video Upload */}
                            <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${form.video_materi ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'}`}>
                                <input
                                    type="file"
                                    id="videoUpload"
                                    className="hidden"
                                    accept="video/*"
                                    onChange={handleVideo}
                                    disabled={!!form.file_materi}
                                />

                                {form.video_materi ? (
                                    <div className="flex flex-col items-center">
                                        <Video className="text-green-600 mb-2" size={48} />
                                        <p className="font-bold text-green-700 truncate max-w-full px-4">{form.video_materi.name}</p>
                                        <button
                                            type="button"
                                            onClick={removeVideo}
                                            className="mt-4 px-4 py-2 bg-white text-red-500 border border-red-200 rounded-lg hover:bg-red-50 text-sm font-bold flex items-center gap-2 shadow-sm"
                                        >
                                            <X size={16} /> Hapus Video
                                        </button>
                                    </div>
                                ) : (
                                    <label htmlFor="videoUpload" className={`cursor-pointer flex flex-col items-center ${form.file_materi ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                        <Video className="text-gray-400 mb-2" size={48} />
                                        <span className="font-bold text-gray-600">Upload Video</span>
                                        <span className="text-xs text-gray-400 mt-1">MP4, WEBM (Max 100MB)</span>
                                    </label>
                                )}
                            </div>
                        </div>
                        {errors.file && <p className="text-center text-red-500 font-bold mt-4 bg-red-50 py-2 rounded-lg border border-red-100">{errors.file}</p>}
                    </div>

                    {/* Preview Video */}
                    {videoPreview && (
                        <div className="mb-8">
                            <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                                <Video size={18} /> Preview Video
                            </h4>
                            <div className="rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-black aspect-video">
                                <video src={videoPreview} controls className="w-full h-full" />
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-between items-center pt-4">
                        <button
                            type="button"
                            onClick={() => navigate('/materials')}
                            className="px-6 py-3 rounded-xl border border-gray-300 text-gray-600 font-bold hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                            <ArrowLeft size={20} /> Kembali
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Menyimpan...
                                </span>
                            ) : (
                                <>
                                    <Save size={20} /> Simpan Materi
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
