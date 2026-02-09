export default function Footer() {
    return (
        <footer className="footer" style={{ background: '#4a0072', color: '#fff' }}>
            <div className="container">
                <div className="row py-5">
                    
                    {/* Bagian Logo dan Deskripsi */}
                    <div className="col-lg-8 mb-4 mb-lg-0">
                        <div className="row">
                            <div className="col-md-6 mb-4 mb-md-0">
                                <div className="footer-brand mb-3">
                                    <h3 className="fw-bold mb-1" style={{ color: '#fff' }}>
                                        <i className="fas fa-graduation-cap me-2" style={{ color: '#d8bfd8' }}></i>
                                        LMS FKIP
                                    </h3>
                                    <p className="mb-0" style={{ color: '#d8bfd8', fontSize: '0.9rem' }}>
                                        Fakultas Keguruan dan Ilmu Pendidikan
                                    </p>
                                    <p className="mb-0 mt-1" style={{ color: '#d8bfd8', fontSize: '0.85rem' }}>
                                        Universitas Trunodjoyo Madura
                                    </p>
                                </div>
                                <p style={{ color: '#d8bfd8', lineHeight: '1.6', fontSize: '0.9rem' }}>
                                    Platform pembelajaran digital terintegrasi yang mendukung 
                                    pendidikan modern, interaktif, dan kolaboratif.
                                </p>
                            </div>
                            
                            <div className="col-md-6">
                                {/* Stats */}
                                <div className="footer-stats">
                                    <div className="row text-center mb-4">
                                        <div className="col-4">
                                            <h4 className="fw-bold mb-1" style={{ color: '#fff', fontSize: '1.8rem' }}>500+</h4>
                                            <p className="mb-0" style={{ color: '#d8bfd8', fontSize: '0.85rem' }}>Mata Kuliah</p>
                                        </div>
                                        <div className="col-4">
                                            <h4 className="fw-bold mb-1" style={{ color: '#fff', fontSize: '1.8rem' }}>2K+</h4>
                                            <p className="mb-0" style={{ color: '#d8bfd8', fontSize: '0.85rem' }}>Pengguna</p>
                                        </div>
                                        <div className="col-4">
                                            <h4 className="fw-bold mb-1" style={{ color: '#fff', fontSize: '1.8rem' }}>100%</h4>
                                            <p className="mb-0" style={{ color: '#d8bfd8', fontSize: '0.85rem' }}>Aksesibilitas</p>
                                        </div>
                                    </div>
                                    
                                    {/* CTA Buttons */}
                                    <div className="mt-3">
                                        <a 
                                            href="#" 
                                            className="btn me-2 mb-2"
                                            style={{
                                                background: 'linear-gradient(135deg, #8a2be2, #9370db)',
                                                color: '#fff',
                                                border: 'none',
                                                padding: '10px 25px',
                                                borderRadius: '25px',
                                                fontWeight: '500',
                                                fontSize: '0.95rem',
                                                textDecoration: 'none',
                                                display: 'inline-block',
                                                width: '48%'
                                            }}
                                        >
                                            <i className="fas fa-play-circle me-1"></i> Mulai Belajar
                                        </a>
                                        <a 
                                            href="#" 
                                            className="btn mb-2"
                                            style={{
                                                background: 'transparent',
                                                color: '#d8bfd8',
                                                border: '1px solid #d8bfd8',
                                                padding: '10px 25px',
                                                borderRadius: '25px',
                                                fontWeight: '500',
                                                fontSize: '0.95rem',
                                                textDecoration: 'none',
                                                display: 'inline-block',
                                                width: '48%'
                                            }}
                                        >
                                            <i className="fas fa-eye me-1"></i> Lihat Demo
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Kontak */}
                    <div className="col-lg-4 col-md-12">
                        <h5 className="mb-3" style={{ color: '#fff', fontSize: '1.1rem' }}>
                            Hubungi Kami
                        </h5>
                        <ul className="list-unstyled">
                            <li className="mb-3 d-flex align-items-start">
                                <i className="fas fa-map-marker-alt me-2 mt-1" style={{ color: '#d8bfd8' }}></i>
                                <span style={{ color: '#d8bfd8', fontSize: '0.9rem' }}>
                                    Jl. Raya Trunodjoyo, Madura<br />
                                    Jawa Timur, Indonesia
                                </span>
                            </li>
                            <li className="mb-3 d-flex align-items-center">
                                <i className="fas fa-phone me-2" style={{ color: '#d8bfd8' }}></i>
                                <span style={{ color: '#d8bfd8', fontSize: '0.9rem' }}>081807847829</span>
                            </li>
                            <li className="mb-3 d-flex align-items-center">
                                <i className="fas fa-envelope me-2" style={{ color: '#d8bfd8' }}></i>
                                <span style={{ color: '#d8bfd8', fontSize: '0.9rem' }}>lms@fkip.untm.ac.id</span>
                            </li>
                        </ul>
                        
                        {/* Social Media */}
                        <div className="social-icons mt-4">
                            <a href="#" className="me-3" style={{ color: '#d8bfd8', fontSize: '1.2rem' }}>
                                <i className="fab fa-facebook-f"></i>
                            </a>
                            <a href="#" className="me-3" style={{ color: '#d8bfd8', fontSize: '1.2rem' }}>
                                <i className="fab fa-instagram"></i>
                            </a>
                            <a href="#" className="me-3" style={{ color: '#d8bfd8', fontSize: '1.2rem' }}>
                                <i className="fab fa-youtube"></i>
                            </a>
                            <a href="#" className="me-3" style={{ color: '#d8bfd8', fontSize: '1.2rem' }}>
                                <i className="fab fa-twitter"></i>
                            </a>
                        </div>
                    </div>

                </div>

                {/* Copyright */}
                <div className="footer-bottom py-4 border-top" style={{ borderColor: '#6a0080 !important' }}>
                    <div className="row align-items-center">
                        <div className="col-md-6 mb-3 mb-md-0">
                            <div className="d-flex align-items-center">
                                <i className="fas fa-users me-2" style={{ color: '#d8bfd8' }}></i>
                                <span style={{ color: '#d8bfd8', fontSize: '0.9rem' }}>
                                    <strong>200+</strong> dosen & mahasiswa sudah bergabung
                                </span>
                            </div>
                        </div>
                        <div className="col-md-6 text-md-end">
                            <div>
                                <p className="mb-0" style={{ color: '#d8bfd8', fontSize: '0.9rem' }}>
                                    © {new Date().getFullYear()} LMS FKIP - Universitas Trunodjoyo Madura
                                </p>
                                <p className="mb-0" style={{ color: '#d8bfd8', fontSize: '0.85rem' }}>
                                    <a href="#" style={{ color: '#d8bfd8', textDecoration: 'none' }} className="me-3">
                                        Kebijakan Privasi
                                    </a>
                                    <a href="#" style={{ color: '#d8bfd8', textDecoration: 'none' }}>
                                        Syarat & Ketentuan
                                    </a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <style jsx>{`
                .footer {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                }
                
                .footer a:hover {
                    color: #fff !important;
                    transition: color 0.3s ease;
                }
                
                .social-icons a:hover {
                    transform: translateY(-3px);
                    transition: transform 0.3s ease;
                }
                
                .btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(138, 43, 226, 0.3);
                    transition: all 0.3s ease;
                }
                
                .footer-stats h4 {
                    font-size: 1.8rem;
                }
                
                @media (max-width: 768px) {
                    .footer {
                        text-align: center;
                    }
                    
                    .social-icons {
                        justify-content: center;
                        margin-top: 20px;
                    }
                    
                    .footer-bottom .d-flex {
                        flex-direction: column;
                        align-items: center;
                        gap: 15px;
                        margin-bottom: 15px;
                    }
                    
                    .footer-bottom .text-md-end {
                        text-align: center !important;
                    }
                    
                    .btn {
                        display: block;
                        width: 100% !important;
                        margin-bottom: 10px;
                    }
                    
                    .btn.me-2 {
                        margin-right: 0 !important;
                    }
                    
                    .footer-stats .row {
                        margin-top: 20px;
                    }
                }
            `}</style>
        </footer>
    );
}