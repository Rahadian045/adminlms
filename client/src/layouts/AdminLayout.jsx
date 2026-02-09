import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Menu, Bell, Search, ChevronDown, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminLayout = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [user, setUser] = useState({ name: 'Admin', role: 'Administrator' });

    useEffect(() => {
        // Mock user data or fetch from localstorage
        const savedUser = JSON.parse(localStorage.getItem('user'));
        if (savedUser) {
            setUser({ name: savedUser.name || 'Admin', role: 'System Admin' });
        }
    }, []);

    if (!token) {
        // Redirect to Laravel admin login page
        // Since we are inside the router basename '/admin', an absolute path '/login' is outside
        // but if the login route is configured as '/login' in App.jsx (which is mounted on basename /admin),
        // then it is accessed via /admin/login.
        // However, looking at App.jsx, <Route path="/login" element={<Login />} /> is a sibling to the <Route path="/" element={<AdminLayout />}>.
        // So hitting /admin/login renders Login component.
        // So window.location.href = '/admin/login' would be correct if we want full reload, or navigate('/login') for client side.
        // But the previous code used window.location.href = '/login/admin' which implies an external or different route.
        // Given the goal is to fix the profile link, I'll stick to a safe redirect or just keep it simple.
        // Let's use /admin/login to be safe with the basename.
        window.location.href = '/admin/login';
        return null;
    }

    return (
        <div className="flex bg-[#6d28d9] min-h-screen font-sans selection:bg-white selection:text-purple-600">

            <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

            <div className="flex-1 lg:ml-72 relative z-10 flex flex-col min-h-screen text-white">
                {/* Header (Desktop & Mobile) */}
                <header className="p-4 md:p-6 lg:px-10 flex items-center justify-between sticky top-0 z-20 bg-[#6d28d9] border-b border-white/10">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsMobileOpen(true)}
                            className="lg:hidden p-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <Menu size={24} />
                        </button>

                        {/* Search Bar */}
                        <div className="hidden md:flex items-center bg-white/10 px-4 py-2.5 rounded-2xl border border-white/20 focus-within:ring-2 focus-within:ring-white/30 transition-all w-64 lg:w-96">
                            <Search size={18} className="text-purple-200 mr-2" />
                            <input
                                type="text"
                                placeholder="Search anything..."
                                className="bg-transparent outline-none w-full text-sm text-white placeholder-purple-200"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 md:gap-6">
                        <button className="relative p-2 text-purple-200 hover:bg-white/10 rounded-xl transition-colors">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-[#6d28d9]"></span>
                        </button>

                        <div
                            className="flex items-center gap-3 pl-3 border-l border-white/20 cursor-pointer group"
                            onClick={() => navigate('/profile')}
                        >
                            <div className="text-right hidden md:block group-hover:opacity-90 transition-opacity">
                                <p className="text-sm font-bold text-white">{user.name}</p>
                                <p className="text-xs text-purple-200 font-medium">{user.role}</p>
                            </div>
                            <button className="h-10 w-10 rounded-full bg-white p-0.5 shadow-lg group-hover:scale-105 transition-transform">
                                <img
                                    src={`https://ui-avatars.com/api/?name=${user.name}&background=random`}
                                    alt="Admin"
                                    className="h-full w-full rounded-full object-cover border-2 border-[#6d28d9]"
                                />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <div className="p-4 md:p-8 lg:p-10 flex-1 overflow-x-hidden pt-2">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
