import React, { useEffect, useState } from 'react';
import api from '../api';
import {
    Users,
    UserCheck,
    BookOpen,
    FileText,
    Activity,
    Briefcase
} from 'lucide-react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
} from 'chart.js';
import { motion } from 'framer-motion';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
);

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.5 }}
        className="bg-white p-6 rounded-3xl border border-gray-100 hover:scale-[1.02] transition-transform duration-300 shadow-xl shadow-purple-900/10 group"
    >
        <div className="flex items-center space-x-5">
            <div className={`p-4 rounded-2xl bg-gradient-to-br ${color} text-white shadow-md group-hover:shadow-lg transition-shadow`}>
                <Icon size={28} />
            </div>
            <div className="flex-1">
                <p className="text-gray-400 text-xs font-bold tracking-wider uppercase mb-1">{title}</p>
                <h3 className="text-3xl font-extrabold text-gray-800">{value}</h3>
            </div>
        </div>
    </motion.div>
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorObj, setErrorObj] = useState(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/admin/dashboard');
                if (response.data.success) {
                    setStats(response.data.data);
                }
            } catch (error) {
                console.error('Failed to fetch stats', error);
                setErrorObj(error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600"></div>
        </div>
    );

    if (!stats) return (
        <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="p-4 bg-red-50 rounded-full">
                <Activity size={48} className="text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Failed to load dashboard data</h3>
            <div className="max-w-md bg-gray-100 p-4 rounded-lg overflow-auto max-h-40">
                <code className="text-xs text-red-600 break-all">
                    {JSON.stringify(errorObj?.response?.data || errorObj?.message || "Unknown Error", null, 2)}
                </code>
            </div>
            <p className="text-gray-500 text-center max-w-md text-sm">
                Check console for more details. ensure valid session.
            </p>
            <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors shadow-lg"
            >
                Try Again
            </button>
        </div>
    );

    // Chart Data
    const userChartData = {
        labels: ['Mahasiswa', 'Dosen', 'Admins'],
        datasets: [
            {
                label: 'Users',
                data: [stats.total_mahasiswa, stats.total_dosen, stats.total_admins],
                backgroundColor: ['#9333ea', '#ec4899', '#3b82f6'],
                borderWidth: 0,
                hoverOffset: 15
            },
        ],
    };

    const academicChartData = {
        labels: ['Kelas', 'Mata Kuliah', 'Tugas', 'Presensi'],
        datasets: [
            {
                label: 'Total',
                data: [stats.total_kelas, stats.total_materi, stats.total_tugas, stats.total_presensi],
                backgroundColor: 'rgba(99, 102, 241, 0.7)',
                borderRadius: 8,
                barThickness: 30,
            },
        ],
    };

    // Improved LMS Usage Line Chart Data
    const lmsActivityData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Active Users',
                data: [65, 59, 80, 81, 56, 95, 110], // Mock Data until backend supports historical
                fill: true,
                backgroundColor: 'rgba(147, 51, 234, 0.1)', // Purple 600
                borderColor: 'rgb(147, 51, 234)',
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#fff',
                pointBorderColor: 'rgb(147, 51, 234)',
                pointBorderWidth: 2
            },
            {
                label: 'Submissions',
                data: [28, 48, 40, 19, 86, 27, 90], // Mock Data
                fill: true,
                backgroundColor: 'rgba(59, 130, 246, 0.05)', // Blue 500
                borderColor: 'rgb(59, 130, 246)',
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#fff',
                pointBorderColor: 'rgb(59, 130, 246)',
                pointBorderWidth: 2
            }
        ]
    };

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                align: 'start',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: { family: "'Outfit', sans-serif", size: 12 },
                    color: '#6b7280'
                }
            },
            tooltip: {
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                titleColor: '#1f2937',
                bodyColor: '#4b5563',
                borderColor: '#e5e7eb',
                borderWidth: 1,
                padding: 10,
                displayColors: true,
                usePointStyle: true,
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { display: true, borderDash: [2, 4], color: '#f3f4f6' },
                ticks: { font: { family: "'Outfit', sans-serif" }, color: '#9ca3af' }
            },
            x: {
                grid: { display: false },
                ticks: { font: { family: "'Outfit', sans-serif" }, color: '#9ca3af' }
            }
        },
        layout: { padding: 10 }
    };

    return (
        <div className="space-y-10 pb-10">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
                <div>
                    <h2 className="text-4xl font-black text-white tracking-tight">Dashboard Overview</h2>
                    <p className="text-purple-200 mt-2 font-medium">Welcome back, Admin! Here's what's happening today.</p>
                </div>
                <div className="p-1.5 bg-white/10 backdrop-blur-md rounded-2xl shadow-sm border border-white/20">
                    <button className="px-6 py-3 bg-white text-purple-900 rounded-xl font-bold text-sm shadow-lg hover:scale-[1.02] transition-all">
                        Download Report
                    </button>
                </div>
            </motion.div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Users" value={stats.total_users} icon={Users} color="from-purple-500 to-indigo-600" delay={0.1} />
                <StatCard title="Classes" value={stats.total_kelas} icon={Briefcase} color="from-pink-500 to-rose-500" delay={0.2} />
                <StatCard title="Assignments" value={stats.total_tugas} icon={FileText} color="from-orange-400 to-pink-500" delay={0.3} />
                <StatCard title="Attendance" value={stats.total_presensi} icon={Activity} color="from-emerald-400 to-teal-500" delay={0.4} />
            </div>

            {/* Middle Section: Distribution & Academic Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white p-8 rounded-3xl shadow-lg shadow-purple-900/5 border border-gray-100"
                >
                    <h3 className="text-xl font-bold text-gray-800 mb-6">User Distribution</h3>
                    <div className="h-64 flex justify-center relative">
                        <Doughnut data={userChartData} options={{ ...commonOptions, plugins: { ...commonOptions.plugins, legend: { position: 'right' } } }} />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-white p-8 rounded-3xl shadow-lg shadow-purple-900/5 border border-gray-100"
                >
                    <h3 className="text-xl font-bold text-gray-800 mb-6">Academic Activity</h3>
                    <div className="h-64">
                        <Bar data={academicChartData} options={commonOptions} />
                    </div>
                </motion.div>
            </div>

            {/* Bottom Section: LMS Activity & Calendar - Fixed Heights */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
                {/* LMS Usage Activity Chart (2/3 width) */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="xl:col-span-2 bg-white p-8 rounded-3xl shadow-xl shadow-purple-900/5 border border-gray-100 flex flex-col min-h-[500px]"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                                <span className="p-2 bg-purple-100 rounded-lg text-purple-600"><Activity size={24} /></span>
                                LMS Usage Record
                            </h3>
                            <p className="text-gray-400 text-sm mt-1 ml-12">Weekly activity monitoring record</p>
                        </div>
                        <select className="bg-gray-50 border border-gray-200 text-gray-600 text-sm rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-purple-500/20">
                            <option>This Week</option>
                            <option>Last Week</option>
                            <option>This Month</option>
                        </select>
                    </div>

                    <div className="flex-1 w-full min-h-0">
                        <Line data={lmsActivityData} options={{ ...commonOptions, maintainAspectRatio: false }} />
                    </div>
                </motion.div>

                {/* Academic Calendar Widget (1/3 width) */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 }}
                    className="bg-white p-8 rounded-3xl shadow-xl shadow-purple-900/5 border border-gray-100 flex flex-col h-full min-h-[500px]"
                >
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-800">
                        <Briefcase size={20} className="text-purple-600" /> Academic Calendar
                    </h3>

                    {/* Simple Calendar Grid */}
                    <div className="grid grid-cols-7 gap-2 text-center mb-2 text-gray-400 text-xs font-bold uppercase tracking-wider">
                        <div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div><div>S</div>
                    </div>
                    <div className="grid grid-cols-7 gap-2 mb-6 flex-1">
                        {[...Array(30)].map((_, i) => (
                            <div key={i} className={`
                                aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-colors
                                ${i === 25 ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'hover:bg-purple-50 text-gray-600'}
                            `}>
                                {i + 1}
                            </div>
                        ))}
                    </div>

                    <div className="mt-auto space-y-4">
                        <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Upcoming Events</h4>
                        <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white text-purple-600 rounded-lg shadow-sm"><BookOpen size={16} /></div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800">Mid-Term Exams</p>
                                    <p className="text-xs text-gray-500">Next Monday, 08:00 AM</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
