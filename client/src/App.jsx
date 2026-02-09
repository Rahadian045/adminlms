import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminProfile from './pages/AdminProfile';
import Admins from './pages/Admins';
import Users from './pages/Users';
import Classes from './pages/Classes';
import Dosen from './pages/Dosen';
import DosenDetail from './pages/DosenDetail';
import Mahasiswa from './pages/Mahasiswa';
import MahasiswaDetail from './pages/MahasiswaDetail';
import Tugas from './pages/Tugas';
import TugasCreate from './pages/TugasCreate';
import TugasEdit from './pages/TugasEdit';
import Materi from './pages/Materi';
import MateriCreate from './pages/MateriCreate';
import MateriEdit from './pages/MateriEdit';

// Placeholder components
const PagePlaceholder = ({ title }) => (
  <div className="p-8">
    <h2 className="text-2xl font-bold text-gray-800 mb-4">{title}</h2>
    <p className="text-gray-500">This module is under construction.</p>
  </div>
);

const App = () => {
  return (
    <Router basename="/admin">
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="users" element={<Admins />} />
          <Route path="dosen" element={<Dosen />} />
          <Route path="dosen/:id" element={<DosenDetail />} />
          <Route path="mahasiswa" element={<Mahasiswa />} />
          <Route path="mahasiswa/:id" element={<MahasiswaDetail />} />
          <Route path="classes" element={<Classes />} />
          <Route path="assignments" element={<Tugas />} />
          <Route path="assignments/create" element={<TugasCreate />} />
          <Route path="assignments/edit/:id" element={<TugasEdit />} />
          <Route path="materials" element={<Materi />} />
          <Route path="materials/create" element={<MateriCreate />} />
          <Route path="materials/edit/:id" element={<MateriEdit />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
