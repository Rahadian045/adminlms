import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Calendar as CalendarIcon,
    Mail,
    Phone,
    MapPin,
    Briefcase,
    Shield,
    FileText,
    Star,
    Award,
    Plus as PlusIcon // Renamed to avoid confusion
} from 'lucide-react';

const AdminProfile = () => {
    const [user, setUser] = useState({
        name: 'Admin User',
        role: 'Administrator',
        email: 'admin@example.com',
        phone: '+62 812 3456 7890',
        location: 'Jakarta, Indonesia',
        dob: '12 May, 1986',
        specializations: ['System Architecture', 'User Management', 'Database Security', 'Cloud Infrastructure'],
        certifications: ['AWS Certified', 'Google Cloud Pro', 'Cyber Security Essentials'],
        about: 'Experienced administrator with a focus on educational technology and system security. Committed to ensuring 99.9% uptime and providing seamless user experiences for both students and faculty.'
    });

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(prev => ({
                    ...prev,
                    name: parsedUser.name || prev.name,
                    email: parsedUser.email || prev.email,
                    role: 'Super Admin', // Assuming role isn't always in user object, defaulting to nicer title
                }));
            } catch (e) {
                console.error("Error parsing user data", e);
            }
        }
    }, []);

    return (
        <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column: Profile Info */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-full lg:w-1/3 space-y-8"
            >
                {/* Profile Card */}
                <div className="bg-white p-8 rounded-3xl shadow-xl shadow-purple-900/10 border border-gray-100 flex flex-col items-center text-center">
                    <div className="relative mb-6">
                        <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-purple-500 to-indigo-500">
                            <img
                                src={`https://ui-avatars.com/api/?name=${user.name}&size=256&background=random`}
                                alt="Profile"
                                className="w-full h-full rounded-full object-cover border-4 border-white"
                            />
                        </div>
                        <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 border-4 border-white rounded-full"></div>
                    </div>

                    <h2 className="text-2xl font-black text-gray-800">{user.name}</h2>
                    <p className="text-purple-600 font-bold text-sm mt-1">{user.role}</p>

                    <div className="flex gap-3 mt-6 w-full">
                        <button className="flex-1 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-sm shadow-lg shadow-purple-500/30 hover:bg-purple-700 transition-colors">
                            Edit Profile
                        </button>
                        <button className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
                            <FileText size={20} />
                        </button>
                    </div>

                    <div className="w-full mt-8 space-y-4 text-left">
                        <div className="flex items-center gap-4 text-gray-600">
                            <div className="p-2 bg-purple-50 rounded-lg text-purple-600"><Mail size={18} /></div>
                            <span className="text-sm font-medium">{user.email}</span>
                        </div>
                        <div className="flex items-center gap-4 text-gray-600">
                            <div className="p-2 bg-purple-50 rounded-lg text-purple-600"><Phone size={18} /></div>
                            <span className="text-sm font-medium">{user.phone}</span>
                        </div>
                        <div className="flex items-center gap-4 text-gray-600">
                            <div className="p-2 bg-purple-50 rounded-lg text-purple-600"><MapPin size={18} /></div>
                            <span className="text-sm font-medium">{user.location}</span>
                        </div>
                    </div>
                </div>

                {/* Specializations */}
                <div className="bg-white p-8 rounded-3xl shadow-xl shadow-purple-900/10 border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Star size={18} className="text-orange-500" /> Specializations
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {user.specializations.map((spec, i) => (
                            <span key={i} className="px-3 py-1.5 bg-gray-50 text-gray-600 text-xs font-bold rounded-lg border border-gray-100">
                                {spec}
                            </span>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Right Column: Calendar & Stats */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-full lg:w-2/3 space-y-8"
            >
                {/* Calendar Section (Visual Only for UI Demo) */}
                <div className="bg-gray-900 text-white p-8 rounded-3xl shadow-2xl shadow-purple-900/20 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/20 blur-[100px] rounded-full"></div>

                    <div className="flex items-center justify-between mb-8 relative z-10">
                        <h3 className="text-2xl font-bold">April, 2024</h3>
                        <div className="flex gap-2">
                            <button className="px-4 py-2 bg-gray-800 rounded-xl text-sm font-medium hover:bg-gray-700">Week</button>
                            <button className="px-4 py-2 bg-purple-600 rounded-xl text-sm font-medium shadow-lg shadow-purple-600/30">Month</button>
                        </div>
                    </div>

                    {/* Calendar Grid Mockup */}
                    <div className="grid grid-cols-7 gap-4 text-center mb-4 text-gray-400 text-sm font-bold">
                        <div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div>
                    </div>
                    <div className="grid grid-cols-7 gap-4">
                        {[...Array(30)].map((_, i) => (
                            <div key={i} className={`
                                aspect-square rounded-xl border border-white/5 flex flex-col p-2 text-left relative group hover:bg-white/5 transition-colors
                                ${i === 25 ? 'bg-blue-600/20 border-blue-500/50' : ''}
                            `}>
                                <span className={`text-sm font-bold ${i === 25 ? 'text-blue-400' : 'text-gray-400'}`}>{i + 1}</span>
                                {i === 9 && (
                                    <div className="mt-2 text-[10px] p-1 bg-red-500/20 text-red-300 rounded border border-red-500/30">Meeting</div>
                                )}
                                {i === 25 && (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/40">
                                            <PlusIcon size={16} className="text-white" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Notes Section */}
                <div className="bg-white p-8 rounded-3xl shadow-xl shadow-purple-900/10 border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <FileText size={20} className="text-purple-600" /> Admin Notes
                    </h3>
                    <textarea
                        className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 min-h-[150px] outline-none focus:ring-2 focus:ring-purple-500/20 transition-all text-gray-600"
                        placeholder="Type detailed notes here..."
                    ></textarea>
                    <div className="flex justify-end mt-4 gap-3">
                        <button className="px-6 py-2.5 bg-purple-600 text-white font-bold rounded-xl shadow-lg hover:bg-purple-700 transition-colors">
                            Save Notes
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminProfile;
