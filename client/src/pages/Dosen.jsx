import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Plus, Edit, Trash2, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassModal from '../components/GlassModal';

const Dosen = () => {
    const navigate = useNavigate();
    const [dosenList, setDosenList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterProdi, setFilterProdi] = useState('All');

    // Form State
    const [formData, setFormData] = useState({
        id_dosen: '',
        nama: '',
        nip: '',
        prodi: '',
        password: ''
    });
    const [isEdit, setIsEdit] = useState(false);

    useEffect(() => {
        fetchDosen();
    }, []);

    const fetchDosen = async () => {
        try {
            const response = await api.get('/admin/dosen');
            if (response.data.success) {
                setDosenList(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching dosen:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (dosen = null) => {
        if (dosen) {
            setIsEdit(true);
            setFormData({
                id_dosen: dosen.id_dosen,
                nama: dosen.nama,
                nip: dosen.nip,
                prodi: dosen.prodi,
                password: ''
            });
        } else {
            setIsEdit(false);
            setFormData({
                id_dosen: '',
                nama: '',
                nip: '',
                prodi: '',
                password: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await api.put('/admin/dosen/' + formData.id_dosen, formData);
            } else {
                await api.post('/admin/dosen', formData);
            }
            fetchDosen();
            setIsModalOpen(false);
        } catch (error) {
            alert('Operation failed: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this lecturer?')) {
            try {
                await api.delete(`/admin/dosen/${id}`);
                fetchDosen();
            } catch (error) {
                alert('Failed to delete');
            }
        }
    };

    // Filter Logic
    const uniqueProdi = ['All', ...new Set(dosenList.map(d => d.prodi).filter(Boolean))];

    const filteredDosen = dosenList.filter(d => {
        const matchesSearch =
            d.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
            d.nip.includes(searchTerm) ||
            d.prodi.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesProdi = filterProdi === 'All' || d.prodi === filterProdi;

        return matchesSearch && matchesProdi;
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black text-gray-800 tracking-tight">Dosen Management</h2>
                    <p className="text-gray-500 mt-1">Manage lecturers and their assignments.</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleOpenModal()}
                    className="bg-white text-gray-900 px-6 py-3 rounded-2xl shadow-lg shadow-purple-900/10 font-bold flex items-center space-x-2 w-fit transition-all hover:shadow-purple-500/20 border border-purple-100"
                >
                    <Plus size={20} />
                    <span>Add New Dosen</span>
                </motion.button>
            </div>

            {/* Content Card - Solid White */}
            <div className="bg-white rounded-3xl p-1 border border-gray-100 shadow-xl shadow-purple-900/5">
                {/* Toolbar */}
                <div className="p-6 flex flex-col md:flex-row gap-4 justify-between bg-white rounded-2xl shadow-sm mb-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by Name, NIP..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Filter className="absolute left-3 top-3.5 text-gray-500" size={16} />
                            <select
                                value={filterProdi}
                                onChange={(e) => setFilterProdi(e.target.value)}
                                className="pl-10 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-purple-500 font-medium text-gray-600 appearance-none cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                                {uniqueProdi.map(prodi => (
                                    <option key={prodi} value={prodi}>{prodi === 'All' ? 'All Prodi' : prodi}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left bg-transparent border-collapse">
                        <thead className="bg-purple-700 text-white font-bold uppercase text-sm tracking-wider shadow-md">
                            <tr>
                                <th className="p-5 rounded-tl-2xl pl-6 shadow-inner">Nama Dosen</th>
                                <th className="p-5">NIP</th>
                                <th className="p-5">Prodi</th>
                                <th className="p-5">Jumlah Kelas</th>
                                <th className="p-5 text-right rounded-tr-2xl pr-6 shadow-inner">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-purple-50">
                            {filteredDosen.map((dosen, index) => (
                                <motion.tr
                                    key={dosen.id_dosen}
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.03 }}
                                    onClick={() => navigate(`/dosen/${dosen.id_dosen}`)}
                                    className="hover:bg-purple-50 transition-colors group cursor-pointer"
                                >
                                    <td className="p-4 pl-6">
                                        <div className="flex items-center gap-3">
                                            {/* Photo / Avatar */}
                                            <div className="w-10 h-10 rounded-full bg-white border-2 border-purple-100 flex items-center justify-center text-purple-600 font-bold text-sm shadow-sm overflow-hidden shrink-0">
                                                {dosen.nama ? dosen.nama.charAt(0) : 'D'}
                                            </div>
                                            {/* Name Only */}
                                            <p className="font-bold text-gray-800 text-base group-hover:text-purple-700 transition-colors tracking-tight">{dosen.nama}</p>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="px-2.5 py-1 bg-white border border-purple-100 text-purple-700 rounded-lg text-sm font-outfit font-bold shadow-sm">
                                            {dosen.nip}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${dosen.prodi === 'Pendidikan Informatika' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                                                dosen.prodi === 'Pendidikan Ipa' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                    dosen.prodi === 'Pendidikan Guru Sekolah Dasar' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                                        dosen.prodi === 'Pendidikan Bahasa dan Sastra Indonesia' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                                            dosen.prodi === 'Pendidikan Guru Anak Usia Dini' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                                                'bg-gray-50 text-gray-600 border-gray-100'
                                            }`}>
                                            {dosen.prodi || 'Unassigned'}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className="px-3 py-1 bg-green-50 text-green-700 rounded-lg text-sm font-bold border border-green-100">
                                            {dosen.jumlah_kelas || 0} Kelas
                                        </span>
                                    </td>
                                    <td className="p-4 pr-6 text-right" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex items-center justify-end space-x-2">
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleOpenModal(dosen)}
                                                className="p-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-all border border-gray-200 shadow-sm"
                                            >
                                                <Edit size={16} />
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleDelete(dosen.id_dosen)}
                                                className="p-2 bg-white text-red-600 rounded-lg hover:bg-red-50 transition-all border border-gray-200 shadow-sm"
                                            >
                                                <Trash2 size={16} />
                                            </motion.button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                            {filteredDosen.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-400 italic bg-gray-50/50 rounded-b-3xl">No lecturers found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <GlassModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEdit ? "Edit Dosen Information" : "Add New Dosen"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Full Name</label>
                            <input required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 transition-all text-gray-900 placeholder-gray-400"
                                value={formData.nama} onChange={e => setFormData({ ...formData, nama: e.target.value })} placeholder="e.g. Dr. Budi Santoso" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">NIP</label>
                            <input required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 transition-all text-gray-900 placeholder-gray-400"
                                value={formData.nip} onChange={e => setFormData({ ...formData, nip: e.target.value })} placeholder="123456789" />
                        </div>
                    </div>
                    {/* Matkul input removed */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Program Studi (Prodi)</label>
                        <select required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 transition-all text-gray-900"
                            value={formData.prodi} onChange={e => setFormData({ ...formData, prodi: e.target.value })}>
                            <option value="">Select Prodi</option>
                            {uniqueProdi.filter(p => p !== 'All').map(p => <option key={p} value={p}>{p}</option>)}
                            <option value="Pendidikan Informatika">Pendidikan Informatika</option>
                            <option value="Pendidikan Ipa">Pendidikan Ipa</option>
                            <option value="Pendidikan Guru Sekolah Dasar">Pendidikan Guru Sekolah Dasar</option>
                            <option value="Pendidikan Bahasa dan Sastra Indonesia">Pendidikan Bahasa dan Sastra Indonesia</option>
                            <option value="Pendidikan Guru Anak Usia Dini">Pendidikan Guru Anak Usia Dini</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Password</label>
                        <input type="password" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 transition-all text-gray-900 placeholder-gray-400"
                            placeholder={isEdit ? "Leave blank to keep current" : "Set password"}
                            required={!isEdit}
                            value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all transform mt-4">
                        {isEdit ? 'Save Changes' : 'Create Account'}
                    </button>
                </form>
            </GlassModal>
        </div>
    );
};

export default Dosen;
