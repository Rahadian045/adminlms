import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import {
    Users, UserCheck, UserX, Search, Filter, RefreshCcw, FileSpreadsheet,
    Eye, Send, Edit, AlertCircle, Trash2, Mail, Calendar, GraduationCap,
    School, CheckCircle, XCircle
} from 'lucide-react';
import GlassModal from '../components/GlassModal';

const Mahasiswa = () => {
    const navigate = useNavigate();
    const [mahasiswaList, setMahasiswaList] = useState([]);
    const [filteredList, setFilteredList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [kelasOptions, setKelasOptions] = useState([]);

    // Filters
    const [filterProdi, setFilterProdi] = useState('All');
    const [filterAngkatan, setFilterAngkatan] = useState('All');
    const [filterKelas, setFilterKelas] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    // Modal & Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [formData, setFormData] = useState({
        id: '', name: '', nim: '', email: '', password: '', id_kelas_mahasiswa: ''
    });

    useEffect(() => {
        fetchMahasiswa();
        fetchKelasOptions();
    }, []);

    const fetchKelasOptions = async () => {
        try {
            const response = await api.get('/admin/list-kelas-mahasiswa');
            if (response.data.success) {
                setKelasOptions(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching kelas options:', error);
        }
    };

    useEffect(() => {
        applyFilters();
    }, [mahasiswaList, filterProdi, filterAngkatan, filterKelas, searchTerm]);

    const fetchMahasiswa = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/mahasiswa');
            if (response.data.success) {
                setMahasiswaList(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching mahasiswa:', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let result = [...mahasiswaList];

        if (filterProdi !== 'All') {
            result = result.filter(m => m.kelas_mahasiswa?.program_studi === filterProdi);
        }

        if (filterAngkatan !== 'All') {
            result = result.filter(m => m.kelas_mahasiswa?.angkatan == filterAngkatan);
        }

        if (filterKelas !== 'All') {
            result = result.filter(m => m.kelas_mahasiswa?.kelas === filterKelas);
        }

        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            result = result.filter(m =>
                m.name.toLowerCase().includes(lowerSearch) ||
                m.nim.toLowerCase().includes(lowerSearch) ||
                m.email.toLowerCase().includes(lowerSearch) ||
                (m.kelas_mahasiswa?.program_studi || '').toLowerCase().includes(lowerSearch)
            );
        }

        setFilteredList(result);
    };

    const resetFilters = () => {
        setFilterProdi('All');
        setFilterAngkatan('All');
        setFilterKelas('All');
        setSearchTerm('');
    };

    // Stats
    const stats = {
        total: mahasiswaList.length,
        active: mahasiswaList.filter(m => m.email_verified_at).length,
        male: 0,
        female: 0
    };

    // Unique Options for Filter
    const uniqueProdi = ['All', ...new Set(mahasiswaList.map(m => m.kelas_mahasiswa?.program_studi).filter(Boolean))].sort();
    const uniqueAngkatan = ['All', ...new Set(mahasiswaList.map(m => m.kelas_mahasiswa?.angkatan).filter(Boolean))].sort((a, b) => b - a);
    const uniqueKelas = ['All', ...new Set(mahasiswaList.map(m => m.kelas_mahasiswa?.kelas).filter(Boolean))].sort();

    // Handlers
    const handleOpenModal = (m = null) => {
        if (m) {
            setIsEdit(true);
            setFormData({ ...m, password: '' });
        } else {
            setIsEdit(false);
            setFormData({ id: '', name: '', nim: '', email: '', password: '', id_kelas_mahasiswa: '' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await api.put(`/admin/mahasiswa/${formData.id}`, formData);
            } else {
                await api.post('/admin/mahasiswa', formData);
            }
            fetchMahasiswa();
            setIsModalOpen(false);
        } catch (error) {
            alert('Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Delete this user?')) {
            try {
                await api.delete(`/admin/mahasiswa/${id}`);
                fetchMahasiswa();
            } catch (error) {
                alert('Failed to delete');
            }
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'numeric', year: 'numeric' });
    };

    if (loading) return <div className="flex justify-center p-10"><div className="animate-spin h-10 w-10 border-4 border-purple-500 rounded-full border-t-transparent"></div></div>;

    return (
        <div className="p-6 bg-gray-50 min-h-screen font-sans space-y-6">

            {/* Header Banner */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-lg p-6 text-white flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-3">
                        <Users size={28} />
                        Data Mahasiswa
                    </h1>
                    <p className="text-purple-100 mt-1 text-sm opacity-90">
                        Manajemen data mahasiswa per kelas
                    </p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-white/20 hover:bg-white/30 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 border border-white/30"
                >
                    <Users size={18} />
                    Tambah Mahasiswa
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center">
                    <h3 className="text-3xl font-black text-blue-600 mb-1">{stats.total}</h3>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Mahasiswa</p>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center">
                    <h3 className="text-3xl font-black text-green-600 mb-1">{stats.active}</h3>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Akun Aktif</p>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center">
                    <h3 className="text-3xl font-black text-blue-500 mb-1">{stats.male}</h3>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Laki-laki</p>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center">
                    <h3 className="text-3xl font-black text-pink-500 mb-1">{stats.female}</h3>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Perempuan</p>
                </div>
            </div>

            {/* Filter Section */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                    <h3 className="font-bold flex items-center gap-2 text-gray-700">
                        <Filter size={18} /> Filter Data
                    </h3>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-sm">
                            <label className="flex items-center gap-1 cursor-pointer">
                                <input type="radio" name="filterType" className="text-purple-600 focus:ring-purple-500" />
                                <span className="text-gray-600">Data Filter</span>
                            </label>
                            <label className="flex items-center gap-1 cursor-pointer">
                                <input type="radio" name="filterType" defaultChecked className="text-purple-600 focus:ring-purple-500" />
                                <span className="text-gray-900 font-medium">Semua Data</span>
                            </label>
                        </div>
                        <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors">
                            <FileSpreadsheet size={16} /> Export Excel
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-3">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Program Studi</label>
                        <select
                            value={filterProdi}
                            onChange={(e) => setFilterProdi(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-black"
                        >
                            <option value="All">Semua Prodi</option>
                            {uniqueProdi.filter(k => k !== 'All').map(k => (
                                <option key={k} value={k}>{k}</option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Angkatan</label>
                        <select
                            value={filterAngkatan}
                            onChange={(e) => setFilterAngkatan(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-black"
                        >
                            <option value="All">Semua</option>
                            {uniqueAngkatan.filter(k => k !== 'All').map(k => (
                                <option key={k} value={k}>{k}</option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kelas</label>
                        <select
                            value={filterKelas}
                            onChange={(e) => setFilterKelas(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-black"
                        >
                            <option value="All">Semua</option>
                            {uniqueKelas.filter(k => k !== 'All').map(k => (
                                <option key={k} value={k}>{k}</option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Cari Mahasiswa</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Nama, NIM..."
                                className="w-full px-3 py-2 pl-9 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-black"
                            />
                            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <button
                            onClick={resetFilters}
                            className="w-full py-2 bg-white border border-gray-300 text-gray-600 rounded-lg text-sm font-bold hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors"
                        >
                            <RefreshCcw size={14} /> Reset
                        </button>
                    </div>
                </div>
                <div className="mt-3 text-xs text-gray-500 font-medium">
                    Menampilkan {filteredList.length} dari {mahasiswaList.length} mahasiswa
                </div>
            </div>

            {/* Table Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-5 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider w-12">No</th>
                            <th className="px-5 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Mahasiswa</th>
                            <th className="px-5 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Informasi Akademik</th>
                            <th className="px-5 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Kontak & Status</th>
                            <th className="px-5 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider text-right w-48">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredList.length > 0 ? (
                            filteredList.map((m, index) => (
                                <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-5 py-4 text-gray-500 font-medium text-sm align-top pt-5">{index + 1}</td>

                                    {/* Mahasiswa Info */}
                                    <td className="px-5 py-4 align-top">
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center font-bold text-lg overflow-hidden shrink-0 mt-1 shadow-sm">
                                                {m.foto && m.foto !== 'default_mahasiswa.png' ? (
                                                    <img src={`/storage/img/mahasiswa/${m.foto}`} alt={m.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <Users size={20} />
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-base subpixel-antialiased">{m.name}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-gray-500 text-xs font-medium flex items-center gap-1">
                                                        <span className="font-bold text-gray-400">NIM:</span> <span className="text-gray-600 font-mono tracking-tight">{m.nim}</span>
                                                    </span>
                                                </div>
                                                <div className="mt-2 flex gap-1">
                                                    <span className="inline-flex items-center justify-center w-6 h-6 bg-purple-100 text-purple-700 rounded-lg">
                                                        <Users size={12} />
                                                    </span>
                                                    <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded flex items-center">-</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Informasi Akademik */}
                                    <td className="px-5 py-4 align-top space-y-2.5">
                                        <div className="flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-2 w-fit shadow-sm ${m.kelas_mahasiswa?.program_studi ? 'bg-blue-500 text-white shadow-blue-200' : 'bg-red-100 text-red-600 border border-red-200'
                                                }`}>
                                                <GraduationCap size={13} className={m.kelas_mahasiswa?.program_studi ? "text-white/90" : "text-red-500"} />
                                                {m.kelas_mahasiswa?.program_studi || 'Belum ada Prodi'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-2 w-fit shadow-sm ${m.kelas_mahasiswa?.angkatan ? 'bg-gray-500 text-white shadow-gray-200' : 'bg-red-100 text-red-600 border border-red-200'
                                                }`}>
                                                <Calendar size={13} className={m.kelas_mahasiswa?.angkatan ? "text-white/90" : "text-red-500"} />
                                                {m.kelas_mahasiswa?.angkatan ? `Angkatan ${m.kelas_mahasiswa.angkatan}` : 'Belum ada Angkatan'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-2 w-fit shadow-sm ${m.kelas_mahasiswa?.kelas ? 'bg-green-600 text-white shadow-green-200' : 'bg-red-100 text-red-600 border border-red-200'
                                                }`}>
                                                <School size={13} className={m.kelas_mahasiswa?.kelas ? "text-white/90" : "text-red-500"} />
                                                {m.kelas_mahasiswa?.kelas ? `Kelas ${m.kelas_mahasiswa.kelas}` : 'Belum ada Kelas'}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Kontak & Status */}
                                    <td className="px-5 py-4 align-top space-y-3">
                                        <div className="flex items-start gap-2.5">
                                            <Mail size={15} className="text-blue-500 mt-0.5 shrink-0" />
                                            <a href={`mailto:${m.email}`} className="text-xs text-gray-700 font-bold hover:text-blue-600 truncate max-w-[150px] block transition-colors">
                                                {m.email}
                                            </a>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            {m.email_verified_at ?
                                                <CheckCircle size={15} className="text-green-500 shrink-0" /> :
                                                <XCircle size={15} className="text-red-500 shrink-0" />
                                            }
                                            <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${m.email_verified_at
                                                ? 'bg-green-50 text-green-600 border-green-100'
                                                : 'bg-red-50 text-red-600 border-red-100'
                                                }`}>
                                                {m.email_verified_at ? 'Akun Aktif' : 'Belum Aktif'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2.5 text-gray-400">
                                            <Calendar size={15} className="shrink-0" />
                                            <span className="text-[11px] font-medium text-gray-500">
                                                Daftar: {formatDate(m.created_at)}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Aksi */}
                                    <td className="px-5 py-4 align-top text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => navigate(`/mahasiswa/${m.id}`)}
                                                className="w-8 h-8 flex items-center justify-center bg-white text-cyan-500 border border-cyan-200 rounded-lg hover:bg-cyan-50 hover:border-cyan-300 transition-all shadow-sm"
                                                title="Lihat Detail"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            <button
                                                className="w-8 h-8 flex items-center justify-center bg-white text-green-600 border border-green-200 rounded-lg hover:bg-green-50 hover:border-green-300 transition-all shadow-sm"
                                                title="Kirim Pesan"
                                            >
                                                <Send size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleOpenModal(m)}
                                                className="w-8 h-8 flex items-center justify-center bg-white text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all shadow-sm"
                                                title="Edit Data"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(m.id)}
                                                className="w-8 h-8 flex items-center justify-center bg-white text-red-500 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition-all shadow-sm"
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
                                <td colSpan="5" className="p-10 text-center text-gray-500">
                                    <div className="flex flex-col items-center">
                                        <div className="bg-gray-50 p-6 rounded-full mb-4">
                                            <Users size={40} className="text-gray-300" />
                                        </div>
                                        <p className="font-bold text-gray-600 text-lg">Tidak ada data mahasiswa</p>
                                        <p className="text-sm mt-1 text-gray-400">Coba ubah filter pencarian Anda atau tambahkan data baru</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal - Keeping it simple for CRUD */}
            <GlassModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEdit ? "Edit Mahasiswa" : "Tambah Mahasiswa"}
            >
                <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                    <div>
                        <label className="text-sm font-bold text-gray-700 mb-1 block">Nama Lengkap</label>
                        <input required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-purple-500 text-black"
                            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 mb-1 block">Kelas</label>
                        <select
                            required
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-purple-500 bg-white text-black"
                            value={formData.id_kelas_mahasiswa}
                            onChange={e => setFormData({ ...formData, id_kelas_mahasiswa: e.target.value })}
                        >
                            <option value="">Pilih Kelas</option>
                            {kelasOptions.map(k => (
                                <option key={k.id} value={k.id}>
                                    {k.program_studi} - {k.angkatan} - Kelas {k.kelas}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 mb-1 block">NIM</label>
                        <input required className="w-full px-4 py-2.5 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-purple-500 text-black"
                            value={formData.nim} onChange={e => setFormData({ ...formData, nim: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 mb-1 block">Email</label>
                        <input required type="email" className="w-full px-4 py-2.5 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-purple-500 text-black"
                            value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 mb-1 block">Password</label>
                        <input type="password" className="w-full px-4 py-2.5 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-purple-500 text-black"
                            placeholder={isEdit ? "Biarkan kosong jika tidak diubah" : "Password akun"}
                            required={!isEdit}
                            value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                    </div>
                    <button type="submit" className="w-full bg-purple-600 text-white font-bold py-3 rounded-xl hover:bg-purple-700 transition-colors mt-4">
                        {isEdit ? 'Simpan Perubahan' : 'Tambah Mahasiswa'}
                    </button>
                </form>
            </GlassModal>
        </div>
    );
};

export default Mahasiswa;
