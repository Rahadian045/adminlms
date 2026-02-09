import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  FileText,
  LogOut,
  School,
  UserCheck,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Admins', path: '/users', icon: <Users size={20} /> },
    { name: 'Dosen', path: '/dosen', icon: <GraduationCap size={20} /> },
    { name: 'Mahasiswa', path: '/mahasiswa', icon: <UserCheck size={20} /> },
    { name: 'Kelas', path: '/classes', icon: <School size={20} /> },
    { name: 'Materi', path: '/materials', icon: <BookOpen size={20} /> },
    { name: 'Tugas', path: '/assignments', icon: <FileText size={20} /> },
  ];

  const SidebarContent = () => (
    <div className="h-full flex flex-col bg-[#5b21b6] text-white border-r border-white/10">
      <div className="p-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            LMS FKIP ADMIN
            <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></div>
          </h1>
          <p className="text-purple-200 text-xs font-semibold tracking-wider mt-1 ml-0.5">ONLINE</p>
        </div>
        <button onClick={() => setIsMobileOpen(false)} className="lg:hidden text-white/70 hover:text-white">
          <X size={24} />
        </button>
      </div>

      <nav className="flex-1 p-6 space-y-2 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => isMobile && setIsMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center space-x-4 px-4 py-3.5 rounded-2xl transition-all duration-300 ease-in-out group relative overflow-hidden ${isActive
                ? 'bg-white/20 text-white shadow-lg shadow-black/10 border border-white/20'
                : 'text-purple-100 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="relative z-10">{item.icon}</span>
            <span className="relative z-10 font-medium tracking-wide">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-6 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 w-full px-6 py-4 rounded-2xl text-purple-100 hover:bg-white/10 hover:text-white transition-all font-medium group"
        >
          <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden lg:block fixed left-0 top-0 h-screen w-72 z-50">
        <SidebarContent />
      </div>

      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              className="fixed left-0 top-0 h-screen w-72 z-50 lg:hidden"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
