import React, { useEffect, useState } from 'react';
import api from '../api';
import { Plus, Edit, Trash2, Search, BookOpen, GraduationCap, User, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassModal from '../components/GlassModal';

const Classes = () => {
    const [classes, setClasses] = useState([]);
    const [dosenList, setDosenList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterProdi, setFilterProdi] = useState('All');
    const [filterAngkatan, setFilterAngkatan] = useState('All');
    const [filterKelas, setFilterKelas] = useState('All');

    const [formData, setFormData] = useState({
        id_kelas: '',
        nama_kelas: '',
        kode_mata_kuliah: '',
        nama_mata_kuliah: '',
        prodi: '',
        angkatan: '',
        id_dosen: '',
        id_kelas_mahasiswa: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [classesRes, dosenRes] = await Promise.all([
                api.get('/admin/classes'),
                api.get('/admin/dosen')
            ]);
            if (classesRes.data.success) setClasses(classesRes.data.data);
            if (dosenRes.data.success) setDosenList(dosenRes.data.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (cls = null) => {
        if (cls) {
            setIsEdit(true);
            setFormData({
                id_kelas: cls.id_kelas,
                nama_kelas: cls.nama_kelas,
                kode_mata_kuliah: cls.kode_mata_kuliah,
                nama_mata_kuliah: cls.nama_mata_kuliah,
                prodi: cls.prodi,
                angkatan: cls.angkatan,
                id_dosen: cls.id_dosen || '',
                id_kelas_mahasiswa: cls.id_kelas_mahasiswa
            });
        } else {
            setIsEdit(false);
            setFormData({
                id_kelas: '',
                nama_kelas: '',
                kode_mata_kuliah: '',
                nama_mata_kuliah: '',
                prodi: '',
                angkatan: '',
                id_dosen: '',
                id_kelas_mahasiswa: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await api.put('/admin/classes/' + formData.id_kelas, formData);
            } else {
                await api.post('/admin/classes', formData);
            }
            fetchData();
            setIsModalOpen(false);
        } catch (error) {
            console.error('Operation failed:', error);
            alert('Failed to save class');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this class?')) {
            try {
                await api.delete(`/admin/classes/${id}`);
                fetchData();
            } catch (error) {
                console.error('Delete failed:', error);
                alert('Failed to delete class');
            }
        }
    };

    // Filter Logic
    const uniqueProdi = ['All', ...new Set(classes.map(c => c.prodi).filter(Boolean))];
    const uniqueAngkatan = ['All', ...new Set(classes.map(c => c.angkatan).filter(Boolean))];
    const uniqueKelas = ['All', ...new Set(classes.map(c => c.nama_kelas).filter(Boolean))];

    const filteredList = classes.filter(cls => {
        const matchesSearch =
            cls.nama_kelas?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cls.nama_mata_kuliah?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cls.kode_mata_kuliah?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesProdi = filterProdi === 'All' || cls.prodi === filterProdi;
        const matchesAngkatan = filterAngkatan === 'All' || cls.angkatan === filterAngkatan;
        const matchesKelas = filterKelas === 'All' || cls.nama_kelas === filterKelas;

        return matchesSearch && matchesProdi && matchesAngkatan && matchesKelas;
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tight">Class Management</h2>
                    <p className="text-purple-200 mt-1">Manage academic classes and assignments.</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleOpenModal()}
                    className="bg-white text-gray-900 px-6 py-3 rounded-2xl shadow-lg shadow-purple-900/10 font-bold flex items-center space-x-2 w-fit transition-all hover:shadow-purple-500/20 border border-purple-100"
                >
                    <Plus size={20} />
                    <span>Add New Class</span>
                </motion.button>
            </div>

            <div className="bg-white rounded-3xl shadow-xl shadow-purple-900/5 border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-3.5 text-gray-500" size={20} />
                        <input
                            type="text"
                            placeholder="Search class, course or code..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all text-gray-900 placeholder-gray-500"
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Prodi:</span>
                            <select
                                value={filterProdi}
                                onChange={(e) => setFilterProdi(e.target.value)}
                                className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500 transition-all font-medium"
                            >
                                {uniqueProdi.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Angkatan:</span>
                            <select
                                value={filterAngkatan}
                                onChange={(e) => setFilterAngkatan(e.target.value)}
                                className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500 transition-all font-medium"
                            >
                                {uniqueAngkatan.map(a => <option key={a} value={a}>{a}</option>)}
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kelas:</span>
                            <select
                                value={filterKelas}
                                onChange={(e) => setFilterKelas(e.target.value)}
                                className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500 transition-all font-medium"
                            >
                                {uniqueKelas.map(k => <option key={k} value={k}>{k}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left bg-transparent border-collapse">
                        <thead className="bg-purple-700 text-white font-bold uppercase text-sm tracking-wider shadow-md">
                            <tr>
                                <th className="p-5 rounded-tl-2xl pl-6 shadow-inner">Nama Kelas</th>
                                <th className="p-5">Mata Kuliah</th>
                                <th className="p-5">Prodi</th>
                                <th className="p-5">Angkatan</th>
                                <th className="p-5">Dosen</th>
                                <th className="p-5">Kelas Mhs</th>
                                <th className="p-5 text-right rounded-tr-2xl pr-6 shadow-inner">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-purple-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-gray-400">Loading classes...</td>
                                </tr>
                            ) : filteredList.map((cls, index) => (
                                <motion.tr
                                    key={cls.id_kelas}
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.03 }}
                                    className="hover:bg-purple-50 transition-colors group"
                                >
                                    <td className="p-4 pl-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 font-bold shadow-sm border border-purple-100">
                                                <BookOpen size={20} />
                                            </div>
                                            <span className="font-bold text-gray-800">{cls.nama_kelas}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-gray-700 text-sm">{cls.nama_mata_kuliah}</span>
                                            <span className="text-[10px] text-gray-400 uppercase font-bold">{cls.kode_mata_kuliah}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold border border-blue-100">
                                            {cls.prodi}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className="font-medium text-gray-600 text-sm">{cls.angkatan}</span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                                                <User size={12} className="text-gray-400" />
                                            </div>
                                            <span className="text-sm text-gray-700 font-medium">{cls.dosen_name || 'Unassigned'}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded-lg text-xs font-black border border-purple-100">
                                            {cls.id_kelas_mahasiswa}
                                        </span>
                                    </td>
                                    <td className="p-4 pr-6 text-right">
                                        <div className="flex items-center justify-end space-x-2">
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleOpenModal(cls)}
                                                className="p-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-all border border-gray-200 shadow-sm"
                                            >
                                                <Edit size={16} />
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleDelete(cls.id_kelas)}
                                                className="p-2 bg-white text-red-600 rounded-lg hover:bg-red-50 transition-all border border-gray-200 shadow-sm"
                                            >
                                                <Trash2 size={16} />
                                            </motion.button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                            {!loading && filteredList.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-gray-400 italic bg-gray-50/50 rounded-b-3xl">No classes found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <GlassModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEdit ? "Edit Academic Class" : "Create New Class"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Nama Kelas</label>
                            <input
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                                value={formData.nama_kelas}
                                onChange={e => setFormData({ ...formData, nama_kelas: e.target.value })}
                                placeholder="e.g. IF-3A"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Kode MK</label>
                            <input
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                                value={formData.kode_mata_kuliah}
                                onChange={e => setFormData({ ...formData, kode_mata_kuliah: e.target.value })}
                                placeholder="e.g. MK001"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Nama Mata Kuliah</label>
                        <input
                            required
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                            value={formData.nama_mata_kuliah}
                            onChange={e => setFormData({ ...formData, nama_mata_kuliah: e.target.value })}
                            placeholder="e.g. Algorithm and Programming"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Prodi</label>
                            <select
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                                value={formData.prodi}
                                onChange={e => setFormData({ ...formData, prodi: e.target.value })}
                            >
                                <option value="">Select Prodi</option>
                                <option value="Pendidikan Informatika">Pendidikan Informatika</option>
                                <option value="Pendidikan Ipa">Pendidikan Ipa</option>
                                <option value="Pendidikan Guru Sekolah Dasar">Pendidikan Guru Sekolah Dasar</option>
                                <option value="Pendidikan Bahasa dan Sastra Indonesia">Pendidikan Bahasa dan Sastra Indonesia</option>
                                <option value="Pendidikan Guru Anak Usia Dini">Pendidikan Guru Anak Usia Dini</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Angkatan</label>
                            <input
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                                value={formData.angkatan}
                                onChange={e => setFormData({ ...formData, angkatan: e.target.value })}
                                placeholder="2023"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Dosen Pengampu</label>
                        <select
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                            value={formData.id_dosen}
                            onChange={e => setFormData({ ...formData, id_dosen: e.target.value })}
                        >
                            <option value="">Select Lecturer</option>
                            {dosenList.map(d => (
                                <option key={d.id_dosen} value={d.id_dosen}>{d.nama}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Link ID Kelas Mahasiswa</label>
                        <input
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                            value={formData.id_kelas_mahasiswa}
                            onChange={e => setFormData({ ...formData, id_kelas_mahasiswa: e.target.value })}
                            placeholder="IF-3A"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-purple-600 text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all mt-4"
                    >
                        {isEdit ? 'Save Changes' : 'Create Class'}
                    </button>
                </form>
            </GlassModal>
        </div>
    );
};

export default Classes;
