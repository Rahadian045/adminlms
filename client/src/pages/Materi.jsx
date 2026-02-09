import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import {
    Trash2, Edit, Eye, Plus, X, Search, RotateCcw,
    BookOpen, FileText, Video, Calendar, MoreVertical,
    File,
    MonitorPlay
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function Materi() {
    const navigate = useNavigate();
    const [materi, setMateri] = useState([]);
    const [filteredMateri, setFilteredMateri] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [filterKelas, setFilterKelas] = useState("");
    const [filterPertemuan, setFilterPertemuan] = useState("");
    const [search, setSearch] = useState("");

    // Modal
    const [selectedMateri, setSelectedMateri] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    // Fetch data
    useEffect(() => {
        fetchMateri();
    }, []);

    const fetchMateri = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/materi');
            if (response.data.success) {
                const data = response.data.data.map(m => ({
                    ...m,
                    jenis_materi: m.video_materi ? 'Video' : m.file_materi ? 'Dokumen' : 'Teks',
                }));
                setMateri(data);
                setFilteredMateri(data);
            }
        } catch (error) {
            console.error('Error fetching materi:', error);
        } finally {
            setLoading(false);
        }
    };

    // Derived lists for filters
    const uniqueKelas = [...new Set(materi.map(m => m.id_kelas).filter(Boolean))].map(id => {
        const item = materi.find(m => m.id_kelas === id);
        return { id: item.id_kelas, name: item.nama_kelas, mata_kuliah: item.nama_mata_kuliah };
    });

    const uniquePertemuan = [...new Set(materi.map(m => m.pertemuan).filter(Boolean))].sort((a, b) => a - b);

    // Filtering Effect
    useEffect(() => {
        let result = [...materi];

        if (filterKelas) {
            result = result.filter(m => String(m.id_kelas) === String(filterKelas));
        }

        if (filterPertemuan) {
            result = result.filter(m => String(m.pertemuan) === String(filterPertemuan));
        }

        if (search) {
            const lowerSearch = search.toLowerCase();
            result = result.filter(m =>
                m.judul_materi?.toLowerCase().includes(lowerSearch) ||
                m.deskripsi_materi?.toLowerCase().includes(lowerSearch)
            );
        }

        // Sort: Pertemuan ASC, then Uploaded DESC
        result.sort((a, b) => {
            if (a.pertemuan && b.pertemuan) return a.pertemuan - b.pertemuan;
            return new Date(b.uploaded_at) - new Date(a.uploaded_at);
        });

        setFilteredMateri(result);
    }, [filterKelas, filterPertemuan, search, materi]);

    const resetFilters = () => {
        setFilterKelas("");
        setFilterPertemuan("");
        setSearch("");
    };

    const handleDelete = async (id) => {
        Swal.fire({
            title: 'Yakin hapus materi?',
            text: "Data yang dihapus tidak dapat dikembalikan",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await api.delete(`/admin/materi/${id}`);
                    await fetchMateri();
                    Swal.fire('Terhapus!', 'Materi berhasil dihapus.', 'success');
                } catch (error) {
                    Swal.fire('Gagal!', 'Terjadi kesalahan saat menghapus.', 'error');
                }
            }
        });
    };

    const handleViewDetail = (m) => {
        setSelectedMateri(m);
        setShowDetailModal(true);
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    // Stats Calculation
    const stats = {
        total: materi.length,
        dokumen: materi.filter(m => m.jenis_materi === 'Dokumen').length,
        video: materi.filter(m => m.jenis_materi === 'Video').length,
        pertemuan: uniquePertemuan.length
    };

    if (loading) return <div className="flex justify-center p-10"><div className="animate-spin h-10 w-10 border-4 border-purple-500 rounded-full border-t-transparent"></div></div>;

    return (
        <div className="p-6 bg-gray-50 min-h-screen font-sans">

            {/* Header Banner - Matches Image 2 */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-lg p-6 mb-8 flex justify-between items-center text-white">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-3">
                        <BookOpen size={28} />
                        Data Materi Perkuliahan
                    </h1>
                    <p className="text-purple-100 mt-1 text-sm opacity-90">
                        Admin Control Panel
                    </p>
                </div>
                <button
                    onClick={() => navigate('create')}
                    className="bg-white/20 hover:bg-white/30 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 border border-white/30"
                >
                    <Plus size={18} />
                    Tambah Materi
                </button>
            </div>

            {/* Stats Cards - Matches Image 2 Layout */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
                    <h3 className="text-3xl font-black text-blue-600 mb-1">{stats.total}</h3>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Materi</p>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
                    <h3 className="text-3xl font-black text-red-500 mb-1">{stats.dokumen}</h3>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Materi Dokumen</p>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
                    <h3 className="text-3xl font-black text-purple-600 mb-1">{stats.video}</h3>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Materi Video</p>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
                    <h3 className="text-3xl font-black text-green-600 mb-1">{stats.pertemuan}</h3>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Pertemuan</p>
                </div>
            </div>

            {/* Filters - Matches Image 2 Layout */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-3">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Filter Kelas</label>
                        <select
                            value={filterKelas}
                            onChange={(e) => setFilterKelas(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-sm font-medium text-gray-700"
                        >
                            <option value="">Semua Kelas</option>
                            {uniqueKelas.map(k => (
                                <option key={k.id} value={k.id}>{k.name} - {k.mata_kuliah}</option>
                            ))}
                        </select>
                    </div>

                    <div className="md:col-span-3">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Filter Pertemuan</label>
                        <select
                            value={filterPertemuan}
                            onChange={(e) => setFilterPertemuan(e.target.value)}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-sm font-medium text-gray-700"
                        >
                            <option value="">Semua Pertemuan</option>
                            {uniquePertemuan.map(p => (
                                <option key={p} value={p}>Pertemuan {p}</option>
                            ))}
                        </select>
                    </div>

                    <div className="md:col-span-4">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Cari Materi</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari judul atau deskripsi..."
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-sm font-medium"
                            />
                        </div>
                    </div>

                    <div className="md:col-span-2">
                        <button
                            onClick={resetFilters}
                            className="w-full py-2.5 bg-white border border-gray-300 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                        >
                            <RotateCcw size={16} />
                            Reset Filter
                        </button>
                    </div>
                </div>

                {/* Active Filters Badges */}
                {(filterKelas || filterPertemuan || search) && (
                    <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                        <span className="text-xs font-bold text-gray-400 uppercase self-center mr-1">Filter Aktif:</span>
                        {filterKelas && (
                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-2">
                                Kelas: {uniqueKelas.find(k => String(k.id) === String(filterKelas))?.name}
                                <button onClick={() => setFilterKelas("")} className="hover:text-blue-900"><X size={12} /></button>
                            </span>
                        )}
                        {filterPertemuan && (
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-2">
                                Pertemuan: {filterPertemuan}
                                <button onClick={() => setFilterPertemuan("")} className="hover:text-green-900"><X size={12} /></button>
                            </span>
                        )}
                        {search && (
                            <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-2">
                                Search: {search}
                                <button onClick={() => setSearch("")} className="hover:text-purple-900"><X size={12} /></button>
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Table - Matches Image 2 Columns */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-16">No</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Judul Materi</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Pertemuan</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Kelas</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Jenis</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Upload</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right w-40">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredMateri.length > 0 ? (
                            filteredMateri.map((m, index) => (
                                <tr key={m.id_materi} className="hover:bg-purple-50/30 transition-colors group">
                                    <td className="px-6 py-4 text-gray-500 font-medium text-sm">{index + 1}</td>
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-gray-800 text-sm">{m.judul_materi}</p>
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-1 max-w-xs">{m.deskripsi_materi || 'Tidak ada deskripsi'}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        {m.pertemuan ? (
                                            <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-bold border border-gray-200">
                                                Pertemuan {String(m.pertemuan).padStart(2, '0')}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400 text-xs">-</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-bold border border-blue-100">
                                            {m.nama_kelas}
                                        </span>
                                        <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-tight">{m.nama_mata_kuliah}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        {m.jenis_materi === 'Dokumen' && (
                                            <span className="flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-md border border-red-100 w-fit">
                                                <FileText size={14} /> Dokumen
                                            </span>
                                        )}
                                        {m.jenis_materi === 'Video' && (
                                            <span className="flex items-center gap-1.5 text-xs font-bold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-100 w-fit">
                                                <MonitorPlay size={14} /> Video
                                            </span>
                                        )}
                                        {m.jenis_materi === 'Teks' && (
                                            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-600 bg-gray-50 px-2.5 py-1 rounded-md border border-gray-200 w-fit">
                                                <File size={14} /> Teks
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-xs font-medium text-gray-600">{formatDate(m.uploaded_at)}</p>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => handleViewDetail(m)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                                                title="Lihat Detail"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            <button
                                                onClick={() => navigate(`edit/${m.id_materi}`)}
                                                className="p-1.5 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors border border-transparent hover:border-yellow-100"
                                                title="Edit Data"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(m.id_materi)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                                title="Hapus Data"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" className="py-20 text-center">
                                    <div className="flex flex-col items-center justify-center text-gray-400">
                                        <div className="bg-gray-50 p-4 rounded-full mb-3">
                                            <BookOpen size={40} className="text-gray-300" />
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-600">Tidak ada data materi</h3>
                                        <p className="text-sm text-gray-500 mt-1 max-w-xs mx-auto">
                                            Data materi belum tersedia atau tidak sesuai dengan filter yang dipilih
                                        </p>
                                        <button
                                            onClick={resetFilters}
                                            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
                                        >
                                            <RotateCcw size={14} />
                                            Reset Filter
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Detail Modal */}
            {showDetailModal && selectedMateri && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
                        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-5 rounded-t-2xl flex justify-between items-center">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <BookOpen size={20} />
                                Detail Materi
                            </h3>
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="bg-white/20 hover:bg-white/30 p-1.5 rounded-lg transition-colors text-white"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Header Info */}
                            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-800 leading-tight">{selectedMateri.judul_materi}</h2>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        <span className="bg-purple-100 text-purple-700 px-2.5 py-0.5 rounded-md text-xs font-bold border border-purple-200">
                                            Pertemuan {selectedMateri.pertemuan}
                                        </span>
                                        <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${selectedMateri.video_materi
                                                ? 'bg-pink-100 text-pink-700 border-pink-200'
                                                : 'bg-green-100 text-green-700 border-green-200'
                                            }`}>
                                            {selectedMateri.video_materi ? 'Video Learning' : 'Dokumen Materi'}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-500 uppercase font-bold">Uploaded</p>
                                    <p className="text-sm font-medium text-gray-700">{formatDate(selectedMateri.uploaded_at)}</p>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                                <h4 className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-2">
                                    <FileText size={14} /> Deskripsi
                                </h4>
                                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                                    {selectedMateri.deskripsi_materi || 'Tidak ada deskripsi yang tersedia untuk materi ini.'}
                                </p>
                            </div>

                            {/* Class Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                                    <p className="text-xs font-bold text-blue-600 uppercase mb-1">Kelas</p>
                                    <p className="font-bold text-gray-800">{selectedMateri.nama_kelas}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{selectedMateri.nama_mata_kuliah}</p>
                                </div>
                                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                                    <p className="text-xs font-bold text-indigo-600 uppercase mb-1">Dosen Pengampu</p>
                                    <p className="font-bold text-gray-800">{selectedMateri.dosen_name}</p>
                                </div>
                            </div>

                            {/* Files */}
                            <div>
                                <h4 className="text-sm font-bold text-gray-800 mb-3">File Lampiran</h4>

                                {selectedMateri.file_materi && (
                                    <a
                                        href={`/storage/${selectedMateri.file_materi}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:border-red-300 hover:shadow-md transition-all group cursor-pointer"
                                    >
                                        <div className="bg-red-50 p-3 rounded-lg group-hover:bg-red-100 transition-colors">
                                            <FileText className="text-red-500" size={24} />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-700 group-hover:text-red-600 transition-colors">
                                                {selectedMateri.file_materi.split('/').pop()}
                                            </p>
                                            <p className="text-xs text-gray-500">Klik untuk melihat dokumen</p>
                                        </div>
                                        <div className="bg-gray-50 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                                            Download
                                        </div>
                                    </a>
                                )}

                                {selectedMateri.video_materi && (
                                    <a
                                        href={`/storage/${selectedMateri.video_materi}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:border-pink-300 hover:shadow-md transition-all group cursor-pointer mt-3"
                                    >
                                        <div className="bg-pink-50 p-3 rounded-lg group-hover:bg-pink-100 transition-colors">
                                            <Video className="text-pink-500" size={24} />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-700 group-hover:text-pink-600 transition-colors">
                                                {selectedMateri.video_materi.split('/').pop()}
                                            </p>
                                            <p className="text-xs text-gray-500">Klik untuk memutar video</p>
                                        </div>
                                        <div className="bg-gray-50 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-600 group-hover:bg-pink-600 group-hover:text-white transition-all">
                                            Play Video
                                        </div>
                                    </a>
                                )}

                                {!selectedMateri.file_materi && !selectedMateri.video_materi && (
                                    <div className="text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-400">
                                        <File size={32} className="mx-auto mb-2 opacity-50" />
                                        <p className="text-sm">Tidak ada file lampiran</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-gray-50 p-5 rounded-b-2xl border-t border-gray-100 flex justify-end">
                            <button
                                onClick={() => setShowDetailModal(false)}
                                className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-colors shadow-sm"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
