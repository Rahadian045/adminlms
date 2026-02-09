import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    BookOpen,
    Clock,
    Award,
    GraduationCap,
    TrendingUp,
    Calendar,
    Users
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Line, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const MahasiswaDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // Mock Data - In real app, fetch by ID
    const mahasiswa = {
        id: id,
        name: "Ahmad Rizky",
        nim: "20230801234",
        prodi: "Pendidikan Informatika",
        kelas: "IF-3A",
        email: "ahmad.rizky@student.univ.ac.id",
        angkatan: "2023",
        status: "Aktif",
        stats: {
            ipk: 3.85,
            sksTaken: 84,
            sksTotal: 144,
            attendance: 95
        }
    };

    // IPK Progression Chart
    const performanceData = {
        labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
        datasets: [{
            label: 'IPK per Semester',
            data: [3.75, 3.80, 3.82, 3.85],
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            fill: true,
            tension: 0.4
        }]
    };

    // Attendance/Activity Chart
    const attendanceData = {
        labels: ['Algoritma', 'Basis Data', 'Web Dev', 'Jarkom', 'Pancasila'],
        datasets: [{
            label: 'Kehadiran (%)',
            data: [100, 95, 100, 90, 85],
            backgroundColor: '#4f46e5',
            borderRadius: 6
        }]
    };

    return (
        <div className="p-8 space-y-8">
            {/* Header / Nav */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-4"
            >
                <button
                    onClick={() => navigate(-1)}
                    className="p-3 bg-white rounded-xl shadow-lg shadow-purple-900/5 border border-gray-100 hover:bg-gray-50 transition-colors text-gray-600"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Student Profile</h1>
                    <p className="text-purple-200">Academic performance and records</p>
                </div>
            </motion.div>

            {/* Profile Card */}
            <div className="bg-white rounded-3xl shadow-xl shadow-purple-900/10 overflow-hidden relative">
                <div className="h-32 bg-gradient-to-r from-blue-600 to-purple-600"></div>
                <div className="px-8 pb-8 flex flex-col md:flex-row gap-6 relative">
                    {/* Avatar */}
                    <div className="w-32 h-32 bg-white p-1.5 rounded-full absolute -top-16 shadow-2xl">
                        <div className="w-full h-full rounded-full bg-gradient-to-tr from-blue-100 to-purple-100 flex items-center justify-center text-4xl font-bold text-blue-600">
                            {mahasiswa.name.charAt(0)}
                        </div>
                    </div>

                    <div className="mt-20 md:ml-36 md:mt-4 flex-1">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{mahasiswa.name}</h2>
                                <div className="flex items-center gap-3 mt-1 text-gray-500 font-medium">
                                    <span className="flex items-center gap-1"><GraduationCap size={16} /> {mahasiswa.prodi}</span>
                                    <span>•</span>
                                    <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-xs">NIM: {mahasiswa.nim}</span>
                                    <span>•</span>
                                    <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-xs font-bold">{mahasiswa.kelas}</span>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-all">
                                    View Digital KTM
                                </button>
                                <button className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all">
                                    Edit Data
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg shadow-purple-900/5">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                            <Award size={24} />
                        </div>
                        <span className="text-gray-400 font-bold text-sm uppercase tracking-wider">IPK (GPA)</span>
                    </div>
                    <div className="text-3xl font-black text-gray-800">{mahasiswa.stats.ipk} <span className="text-lg text-gray-400 font-medium">/ 4.0</span></div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg shadow-purple-900/5">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                            <BookOpen size={24} />
                        </div>
                        <span className="text-gray-400 font-bold text-sm uppercase tracking-wider">Jumlah Mata Kuliah</span>
                    </div>
                    <div className="text-3xl font-black text-gray-800">{mahasiswa.stats.sksTaken} <span className="text-lg text-gray-400 font-medium">SKS</span></div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg shadow-purple-900/5">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
                            <Clock size={24} />
                        </div>
                        <span className="text-gray-400 font-bold text-sm uppercase tracking-wider">Attendance</span>
                    </div>
                    <div className="text-3xl font-black text-gray-800">{mahasiswa.stats.attendance}%</div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg shadow-purple-900/5">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">
                            <TrendingUp size={24} />
                        </div>
                        <span className="text-gray-400 font-bold text-sm uppercase tracking-wider">Status</span>
                    </div>
                    <div className="text-3xl font-black text-emerald-600">{mahasiswa.status}</div>
                </div>
            </div>

            {/* Performance & Activity Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white p-8 rounded-3xl shadow-xl shadow-purple-900/5 border border-gray-100"
                >
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <TrendingUp className="text-purple-500" size={20} /> Academic Progression
                    </h3>
                    <div className="h-72">
                        <Line data={performanceData} options={{ responsive: true, maintainAspectRatio: false }} />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white p-8 rounded-3xl shadow-xl shadow-purple-900/5 border border-gray-100"
                >
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <Calendar className="text-blue-500" size={20} /> Subject Attendance
                    </h3>
                    <div className="h-72">
                        <Bar data={attendanceData} options={{ responsive: true, maintainAspectRatio: false }} />
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default MahasiswaDetail;
