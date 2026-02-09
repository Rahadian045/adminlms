export default function RoadmapPendaftaranMahasiswa() {
    return (
        <section
            style={{
                padding: '90px 0',
                background: 'linear-gradient(180deg, rgba(106, 13, 173, 0.05) 0%, rgba(106, 13, 173, 0.01) 100%)',
                position: 'relative'
            }}
        >
            <style jsx>{`
                .roadmap-container {
                    position: relative;
                    max-width: 800px;
                    margin: 0 auto;
                }
                
                /* Garis vertikal di tengah dengan gradient */
                .timeline-line {
                    position: absolute;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 4px;
                    height: 100%;
                    background: linear-gradient(180deg, #6a0dad 0%, #8a2be2 50%, #9b30ff 100%);
                    border-radius: 2px;
                }
                
                /* Node/bullet pada timeline */
                .timeline-node {
                    position: absolute;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 24px;
                    height: 24px;
                    background: #6a0dad;
                    border-radius: 50%;
                    border: 4px solid white;
                    box-shadow: 0 0 0 4px rgba(106, 13, 173, 0.2);
                    z-index: 2;
                }
                
                /* Container untuk konten */
                .roadmap-step {
                    position: relative;
                    margin-bottom: 60px;
                    width: 100%;
                }
                
                /* Konten kartu */
                .step-content {
                    background: white;
                    padding: 25px;
                    border-radius: 12px;
                    box-shadow: 0 4px 12px rgba(106, 13, 173, 0.08);
                    position: relative;
                    width: 45%;
                    border: 2px solid rgba(106, 13, 173, 0.1);
                    transition: all 0.3s ease;
                    cursor: pointer;
                }
                
                /* Hover effect untuk kartu */
                .step-content:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 8px 20px rgba(106, 13, 173, 0.12);
                    border-color: rgba(106, 13, 173, 0.3);
                }
                
                /* Icon pesawat kertas di kiri atas kartu */
                .step-content::before {
                    content: "✈️";
                    position: absolute;
                    top: -15px;
                    left: -15px;
                    font-size: 1.2rem;
                    background: white;
                    padding: 5px;
                    border-radius: 50%;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    opacity: 0;
                    transition: opacity 0.3s ease;
                    z-index: 3;
                }
                
                .step-content:hover::before {
                    opacity: 1;
                }
                
                /* Kartu kiri */
                .roadmap-step:nth-child(odd) .step-content {
                    margin-right: auto;
                    margin-left: 0;
                }
                
                /* Kartu kanan */
                .roadmap-step:nth-child(even) .step-content {
                    margin-left: auto;
                    margin-right: 0;
                }
                
                /* Icon untuk setiap step */
                .step-icon {
                    width: 60px;
                    height: 60px;
                    margin-bottom: 15px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, rgba(106, 13, 173, 0.1), rgba(138, 43, 226, 0.05));
                    border-radius: 12px;
                    color: #6a0dad;
                    font-size: 1.8rem;
                    transition: transform 0.3s ease;
                }
                
                .step-content:hover .step-icon {
                    transform: scale(1.1);
                }
                
                /* Teks header */
                .step-header {
                    color: #6a0dad;
                    margin-bottom: 10px;
                    font-size: 1.2rem;
                    font-weight: 600;
                }
                
                /* Teks deskripsi */
                .step-description {
                    color: #666;
                    line-height: 1.6;
                    font-size: 0.95rem;
                }
                
                /* Label step (angka) */
                .step-label {
                    position: absolute;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 40px;
                    height: 40px;
                    background: #6a0dad;
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 1.1rem;
                    z-index: 2;
                    border: 3px solid white;
                    box-shadow: 0 2px 8px rgba(106, 13, 173, 0.3);
                }
                
                /* Posisi label di kiri untuk step ganjil */
                .roadmap-step:nth-child(odd) .step-label {
                    right: -55px;
                }
                
                /* Posisi label di kanan untuk step genap */
                .roadmap-step:nth-child(even) .step-label {
                    left: -55px;
                }
                
                /* Responsive untuk tablet */
                @media (max-width: 992px) {
                    .step-content {
                        width: 85%;
                        margin: 0 auto !important;
                    }
                    
                    .timeline-line {
                        left: 30px;
                    }
                    
                    .timeline-node {
                        left: 30px;
                    }
                    
                    .step-label {
                        left: -55px !important;
                        right: auto !important;
                    }
                    
                    .step-content::before {
                        left: -10px;
                        top: -10px;
                    }
                }
                
                /* Responsive untuk mobile */
                @media (max-width: 768px) {
                    .step-content {
                        width: 100%;
                        padding: 20px;
                    }
                    
                    .timeline-line {
                        left: 15px;
                    }
                    
                    .timeline-node {
                        left: 15px;
                    }
                    
                    .step-label {
                        left: -50px !important;
                    }
                    
                    .step-content::before {
                        display: none;
                    }
                }
            `}</style>

            {/* Tambahkan Font Awesome */}
            <link 
                rel="stylesheet" 
                href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
            />

            <div className="container">
                {/* HEADER */}
                <div className="text-center mb-5">
                    <h3 className="fw-bold" style={{ 
                        color: '#6a0dad',
                        fontSize: '2.2rem',
                        marginBottom: '15px'
                    }}>
                       
                        Alur Pendaftaran Mahasiswa
                    </h3>
                    <p className="text-muted" style={{ 
                        fontSize: '1.1rem',
                        maxWidth: '700px', 
                        margin: '0 auto',
                        lineHeight: '1.6'
                    }}>
                        Ikuti perjalanan pembelajaran dari awal hingga mahir dengan panduan yang jelas dan menarik
                    </p>
                </div>

                {/* ROADMAP CONTENT */}
                <div className="roadmap-container">
                    {/* GARIS VERTIKAL */}
                    <div className="timeline-line d-none d-md-block"></div>

                    {/* STEP 1 - Buat Akun */}
                    <div className="roadmap-step">
                        {/* Node/Bullet */}
                        <div className="timeline-node d-none d-md-block"></div>
                        
                        {/* Label Step */}
                        <div className="step-label d-none d-md-flex">1</div>
                        
                        {/* Konten Kartu */}
                        <div className="step-content">
                            <div className="step-icon">
                                <i className="fas fa-user-plus"></i>
                            </div>
                            <h5 className="step-header fw-bold">
                                Buat Akun Mahasiswa
                            </h5>
                            <p className="step-description mb-0">
                                Daftar dengan email institusi dan data pribadi untuk memulai perjalanan pembelajaran
                            </p>
                        </div>
                    </div>

                    {/* STEP 2 - Verifikasi Akun */}
                    <div className="roadmap-step">
                        <div className="timeline-node d-none d-md-block"></div>
                        <div className="step-label d-none d-md-flex">2</div>
                        <div className="step-content">
                            <div className="step-icon">
                                <i className="fas fa-check-circle"></i>
                            </div>
                            <h5 className="step-header fw-bold">
                                Verifikasi Akun
                            </h5>
                            <p className="step-description mb-0">
                                Verifikasi email melalui link yang dikirim untuk mengaktifkan akun Anda
                            </p>
                        </div>
                    </div>

                    {/* STEP 3 - Login */}
                    <div className="roadmap-step">
                        <div className="timeline-node d-none d-md-block"></div>
                        <div className="step-label d-none d-md-flex">3</div>
                        <div className="step-content">
                            <div className="step-icon">
                                <i className="fas fa-sign-in-alt"></i>
                            </div>
                            <h5 className="step-header fw-bold">
                                Login ke Sistem
                            </h5>
                            <p className="step-description mb-0">
                                Masuk dengan email dan password yang telah diverifikasi
                            </p>
                        </div>
                    </div>

                    {/* STEP 4 - Dashboard */}
                    <div className="roadmap-step">
                        <div className="timeline-node d-none d-md-block"></div>
                        <div className="step-label d-none d-md-flex">4</div>
                        <div className="step-content">
                            <div className="step-icon">
                                <i className="fas fa-tachometer-alt"></i>
                            </div>
                            <h5 className="step-header fw-bold">
                                Pantau Dashboard
                            </h5>
                            <p className="step-description mb-0">
                                Lihat notifikasi dan pantau aktivitas terbaru di dashboard pribadi
                            </p>
                        </div>
                    </div>

                    {/* STEP 5 - Lengkapi Profil */}
                    <div className="roadmap-step">
                        <div className="timeline-node d-none d-md-block"></div>
                        <div className="step-label d-none d-md-flex">5</div>
                        <div className="step-content">
                            <div className="step-icon">
                                <i className="fas fa-user-edit"></i>
                            </div>
                            <h5 className="step-header fw-bold">
                                Lengkapi Profil
                            </h5>
                            <p className="step-description mb-0">
                                Isi data lengkap profil dan unggah foto untuk melengkapi identitas
                            </p>
                        </div>
                    </div>

                    {/* STEP 6 - Lihat Kelas */}
                    <div className="roadmap-step">
                        <div className="timeline-node d-none d-md-block"></div>
                        <div className="step-label d-none d-md-flex">6</div>
                        <div className="step-content">
                            <div className="step-icon">
                                <i className="fas fa-chalkboard-teacher"></i>
                            </div>
                            <h5 className="step-header fw-bold">
                                Akses Kelas
                            </h5>
                            <p className="step-description mb-0">
                                Lihat dan masuk ke kelas yang telah ditetapkan untuk Anda
                            </p>
                        </div>
                    </div>

                    {/* STEP 7 - Materi */}
                    <div className="roadmap-step">
                        <div className="timeline-node d-none d-md-block"></div>
                        <div className="step-label d-none d-md-flex">7</div>
                        <div className="step-content">
                            <div className="step-icon">
                                <i className="fas fa-book"></i>
                            </div>
                            <h5 className="step-header fw-bold">
                                Pelajari Materi
                            </h5>
                            <p className="step-description mb-0">
                                Akses materi pembelajaran, tugas, dan sumber belajar lainnya
                            </p>
                        </div>
                    </div>

                    {/* STEP 8 - Presensi */}
                    <div className="roadmap-step">
                        <div className="timeline-node d-none d-md-block"></div>
                        <div className="step-label d-none d-md-flex">8</div>
                        <div className="step-content">
                            <div className="step-icon">
                                <i className="fas fa-clipboard-check"></i>
                            </div>
                            <h5 className="step-header fw-bold">
                                Presensi Harian
                            </h5>
                            <p className="step-description mb-0">
                                Jangan lupa melakukan presensi harian untuk kehadiran
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}