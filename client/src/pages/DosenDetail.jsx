import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import {
    ArrowLeft, Monitor, Calendar, FileText, List, Share2, Edit3, Shield, Briefcase, User
} from 'lucide-react';
import GlassModal from '../components/GlassModal';
import { motion, AnimatePresence } from 'framer-motion';

const DosenDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [dosen, setDosen] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Feature Management State
    const [activeTab, setActiveTab] = useState(null);
    const [tabData, setTabData] = useState([]);
    const [tabLoading, setTabLoading] = useState(false);

    // Form Data for Edit
    const [formData, setFormData] = useState({
        nama: '',
        nip: '',
        prodi: '',
        password: ''
    });

    const uniqueProdi = [
        "Pendidikan Informatika",
        "Pendidikan Ipa",
        "Pendidikan Guru Sekolah Dasar",
        "Pendidikan Bahasa dan Sastra Indonesia",
        "Pendidikan Guru Anak Usia Dini"
    ];

    useEffect(() => {
        fetchDosenDetail();
    }, [id]);

    useEffect(() => {
        if (activeTab) {
            fetchTabData(activeTab);
        }
    }, [activeTab, id]);

    const fetchDosenDetail = async () => {
        try {
            const response = await api.get(`/admin/dosen/${id}`);
            if (response.data.success) {
                setDosen(response.data.data);
                setFormData({
                    nama: response.data.data.name,
                    nip: response.data.data.nip,
                    prodi: response.data.data.prodi,
                    password: ''
                });
            }
        } catch (error) {
            console.error("Failed to fetch dosen details", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTabData = async (tab) => {
        setTabLoading(true);
        try {
            let endpoint = '';
            if (tab === 'classes') endpoint = `/admin/classes?dosen_id=${id}`;
            if (tab === 'presensi') endpoint = `/admin/presensi?dosen_id=${id}`;
            if (tab === 'materi') endpoint = `/admin/materi?dosen_id=${id}`;
            if (tab === 'tugas') endpoint = `/admin/tugas?dosen_id=${id}`;

            const response = await api.get(endpoint);
            if (response.data.success) {
                setTabData(response.data.data);
            }
        } catch (error) {
            console.error(`Failed to fetch ${tab}`, error);
        } finally {
            setTabLoading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...formData };
            if (!payload.password) delete payload.password;

            await api.put(`/admin/dosen/${id}`, payload);
            setIsModalOpen(false);
            fetchDosenDetail();
            alert("Lecturer profile updated successfully!");
        } catch (error) {
            alert('Update failed: ' + (error.response?.data?.message || error.message));
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!dosen) return <div className="p-8 text-center">Lecturer not found</div>;

    const StatsCard = ({ title, count, subtitle, icon: Icon, iconBgClass, type }) => (
        <div className={`bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between h-full relative overflow-hidden transition-all ${activeTab === type ? 'ring-2 ring-blue-500 shadow-md' : ''}`}>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-gray-600 font-medium">{title}</h3>
                        <span className="bg-cyan-100 text-cyan-600 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">Total</span>
                    </div>
                    <div className="text-4xl font-bold text-gray-800">{count}</div>
                </div>
                <div className={`p-3 rounded-full ${iconBgClass} text-white`}>
                    <Icon size={24} />
                </div>
            </div>

            <p className="text-gray-400 text-sm mb-6">{subtitle}</p>

            <button
                onClick={() => setActiveTab(activeTab === type ? null : type)}
                className={`w-full py-2.5 border rounded-lg transition-colors text-sm font-medium flex justify-center items-center gap-2 ${activeTab === type ? 'bg-blue-500 text-white border-blue-500' : 'border-blue-400 text-blue-500 hover:bg-blue-50'}`}
            >
                <span>{activeTab === type ? 'Hide Details' : '→ Kelola'}</span>
            </button>
        </div>
    );

    return (
        <div className="p-8 space-y-6 bg-gray-50 min-h-screen">
            {/* Header Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="mb-4 flex items-center text-gray-500 hover:text-gray-800 transition ca"
            >
                <ArrowLeft size={20} className="mr-2" /> Back to List
            </button>

            {/* Top Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Kelas Diampu"
                    count={dosen.stats.totalClasses}
                    subtitle="Semua kelas yang bisa Anda akses"
                    icon={Monitor}
                    iconBgClass="bg-cyan-400"
                    type="classes"
                />
                <StatsCard
                    title="Total Presensi"
                    count={dosen.stats.totalPresensi}
                    subtitle="Data presensi"
                    icon={Calendar}
                    iconBgClass="bg-green-600"
                    type="presensi"
                />
                <StatsCard
                    title="Materi"
                    count={dosen.stats.uploadCount}
                    subtitle="materi diupload"
                    icon={FileText}
                    iconBgClass="bg-cyan-400"
                    type="materi"
                />
                <StatsCard
                    title="Tugas"
                    count={dosen.stats.totalTugas}
                    subtitle="tugas belum dinilai"
                    icon={List}
                    iconBgClass="bg-amber-400"
                    type="tugas"
                />
            </div>

            {/* Dynamic Content Section */}
            <AnimatePresence>
                {activeTab && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                    >
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-bold text-gray-800 capitalize">
                                {activeTab === 'classes' && 'Daftar Kelas'}
                                {activeTab === 'presensi' && 'Riwayat Presensi'}
                                {activeTab === 'materi' && 'Daftar Materi Uploaded'}
                                {activeTab === 'tugas' && 'Daftar Tugas'}
                            </h3>
                            <button onClick={() => setActiveTab(null)} className="text-gray-400 hover:text-red-500">Close</button>
                        </div>

                        <div className="p-6 overflow-x-auto">
                            {tabLoading ? (
                                <div className="text-center py-8 text-gray-500">Loading data...</div>
                            ) : tabData.length === 0 ? (
                                <div className="text-center py-8 text-gray-400 italic">No data available.</div>
                            ) : (
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-600 font-bold uppercase tracking-wider">
                                        <tr>
                                            {activeTab === 'classes' && (
                                                <>
                                                    <th className="p-3">Nama Kelas</th>
                                                    <th className="p-3">Kode Matkul</th>
                                                    <th className="p-3">Mata Kuliah</th>
                                                    <th className="p-3">Created At</th>
                                                </>
                                            )}
                                            {activeTab === 'presensi' && (
                                                <>
                                                    <th className="p-3">Mahasiswa</th>
                                                    <th className="p-3">Status</th>
                                                    <th className="p-3">Kelas</th>
                                                    <th className="p-3">Tanggal</th>
                                                </>
                                            )}
                                            {activeTab === 'materi' && (
                                                <>
                                                    <th className="p-3">Judul Materi</th>
                                                    <th className="p-3">Pertemuan</th>
                                                    <th className="p-3">Kelas</th>
                                                    <th className="p-3">Date</th>
                                                </>
                                            )}
                                            {activeTab === 'tugas' && (
                                                <>
                                                    <th className="p-3">Nama Tugas</th>
                                                    <th className="p-3">Tipe</th>
                                                    <th className="p-3">Kelas</th>
                                                    <th className="p-3">Deadline</th>
                                                    <th className="p-3">Status</th>
                                                </>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {tabData.map((item, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50">
                                                {activeTab === 'classes' && (
                                                    <>
                                                        <td className="p-3 font-semibold text-gray-800">{item.nama_kelas}</td>
                                                        <td className="p-3 text-gray-600 font-mono">{item.kode_mata_kuliah}</td>
                                                        <td className="p-3">{item.nama_mata_kuliah}</td>
                                                        <td className="p-3 text-gray-500">{new Date(item.created_at).toLocaleDateString()}</td>
                                                    </>
                                                )}
                                                {activeTab === 'presensi' && (
                                                    <>
                                                        <td className="p-3 font-semibold">{item.mahasiswa_name}</td>
                                                        <td className="p-3">
                                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${item.status === 'hadir' ? 'bg-green-100 text-green-700' :
                                                                item.status === 'izin' ? 'bg-blue-100 text-blue-700' :
                                                                    item.status === 'sakit' ? 'bg-yellow-100 text-yellow-700' :
                                                                        'bg-red-100 text-red-700'
                                                                }`}>{item.status}</span>
                                                        </td>
                                                        <td className="p-3">{item.nama_kelas}</td>
                                                        <td className="p-3 text-gray-500">{new Date(item.tanggal).toLocaleDateString()}</td>
                                                    </>
                                                )}
                                                {activeTab === 'materi' && (
                                                    <>
                                                        <td className="p-3 font-semibold">{item.judul_materi}</td>
                                                        <td className="p-3">Pertemuan {item.pertemuan}</td>
                                                        <td className="p-3">{item.nama_kelas}</td>
                                                        <td className="p-3 text-gray-500">{new Date(item.uploaded_at).toLocaleDateString()}</td>
                                                    </>
                                                )}
                                                {activeTab === 'tugas' && (
                                                    <>
                                                        <td className="p-3 font-semibold">{item.nama_soal}</td>
                                                        <td className="p-3 capitalize">{item.tipe_soal === 'pilihan_ganda' ? 'PG' : 'Essay'}</td>
                                                        <td className="p-3">{item.nama_kelas}</td>
                                                        <td className="p-3 text-red-500 font-medium">{item.deadline}</td>
                                                        <td className="p-3">
                                                            <span className={`px-2 py-1 rounded text-xs font-bold ${item.status === 'aktif' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                                {item.status}
                                                            </span>
                                                        </td>
                                                    </>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content Split - Only show if no tab is active or just push down */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Statistics Activity */}
                <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-800">Statistik Aktivitas</h3>
                        <span className="bg-cyan-100 text-cyan-600 text-xs px-2 py-1 rounded font-bold">Mode: Semua Akses</span>
                    </div>

                    <div className="mb-8">
                        <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
                            <span>Progress Keseluruhan</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5">
                            <div className="bg-cyan-400 h-2.5 rounded-full" style={{ width: '10%' }}></div>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">10% aktivitas tercapai</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h4 className="text-sm font-medium text-gray-500 mb-4">Detail Aktivitas:</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Kelas</span>
                                    <span className="font-bold text-gray-800">{dosen.stats.totalClasses} kelas</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Materi</span>
                                    <span className="font-bold text-gray-800">{dosen.stats.uploadCount} materi</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Tugas</span>
                                    <span className="font-bold text-gray-800">{dosen.stats.totalTugas} tugas</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Presensi</span>
                                    <span className="font-bold text-gray-800">{dosen.stats.totalPresensi} data</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center text-center p-4">
                            <Share2 size={32} className="text-gray-400 mb-2" />
                            <h4 className="text-sm font-medium text-gray-500">Distribusi Akses</h4>
                            <p className="text-xs text-gray-400 mt-1 max-w-[200px]">Belum ada kelas berbagi akses. Dosen lain dapat membagikan kelas mereka kepada Anda.</p>
                        </div>
                    </div>
                </div>

                {/* Right Column: Profile Card */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center relative">
                    <div className="w-24 h-24 bg-black rounded-full mx-auto mb-4 flex items-center justify-center border-4 border-blue-500">
                        <User size={40} className="text-white" />
                    </div>

                    <h2 className="text-xl font-bold text-gray-800 mb-1">{dosen.name}</h2>
                    <div className="flex items-center justify-center gap-2 text-gray-500 mb-6">
                        <Briefcase size={14} />
                        <span className="text-sm">{dosen.prodi}</span>
                    </div>
                    <div className="inline-flex items-center gap-2 text-gray-500 text-sm bg-gray-50 px-3 py-1 rounded mb-8">
                        <span className="font-mono">{dosen.nip}</span>
                    </div>

                    <div className="space-y-3">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="w-full py-2.5 border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium flex justify-center items-center gap-2"
                        >
                            <Edit3 size={16} /> Edit Profil
                        </button>
                        <button className="w-full py-2.5 border border-green-500 text-green-600 rounded-lg hover:bg-green-50 transition-colors text-sm font-medium flex justify-center items-center gap-2">
                            <Shield size={16} /> Kelola Hak Akses
                        </button>
                    </div>
                </div>
            </div>

            {/* Edit Modal (GlassModal) */}
            <GlassModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Edit Lecturer Profile"
            >
                <form onSubmit={handleUpdate} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Full Name</label>
                            <input
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
                                value={formData.nama}
                                onChange={e => setFormData({ ...formData, nama: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">NIP</label>
                            <input
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
                                value={formData.nip}
                                onChange={e => setFormData({ ...formData, nip: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Program Studi (Prodi)</label>
                        <select
                            required
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
                            value={formData.prodi}
                            onChange={e => setFormData({ ...formData, prodi: e.target.value })}
                        >
                            <option value="">Select Prodi</option>
                            {uniqueProdi.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">New Password (Optional)</label>
                        <input
                            type="password"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
                            placeholder="Leave blank to keep current"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all transform mt-4">
                        Save Changes
                    </button>
                </form>
            </GlassModal>
        </div>
    );
};

export default DosenDetail;
