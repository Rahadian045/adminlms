import React, { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "../../../css/custom.css";

export default function ProfileMahasiswa() {
    const user = window.authUser;
    const kelasData = window.kelasMahasiswa;

    const [name, setName] = useState(user?.name || "");
    const [email, setEmail] = useState(user?.email || "");
    const [nim, setNim] = useState(user?.nim || "");

    const [prodi, setProdi] = useState(user?.kelas_mahasiswa?.program_studi || "");
    const [angkatan, setAngkatan] = useState(user?.kelas_mahasiswa?.angkatan || "");
    const [kelas, setKelas] = useState(user?.id_kelas_mahasiswa || "");

    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [foto, setFoto] = useState(null);
    const [preview, setPreview] = useState(
        user?.foto ? `/storage/${user.foto}` : null
    );

    /* ===== LIST ===== */
    const prodiList = [...new Set(kelasData.map(k => k.program_studi))];

    const angkatanList = [
        ...new Set(
            kelasData
                .filter(k => k.program_studi === prodi)
                .map(k => k.angkatan)
        )
    ];

    const kelasList = kelasData.filter(
        k =>
            k.program_studi === prodi &&
            String(k.angkatan) === String(angkatan)
    );

    /* ===== SUBMIT ===== */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append("name", name);
        formData.append("email", email);
        formData.append("nim", nim);
        formData.append("id_kelas_mahasiswa", kelas);

        if (password) formData.append("password", password);
        if (foto) formData.append("foto", foto);

        try {
            const res = await axios.post("/mahasiswa/profile", formData);

            Swal.fire({
                icon: "success",
                title: "Berhasil",
                text: res.data.message,
                confirmButtonColor: "#7b2cbf",
            }).then(() => window.location.reload());

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Gagal",
                text: "Terjadi kesalahan",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="profile-section">
            <div className="profile-bg"></div>

            <div className="container">
                <div className="profile-wrapper">

                    <div className="profile-image">
                        <img src="/images/login.png" alt="Profile" />
                    </div>

                    <div className="profile-card">
                        <div className="text-center mb-4">
                            <div className="profile-avatar mb-2">
                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Foto"
                                        style={{
                                            width: 90,
                                            height: 90,
                                            borderRadius: "50%",
                                            objectFit: "cover"
                                        }}
                                    />
                                ) : (
                                    <i className="fas fa-user-graduate"></i>
                                )}
                            </div>
                            <h4 className="fw-bold mt-3">Profil Mahasiswa</h4>
                        </div>

                        <form onSubmit={handleSubmit} encType="multipart/form-data">

                            {/* FOTO */}
                            <div className="mb-3">
                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        setFoto(file);
                                        setPreview(URL.createObjectURL(file));
                                    }}
                                />
                            </div>

                            {/* NAMA */}
                            <div className="form-icon mb-3">
                                <i className="fas fa-user"></i>
                                <input
                                    className="form-control"
                                    placeholder="Nama Lengkap"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                />
                            </div>

                            {/* EMAIL */}
                            <div className="form-icon mb-3">
                                <i className="fas fa-envelope"></i>
                                <input
                                    className="form-control"
                                    placeholder="Email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                />
                            </div>

                            {/* NIM */}
                            <div className="form-icon mb-3">
                                <i className="fas fa-id-card"></i>
                                <input
                                    className="form-control"
                                    placeholder="NIM"
                                    value={nim}
                                    onChange={e => setNim(e.target.value)}
                                />
                            </div>

                            {/* PRODI */}
                            <div className="form-icon mb-3">
                                <i className="fas fa-layer-group"></i>
                                <select
                                    className="form-control"
                                    value={prodi}
                                    onChange={e => {
                                        setProdi(e.target.value);
                                        setAngkatan("");
                                        setKelas("");
                                    }}
                                >
                                    <option value="">Pilih Prodi</option>
                                    {prodiList.map(p => (
                                        <option key={p} value={p}>{p}</option>
                                    ))}
                                </select>
                            </div>

                            {/* ANGKATAN */}
                            <div className="form-icon mb-3">
                                <i className="fas fa-calendar-alt"></i>
                                <select
                                    className="form-control"
                                    value={angkatan}
                                    onChange={e => {
                                        setAngkatan(e.target.value);
                                        setKelas("");
                                    }}
                                    disabled={!prodi}
                                >
                                    <option value="">Pilih Angkatan</option>
                                    {angkatanList.map(a => (
                                        <option key={a} value={a}>{a}</option>
                                    ))}
                                </select>
                            </div>

                            {/* KELAS */}
                            <div className="form-icon mb-3">
                                <i className="fas fa-users"></i>
                                <select
                                    className="form-control"
                                    value={kelas}
                                    onChange={e => setKelas(e.target.value)}
                                    disabled={!angkatan}
                                >
                                    <option value="">Pilih Kelas</option>
                                    {kelasList.map(k => (
                                        <option key={k.id} value={k.id}>
                                            {k.kelas}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* PASSWORD */}
                            <div className="form-icon mb-4">
                                <i className="fas fa-lock"></i>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-control"
                                    placeholder="Password baru (opsional)"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                />
                                <span
                                    className="toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                                </span>
                            </div>

                            <button
                                className="btn btn-purple text-white w-100 rounded-pill py-2"
                                disabled={loading}
                            >
                                {loading ? "Menyimpan..." : "Simpan Perubahan"}
                            </button>

                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}
