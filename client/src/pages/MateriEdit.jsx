import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft, Save, FileText, Video, AlertCircle,
    CheckCircle, Upload, X, Trash2
} from 'lucide-react';
import api from '../api';
import Swal from 'sweetalert2';

export default function MateriEdit() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        judul_materi: "",
        deskripsi_materi: "",
        id_kelas: "",
        pertemuan: "",
        file_materi: null,
        video_materi: null
    });

    const [existingFile, setExistingFile] = useState(null);
    const [existingVideo, setExistingVideo] = useState(null);

    const [kelasList, setKelasList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(true);
    const [videoPreview, setVideoPreview] = useState(null);
    const [errors, setErrors] = useState({});

    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [kelasRes, materiRes] = await Promise.all([
                    api.get('/admin/classes'),
                    api.get(`/admin/materi/${id}`)
                ]);

                if (kelasRes.data.success) {
                    setKelasList(kelasRes.data.data);
                }

                if (materiRes.data.success) {
                    const data = materiRes.data.data;
                    setForm({
                        judul_materi: data.judul_materi,
                        deskripsi_materi: data.deskripsi_materi || "",
                        id_kelas: data.id_kelas,
                        pertemuan: data.pertemuan || "",
                        file_materi: null,
                        video_materi: null
                    });
                    setExistingFile(data.file_materi);
                    setExistingVideo(data.video_materi);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                Swal.fire('Error', 'Gagal memuat data materi', 'error');
                navigate('/materials');
            } finally {
                setDataLoading(false);
            }
        };
        fetchData();
    }, [id, navigate]);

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
                video_materi: null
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
                file_materi: null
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

        const newErrors = {};
        if (!form.judul_materi) newErrors.judul_materi = "Judul materi wajib diisi";
        if (!form.id_kelas) newErrors.id_kelas = "Kelas wajib dipilih";

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append('_method', 'PUT'); // Trick for Laravel
        formData.append('judul_materi', form.judul_materi);
        formData.append('deskripsi_materi', form.deskripsi_materi);
        formData.append('id_kelas', form.id_kelas);
        if (form.pertemuan) formData.append('pertemuan', form.pertemuan);

        if (form.file_materi) formData.append('file_materi', form.file_materi);
        if (form.video_materi) formData.append('video_materi', form.video_materi);

        try {
            await api.post(`/admin/materi/${id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            Swal.fire({
                icon: 'success',
                title: 'Berhasil',
                text: 'Materi berhasil diperbarui',
                timer: 1500,
                showConfirmButton: false
            }).then(() => navigate('/materials'));
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'Gagal memperbarui materi', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (dataLoading) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <FileText className="bg-white/20 p-1 rounded-lg" size={32} />
                        Edit Materi
                    </h2>
                    <p className="text-blue-100 text-sm mt-1">Perbarui data materi</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    {/* Same fields as Create */}
                    <div className="mb-6">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Judul Materi</label>
                        <input
                            name="judul_materi"
                            value={form.judul_materi}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Deskripsi</label>
                        <textarea
                            name="deskripsi_materi"
                            value={form.deskripsi_materi}
                            onChange={handleChange}
                            rows="3"
                            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Kelas</label>
                            <select
                                name="id_kelas"
                                value={form.id_kelas}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                            >
                                <option value="">Pilih Kelas</option>
                                {kelasList.map(k => (
                                    <option key={k.id_kelas} value={k.id_kelas}>
                                        {k.nama_kelas} - {k.nama_mata_kuliah}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Pertemuan Ke-</label>
                            <input
                                type="number"
                                name="pertemuan"
                                value={form.pertemuan}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="border-t border-gray-100 my-8"></div>

                    {/* Existing Content */}
                    <div className="mb-8">
                        <h3 className="font-bold text-gray-800 mb-4">Konten Saat Ini</h3>
                        {existingFile && (
                            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200 mb-4">
                                <FileText className="text-red-500" size={24} />
                                <span className="font-bold text-gray-700 flex-1 truncate">{existingFile.split('/').pop()}</span>
                                <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">File PDF/Doc</span>
                            </div>
                        )}
                        {existingVideo && (
                            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200 mb-4">
                                <Video className="text-blue-500" size={24} />
                                <span className="font-bold text-gray-700 flex-1 truncate">{existingVideo.split('/').pop()}</span>
                                <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">Video</span>
                            </div>
                        )}

                        <h3 className="font-bold text-gray-800 mb-4 mt-6">Ganti Konten (Opsional)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* File Upload UI reused/simplified */}
                            <div className={`border-2 border-dashed rounded-xl p-6 text-center ${form.file_materi ? 'border-green-400 bg-green-50' : 'border-gray-300'}`}>
                                <input type="file" onChange={handleFile} className="hidden" id="editFile" accept=".pdf,.doc,.docx,.ppt,.pptx" />
                                <label htmlFor="editFile" className="cursor-pointer block">
                                    <FileText className="mx-auto text-gray-400 mb-2" size={32} />
                                    <span className="text-sm font-bold text-gray-600">Upload File Baru</span>
                                </label>
                                {form.file_materi && <p className="text-xs text-green-600 font-bold mt-2">{form.file_materi.name}</p>}
                            </div>

                            <div className={`border-2 border-dashed rounded-xl p-6 text-center ${form.video_materi ? 'border-green-400 bg-green-50' : 'border-gray-300'}`}>
                                <input type="file" onChange={handleVideo} className="hidden" id="editVideo" accept="video/*" />
                                <label htmlFor="editVideo" className="cursor-pointer block">
                                    <Video className="mx-auto text-gray-400 mb-2" size={32} />
                                    <span className="text-sm font-bold text-gray-600">Upload Video Baru</span>
                                </label>
                                {form.video_materi && <p className="text-xs text-green-600 font-bold mt-2">{form.video_materi.name}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-between items-center pt-4">
                        <button
                            type="button"
                            onClick={() => navigate('/materials')}
                            className="px-6 py-3 rounded-xl border border-gray-300 font-bold hover:bg-gray-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-lg"
                        >
                            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
