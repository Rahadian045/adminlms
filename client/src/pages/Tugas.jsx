import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Plus, Search, Edit, Trash2, Eye, EyeOff,
    ListChecks, AlertTriangle, CheckCircle, Info, Star,
    FileText
} from 'lucide-react';
import api from '../api';
import Swal from 'sweetalert2';

export default function Tugas() {
    const navigate = useNavigate();
    const [tugas, setTugas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterKelas, setFilterKelas] = useState(''); // Stores id_kelas
    const [search, setSearch] = useState('');
    const [openSoal, setOpenSoal] = useState(null);
    const [kelasList, setKelasList] = useState([]);
    const [statistics, setStatistics] = useState({
        total: 0,
        aktif: 0,
        tidak_aktif: 0,
        rata_skor: 0,
        tugas_100: 0
    });

    // Fetch data
    const fetchTugas = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/tugas');

            // Process data similar to Dosen logic
            const processedData = response.data.data.map(t => {
                const soalArray = Array.isArray(t.soal) ? t.soal : [];
                // Calculate total score if 0
                let totalSkor = parseFloat(t.total_skor) || 0;
                if (totalSkor <= 0) {
                    totalSkor = soalArray.reduce((sum, s) => sum + (Number(s.skor) || 0), 0);
                }

                return {
                    ...t,
                    soal: soalArray,
                    total_skor: totalSkor,
                    original_total_skor: t.total_skor || 0
                };
            });

            setTugas(processedData);

            // Calculate stats manually to match Dosen logic perfectly
            const total = processedData.length;
            const aktif = processedData.filter(t => t.status === 'aktif').length;
            const tidak_aktif = processedData.filter(t => t.status === 'tidak_aktif').length;
            const totalSkorAll = processedData.reduce((sum, t) => sum + (parseFloat(t.total_skor) || 0), 0);
            const rata_skor = total > 0 ? (totalSkorAll / total) : 0;
            const tugas_100 = processedData.filter(t => parseFloat(t.total_skor) === 100).length;

            setStatistics({
                total, aktif, tidak_aktif, rata_skor, tugas_100
            });

        } catch (error) {
            console.error('Error fetching tugas:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchKelas = async () => {
        try {
            const response = await api.get('/admin/classes');
            if (response.data.success) {
                setKelasList(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching kelas:', error);
        }
    };

    useEffect(() => {
        fetchKelas();
        fetchTugas();
    }, []);

    const handleDelete = async (id) => {
        Swal.fire({
            title: "Yakin?",
            text: "Tugas akan dihapus permanen",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: "Ya, hapus",
            cancelButtonText: "Batal"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await api.delete(`/admin/tugas/${id}`);
                    fetchTugas(); // Refresh data
                    Swal.fire("Terhapus!", "Tugas berhasil dihapus.", "success");
                } catch (error) {
                    Swal.fire("Error!", "Gagal menghapus tugas.", "error");
                }
            }
        });
    };

    const filteredTugas = tugas.filter(t => {
        if (filterKelas && t.id_kelas != filterKelas) return false;
        if (!search) return true;
        const term = search.toLowerCase();
        return (
            t.nama_soal.toLowerCase().includes(term) ||
            (t.dosen_name && t.dosen_name.toLowerCase().includes(term))
        );
    });

    const formatDeadline = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const toggleSoal = (id) => {
        setOpenSoal(openSoal === id ? null : id);
        if (openSoal !== id) {
            setTimeout(() => {
                const element = document.getElementById(`detail-soal-${id}`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 100);
        }
    };

    const getStatusBadge = (status) => {
        return status === 'aktif'
            ? <span className="px-2 py-1 rounded bg-green-100 text-green-700 text-xs font-bold">Aktif</span>
            : <span className="px-2 py-1 rounded bg-gray-100 text-gray-600 text-xs font-bold">Tidak Aktif</span>;
    };

    const renderTotalSkor = (t) => {
        const total = parseFloat(t.total_skor);
        let badgeColor = "bg-blue-100 text-blue-700";
        if (total === 100) badgeColor = "bg-green-100 text-green-700";
        else if (total === 0) badgeColor = "bg-gray-100 text-gray-600";

        return (
            <div>
                <span className={`px-2 py-1 rounded text-xs font-bold ${badgeColor}`}>
                    {total.toFixed(2)} poin
                </span>
                {t.soal.length > 0 && total > 0 && (
                    <small className="block text-gray-500 text-xs mt-1">
                        Rata: {(total / t.soal.length).toFixed(2)}/soal
                    </small>
                )}
            </div>
        );
    };

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
                        <ListChecks size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Data Tugas</h1>
                        <p className="text-gray-500 text-sm">Kelola tugas dan latihan mahasiswa</p>
                    </div>
                </div>
                <button
                    onClick={() => navigate('/assignments/create')}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors font-medium shadow-sm shadow-purple-200"
                >
                    <Plus size={18} /> Tambah Tugas
                </button>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                    <h3 className="text-2xl font-bold text-blue-600">{statistics.total}</h3>
                    <p className="text-gray-500 text-sm">Total Tugas</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                    <h3 className="text-2xl font-bold text-green-600">{statistics.aktif}</h3>
                    <p className="text-gray-500 text-sm">Tugas Aktif</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                    <h3 className="text-2xl font-bold text-yellow-500">{statistics.tidak_aktif}</h3>
                    <p className="text-gray-500 text-sm">Tidak Aktif</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                    <div className="flex flex-col items-center justify-center h-full">
                        <div className="flex items-center gap-2">
                            <h3 className="text-2xl font-bold text-cyan-500">{statistics.rata_skor.toFixed(2)}</h3>
                        </div>
                        <div>
                            <p className="text-gray-500 text-sm">Skor/Tugas</p>
                            <p className="text-green-600 text-xs">({statistics.tugas_100} tugas @100 poin)</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4">
                        <select
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                            value={filterKelas}
                            onChange={(e) => setFilterKelas(e.target.value)}
                        >
                            <option value="">Semua Kelas</option>
                            {kelasList.map(k => (
                                <option key={k.id_kelas} value={k.id_kelas}>
                                    {k.nama_kelas} - {k.nama_mata_kuliah} - {k.kode_mata_kuliah}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-5">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                            <input
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                                placeholder="Cari nama soal atau dosen..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="md:col-span-3">
                        <button
                            onClick={() => { setFilterKelas(''); setSearch(''); }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 font-medium transition-colors"
                        >
                            Reset Filter
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">No</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Nama Soal</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Kelas & Dosen</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Mata Kuliah</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Deadline</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Jml Soal</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Total Skor</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="9" className="text-center py-8 text-gray-500">Loading data...</td>
                                </tr>
                            ) : filteredTugas.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="text-center py-12 text-gray-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="bg-gray-100 p-4 rounded-full mb-3">
                                                <FileText size={32} className="text-gray-400" />
                                            </div>
                                            <h5 className="text-lg font-medium text-gray-700">Tidak ada data tugas</h5>
                                            <p className="text-sm">Coba ubah filter atau buat tugas baru</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredTugas.map((t, i) => (
                                    <React.Fragment key={t.id_tugas}>
                                        <tr className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{i + 1}</td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-bold text-gray-900">{t.nama_soal}</div>
                                                <div className="text-xs text-gray-500">Tipe: {t.tipe_soal || 'Campuran'}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-bold mr-2">
                                                    {t.nama_kelas}
                                                </span>
                                                <div className="text-xs text-gray-500 mt-1">Dsn: {t.dosen_name || '-'}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs font-bold">
                                                    {t.kode_mata_kuliah} - {t.nama_mata_kuliah}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">{formatDeadline(t.deadline)}</div>
                                                {new Date(t.deadline) < new Date() && (
                                                    <span className="text-xs text-red-500 font-medium flex items-center gap-1 mt-1">
                                                        <AlertTriangle size={12} /> Lewat Deadline
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 rounded bg-purple-100 text-purple-700 text-xs font-bold">
                                                    {t.soal.length} soal
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {renderTotalSkor(t)}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(t.status)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <div className="flex justify-center gap-2">
                                                    <button
                                                        onClick={() => toggleSoal(t.id_tugas)}
                                                        className={`p-1.5 rounded-lg transition-colors ${openSoal === t.id_tugas ? 'bg-blue-100 text-blue-600' : 'hover:bg-blue-50 text-blue-500'}`}
                                                        title="Lihat Soal"
                                                    >
                                                        {openSoal === t.id_tugas ? <EyeOff size={18} /> : <Eye size={18} />}
                                                    </button>
                                                    <button
                                                        onClick={() => navigate(`/assignments/edit/${t.id_tugas}`)}
                                                        className="p-1.5 rounded-lg hover:bg-yellow-50 text-yellow-500 transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(t.id_tugas)}
                                                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                                                        title="Hapus"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                        {openSoal === t.id_tugas && (
                                            <tr id={`detail-soal-${t.id_tugas}`}>
                                                <td colSpan="9" className="bg-gray-50 px-6 py-4">
                                                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                                                        <div className="flex justify-between items-center mb-4">
                                                            <div className="flex items-center gap-2">
                                                                <ListChecks size={20} className="text-purple-600" />
                                                                <h4 className="font-bold text-gray-800">Detail Soal ({t.soal.length} soal)</h4>
                                                            </div>
                                                            <button
                                                                onClick={() => setOpenSoal(null)}
                                                                className="text-sm text-gray-500 hover:text-gray-700"
                                                            >
                                                                Tutup Detail
                                                            </button>
                                                        </div>

                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            {t.soal.length === 0 ? (
                                                                <div className="col-span-2 text-center py-8 text-gray-500">Tidak ada soal</div>
                                                            ) : (
                                                                t.soal.map((s, idx) => (
                                                                    <div key={idx} className={`border rounded-lg p-3 ${s.tipe_soal === 'essay' ? 'border-l-4 border-l-yellow-400' : 'border-l-4 border-l-green-400'}`}>
                                                                        <div className="flex justify-between items-start mb-2">
                                                                            <span className="font-bold text-sm text-gray-700">Soal #{idx + 1} <span className="text-xs font-normal text-gray-500 ml-1">({s.tipe_soal})</span></span>
                                                                            <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-xs font-bold flex items-center gap-1">
                                                                                <Star size={10} className="text-yellow-500" fill="currentColor" /> {s.skor} poin
                                                                            </span>
                                                                        </div>
                                                                        <p className="text-sm text-gray-700 mb-3">{s.soal}</p>

                                                                        {s.tipe_soal === 'pilihan_ganda' && s.opsi_jawaban && (
                                                                            <div className="space-y-1">
                                                                                {Object.entries(Array.isArray(s.opsi_jawaban) ? {} : s.opsi_jawaban).map(([key, val]) => (
                                                                                    <div key={key} className={`text-xs px-2 py-1 rounded flex items-center gap-2 ${key === s.jawaban_benar ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-50 text-gray-600'}`}>
                                                                                        <span className={`w-5 h-5 flex items-center justify-center rounded text-[10px] font-bold ${key === s.jawaban_benar ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                                                                            {key}
                                                                                        </span>
                                                                                        <span>{val}</span>
                                                                                        {key === s.jawaban_benar && <CheckCircle size={12} />}
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ))
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Info Box */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                    <Info className="text-blue-600 mt-0.5" size={24} />
                    <div>
                        <h4 className="font-bold text-blue-800 text-sm mb-2">Informasi Skor Tugas</h4>
                        <ul className="space-y-1 text-sm text-blue-700">
                            <li className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded flex items-center justify-center bg-green-100 text-green-700 text-xs font-bold">✓</span>
                                Skor total ideal adalah 100 poin per tugas
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded flex items-center justify-center bg-green-100 text-green-700 text-xs font-bold">HIJAU</span>
                                Tugas dengan badge hijau memiliki skor total 100 poin
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded flex items-center justify-center bg-blue-100 text-blue-700 text-xs font-bold">INFO</span>
                                Tugas dengan badge biru memiliki skor total bukan 100 poin
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
