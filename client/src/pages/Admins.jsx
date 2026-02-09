import React, { useEffect, useState } from 'react';
import api from '../api';
import { Plus, Edit, Trash2, Search, User, Shield, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassModal from '../components/GlassModal';

const Admins = () => {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        id: '',
        name: '',
        email: '',
        password: '',
        photo: ''
    });
    const [isEdit, setIsEdit] = useState(false);

    useEffect(() => {
        fetchAdmins();
    }, []);

    const fetchAdmins = async () => {
        try {
            const response = await api.get('/admin/admins');
            if (response.data.success) {
                setAdmins(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching admins:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (admin = null) => {
        if (admin) {
            setIsEdit(true);
            setFormData({
                id: admin.id_admin,
                name: admin.name,
                email: admin.email,
                password: '',
                photo: admin.photo || ''
            });
        } else {
            setIsEdit(false);
            setFormData({
                id: '',
                name: '',
                email: '',
                password: '',
                photo: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Basic validation
        if (!formData.name || !formData.email) return alert('Name and Email required');

        try {
            if (isEdit) {
                await api.put('/admin/admins/' + formData.id, formData);
            } else {
                await api.post('/admin/admins', formData);
            }
            fetchAdmins();
            setIsModalOpen(false);
        } catch (error) {
            alert('Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Delete this admin?')) {
            try {
                await api.delete(`/admin/admins/${id}`);
                fetchAdmins();
            } catch (error) {
                alert('Failed to delete');
            }
        }
    };

    const filteredAdmins = admins.filter(a =>
        (a.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (a.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="p-2 bg-purple-500/20 rounded-lg text-purple-300">
                            <Shield size={24} />
                        </div>
                        <h2 className="text-3xl font-black text-white tracking-tight">Admin Profile Management</h2>
                    </div>
                    <p className="text-purple-200/70 ml-12">Manage system administrators and their access.</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleOpenModal()}
                    className="bg-gradient-to-r from-purple-500 to-fuchsia-600 text-white px-8 py-3.5 rounded-2xl shadow-lg shadow-purple-900/40 font-bold flex items-center space-x-2 w-fit transition-all hover:shadow-purple-500/40 border border-white/10"
                >
                    <Plus size={20} />
                    <span>Add New Admin</span>
                </motion.button>
            </motion.div>

            {/* Content Card - Pure White */}
            <div className="bg-white rounded-3xl shadow-xl shadow-purple-900/5 border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search admins by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all text-gray-700 placeholder-gray-400"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left bg-transparent">
                        <thead className="bg-gray-50 text-gray-600 font-bold uppercase text-xs tracking-wider">
                            <tr>
                                <th className="p-6">Profile</th>
                                <th className="p-6">Name</th>
                                <th className="p-6">Email</th>
                                <th className="p-6">Role</th>
                                <th className="p-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredAdmins.map((admin, index) => (
                                <motion.tr
                                    key={admin.id_admin}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="hover:bg-white/5 transition-colors group"
                                >
                                    <td className="p-6">
                                        <div className="h-12 w-12 rounded-full p-0.5 bg-gradient-to-br from-purple-500 to-fuchsia-500 shadow-lg shadow-purple-900/20">
                                            {admin.photo ? (
                                                <img src={admin.photo} alt={admin.name} className="h-full w-full rounded-full object-cover border-2 border-transparent bg-gray-800" />
                                            ) : (
                                                <div className="h-full w-full rounded-full bg-[#2e0249] flex items-center justify-center text-white border-2 border-transparent">
                                                    <User size={20} />
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-6 font-bold text-gray-800 text-lg">{admin.name || admin.email || 'No Name'}</td>
                                    <td className="p-6 text-gray-600">{admin.email}</td>
                                    <td className="p-6">
                                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-bold border border-purple-200">
                                            Administrator
                                        </span>
                                    </td>
                                    <td className="p-6 text-right">
                                        <div className="flex items-center justify-end space-x-3 opacity-80 group-hover:opacity-100 transition-all">
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleOpenModal(admin)}
                                                className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl hover:bg-blue-500/20 hover:text-blue-300 hover:shadow-lg hover:shadow-blue-900/20 transition-all border border-blue-500/10"
                                            >
                                                <Edit size={18} />
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleDelete(admin.id_admin)}
                                                className="p-2.5 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 hover:text-red-300 hover:shadow-lg hover:shadow-red-900/20 transition-all border border-red-500/10"
                                            >
                                                <Trash2 size={18} />
                                            </motion.button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                            {filteredAdmins.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-10 text-center text-gray-500 italic">No admins found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <GlassModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEdit ? "Edit Admin" : "New Admin"}
            >
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="flex justify-center mb-6">
                        <div className="h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 relative cursor-pointer hover:bg-gray-200 transition-colors border-2 border-dashed border-gray-300">
                            <Camera size={24} />
                            {/* In a real app, File Input here */}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Full Name</label>
                        <input required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Admin Name" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Email Address</label>
                        <input required type="email" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                            value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="admin@lms.com" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Password</label>
                        <input type="password" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                            placeholder={isEdit ? "Leave empty to keep" : "Secure Password"}
                            required={!isEdit}
                            value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all transform mt-2">
                        {isEdit ? 'Update Profile' : 'Create Admin'}
                    </button>
                </form>
            </GlassModal>
        </div>
    );
};

export default Admins;
