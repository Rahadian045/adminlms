export default function Header() {
    return (
        <header
            style={{
                minHeight: '100vh',
                paddingTop: '100px',
                paddingBottom: '80px',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                background: `
                    radial-gradient(circle at 25% 30%, rgba(128,0,128,0.15) 1px, transparent 1px),
                    radial-gradient(circle at 75% 70%, rgba(128,0,128,0.15) 1px, transparent 1px),
                    linear-gradient(180deg, rgba(128,0,128,0.12), rgba(128,0,128,0.03) 50%, rgba(255,255,255,0.95) 100%)
                `,
                backgroundSize: '40px 40px, 40px 40px, cover'
            }}
        >
            {/* BLUR DECORATION */}
            <div
                style={{
                    position: 'absolute',
                    top: '10%',
                    right: '-50px',
                    width: '400px',
                    height: '400px',
                    background: 'rgba(128,0,128,0.25)',
                    filter: 'blur(120px)',
                    borderRadius: '50%',
                    zIndex: 0
                }}
            />

            <div
                style={{
                    position: 'absolute',
                    bottom: '10%',
                    left: '-80px',
                    width: '400px',
                    height: '400px',
                    background: 'rgba(128,0,128,0.2)',
                    filter: 'blur(140px)',
                    borderRadius: '50%',
                    zIndex: 0
                }}
            />

            {/* Floating elements */}
            <div
                style={{
                    position: 'absolute',
                    top: '20%',
                    left: '5%',
                    width: '60px',
                    height: '60px',
                    background: 'rgba(128,0,128,0.1)',
                    borderRadius: '20px',
                    transform: 'rotate(15deg)',
                    zIndex: 0
                }}
            />
            
            <div
                style={{
                    position: 'absolute',
                    bottom: '25%',
                    right: '10%',
                    width: '40px',
                    height: '40px',
                    background: 'rgba(128,0,128,0.08)',
                    borderRadius: '12px',
                    transform: 'rotate(-10deg)',
                    zIndex: 0
                }}
            />

            {/* CONTENT */}
            <div className="container position-relative" style={{ zIndex: 1 }}>
                <div className="row align-items-center justify-content-between">

                    {/* TEXT SECTION */}
                    <div className="col-lg-6 col-md-8 col-sm-10 mx-auto mx-lg-0 mb-5 mb-lg-0">
                        <div className="mb-4">
                            <span className="badge bg-purple-light text-purple px-3 py-2 mb-3 d-inline-flex align-items-center">
                                <i className="fas fa-graduation-cap me-2"></i>
                                Platform Pendidikan Digital
                            </span>
                        </div>

                        <h1 className="fw-bold display-5 display-lg-4 text-purple mb-4">
                            LMS <span className="text-gradient">FKIP 
                                </span>
                                  <span className="text-gradient">
                                Universitas Trunodjoyo Madura</span>
                            <div
                                style={{
                                    width: '80px',
                                    height: '5px',
                                    background: 'linear-gradient(90deg, #8B5CF6, #EC4899)',
                                    marginTop: '16px',
                                    borderRadius: '3px'
                                }}
                            />
                        </h1>

                        <p
                            className="fs-5 fs-sm-6 text-dark mb-4"
                            style={{
                                opacity: 0.85,
                                lineHeight: 1.7
                            }}
                        >
                            <strong className="text-purple">Learning Management System</strong> Fakultas Keguruan dan Ilmu Pendidikan. 
                            Platform pembelajaran digital terintegrasi yang mendukung pendidikan modern, 
                            interaktif, dan kolaboratif.
                        </p>

                        {/* Stats */}
                        <div className="row mb-4">
                            <div className="col-4 col-md-3">
                                <div className="text-center">
                                    <h3 className="fw-bold text-purple mb-1">500+</h3>
                                    <small className="text-muted">Mata Kuliah</small>
                                </div>
                            </div>
                            <div className="col-4 col-md-3">
                                <div className="text-center">
                                    <h3 className="fw-bold text-purple mb-1">2K+</h3>
                                    <small className="text-muted">Pengguna</small>
                                </div>
                            </div>
                            <div className="col-4 col-md-3">
                                <div className="text-center">
                                    <h3 className="fw-bold text-purple mb-1">100%</h3>
                                    <small className="text-muted">Aksesibilitas</small>
                                </div>
                            </div>
                        </div>

                        {/* CTA Buttons */}
                        <div className="d-flex flex-column flex-sm-row gap-3 mt-4">
                            <a href="#" className="btn btn-purple btn-lg d-flex align-items-center justify-content-center py-3 px-4 shadow-sm">
                                <i className="fas fa-play-circle me-3"></i>
                                <span>Mulai Belajar Sekarang</span>
                            </a>

                            <a href="#" className="btn btn-outline-purple btn-lg d-flex align-items-center justify-content-center py-3 px-4">
                                <i className="fas fa-video me-3"></i>
                                <span>Lihat Demo</span>
                            </a>
                        </div>

                        {/* Trust badge */}
                        <div className="mt-4 d-flex align-items-center">
                            <div className="d-flex me-3">
                                {[1,2,3,4].map(i => (
                                    <div key={i} style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        border: '2px solid white',
                                        marginLeft: i > 1 ? '-8px' : '0',
                                        background: `linear-gradient(45deg, var(--bs-purple), var(--bs-pink))`,
                                        zIndex: 5 - i
                                    }} />
                                ))}
                            </div>
                            <small className="text-muted">
                                <strong>1,000+</strong> dosen & mahasiswa sudah bergabung
                            </small>
                        </div>
                    </div>

                    {/* HERO IMAGE SECTION */}
                    <div className="col-lg-6 col-md-8 col-sm-10 mx-auto mx-lg-0">
                        <div className="position-relative">
                            {/* Main Image Card */}
                            <div className="position-relative" 
                                 style={{
                                     background: 'white',
                                     borderRadius: '24px',
                                     padding: '12px',
                                     boxShadow: '0 20px 60px rgba(128,0,128,0.15), 0 4px 20px rgba(0,0,0,0.05)',
                                     overflow: 'hidden',
                                     transform: 'perspective(1000px) rotateY(-5deg)',
                                     transition: 'transform 0.3s ease'
                                 }}>
                                
                                {/* Floating Badge */}
                                <div style={{
                                    position: 'absolute',
                                    top: '-30px',
                                    right: '30px',
                                    background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
                                    color: 'white',
                                    padding: '10px 20px',
                                    borderRadius: '50px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    boxShadow: '0 10px 20px rgba(139, 92, 246, 0.3)',
                                    zIndex: 2,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}>
                                    <i className="fas fa-bolt"></i>
                                    Terintegrasi
                                </div>

                                {/* Image Container */}
                                <div style={{
                                    position: 'relative',
                                    overflow: 'hidden',
                                    borderRadius: '16px',
                                    height: '320px',
                                    background: 'linear-gradient(45deg, #f8f9fa, #e9ecef)'
                                }}>
                                    <img
                                        src="/images/bg2.png"
                                        alt="LMS FKIP - Pembelajaran Digital Modern"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            objectPosition: 'center 70%',
                                        }}
                                    />
                                    
                                    {/* Elegant Bottom Line */}
                                    <div style={{
                                        position: 'absolute',
                                        bottom: '0',
                                        left: '10%',
                                        right: '10%',
                                        height: '6px',
                                        background: 'linear-gradient(90deg, transparent, #8B5CF6, #EC4899, transparent)',
                                        borderRadius: '3px',
                                        boxShadow: '0 2px 8px rgba(139, 92, 246, 0.3)',
                                        zIndex: 2
                                    }} />
                                    
                                    {/* Overlay Gradient */}
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        height: '30%',
                                        background: 'linear-gradient(to bottom, rgba(255,255,255,0.3), transparent)'
                                    }} />
                                </div>

                                {/* Decorative Divider */}
                                <div style={{
                                    width: '60%',
                                    height: '3px',
                                    background: 'linear-gradient(90deg, rgba(139, 92, 246, 0.3), rgba(236, 72, 153, 0.3), rgba(139, 92, 246, 0.3))',
                                    margin: '20px auto 15px',
                                    borderRadius: '3px'
                                }} />

                                {/* Info Cards */}
                                <div className="row g-3 mt-2">
                                    <div className="col-6">
                                        <div style={{
                                            background: 'rgba(139, 92, 246, 0.1)',
                                            padding: '12px',
                                            borderRadius: '12px',
                                            borderLeft: '4px solid #8B5CF6',
                                            transition: 'transform 0.2s ease',
                                            cursor: 'pointer'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                                            <div className="d-flex align-items-center">
                                                <div style={{
                                                    width: '36px',
                                                    height: '36px',
                                                    background: '#8B5CF6',
                                                    borderRadius: '10px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    marginRight: '12px'
                                                }}>
                                                    <i className="fas fa-book text-white"></i>
                                                </div>
                                                <div>
                                                    <h6 className="mb-0 fw-bold">Materi Digital</h6>
                                                    <small className="text-muted">Akses 24/7</small>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div style={{
                                            background: 'rgba(236, 72, 153, 0.1)',
                                            padding: '12px',
                                            borderRadius: '12px',
                                            borderLeft: '4px solid #EC4899',
                                            transition: 'transform 0.2s ease',
                                            cursor: 'pointer'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                                            <div className="d-flex align-items-center">
                                                <div style={{
                                                    width: '36px',
                                                    height: '36px',
                                                    background: '#EC4899',
                                                    borderRadius: '10px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    marginRight: '12px'
                                                }}>
                                                    <i className="fas fa-users text-white"></i>
                                                </div>
                                                <div>
                                                    <h6 className="mb-0 fw-bold">Kolaborasi</h6>
                                                    <small className="text-muted">Diskusi Real-time</small>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom Accent Line */}
                                <div style={{
                                    width: '100%',
                                    height: '4px',
                                    background: 'linear-gradient(90deg, #8B5CF6, #EC4899)',
                                    borderRadius: '0 0 24px 24px',
                                    marginTop: '20px',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        position: 'absolute',
                                        top: '0',
                                        left: '-100%',
                                        width: '100%',
                                        height: '100%',
                                        background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent)',
                                        animation: 'shimmer 3s infinite'
                                    }} />
                                </div>
                            </div>

                            {/* Decorative Elements */}
                            <div style={{
                                position: 'absolute',
                                bottom: '-20px',
                                left: '-30px',
                                width: '100px',
                                height: '100px',
                                background: 'rgba(139, 92, 246, 0.08)',
                                borderRadius: '30px',
                                transform: 'rotate(45deg)',
                                zIndex: -1
                            }} />
                            
                            <div style={{
                                position: 'absolute',
                                top: '-20px',
                                right: '-20px',
                                width: '80px',
                                height: '80px',
                                background: 'rgba(236, 72, 153, 0.08)',
                                borderRadius: '20px',
                                transform: 'rotate(-15deg)',
                                zIndex: -1
                            }} />
                        </div>
                    </div>

                </div>
            </div>

            {/* Scroll Indicator */}
            <div style={{
                position: 'absolute',
                bottom: '30px',
                left: '50%',
                transform: 'translateX(-50%)',
                textAlign: 'center',
                zIndex: 1
            }}>
                <div style={{
                    width: '30px',
                    height: '50px',
                    border: '2px solid rgba(128,0,128,0.2)',
                    borderRadius: '15px',
                    margin: '0 auto 10px',
                    position: 'relative'
                }}>
                    <div style={{
                        width: '6px',
                        height: '12px',
                        background: 'linear-gradient(180deg, #8B5CF6, #EC4899)',
                        borderRadius: '3px',
                        position: 'absolute',
                        top: '8px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        animation: 'scroll 2s infinite'
                    }} />
                </div>
                <small className="text-muted">Scroll untuk menjelajahi</small>
            </div>

            {/* CSS Animation */}
            <style jsx>{`
                @keyframes scroll {
                    0%, 100% { transform: translateX(-50%) translateY(0); opacity: 1; }
                    50% { transform: translateX(-50%) translateY(10px); opacity: 0.5; }
                }
                
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(200%); }
                }
                
                .text-gradient {
                    background: linear-gradient(135deg, #8B5CF6, #EC4899);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                
                .btn-purple {
                    background: linear-gradient(135deg, #8B5CF6, #EC4899);
                    border: none;
                    color: white;
                    transition: all 0.3s ease;
                }
                
                .btn-purple:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 15px 30px rgba(139, 92, 246, 0.4) !important;
                }
                
                .btn-outline-purple {
                    border: 2px solid #8B5CF6;
                    color: #8B5CF6;
                    transition: all 0.3s ease;
                }
                
                .btn-outline-purple:hover {
                    background: rgba(139, 92, 246, 0.1);
                    transform: translateY(-2px);
                    boxShadow: 0 5px 15px rgba(139, 92, 246, 0.2);
                }
                
                .bg-purple-light {
                    background: rgba(139, 92, 246, 0.1) !important;
                }
                
                /* Hover effect for hero card */
                .position-relative:hover {
                    transform: perspective(1000px) rotateY(-5deg) translateY(-5px) !important;
                    box-shadow: 0 30px 80px rgba(128,0,128,0.2), 0 8px 30px rgba(0,0,0,0.1) !important;
                }
                
                /* Responsive adjustments */
                @media (max-width: 992px) {
                    .position-relative {
                        transform: none !important;
                    }
                    
                    .position-relative:hover {
                        transform: translateY(-5px) !important;
                    }
                }
                
                @media (max-width: 768px) {
                    header {
                        padding-top: 120px;
                        padding-bottom: 60px;
                        min-height: auto;
                    }
                    
                    h1 {
                        font-size: 2.5rem !important;
                    }
                    
                    .hero-image-card {
                        margin-top: 40px;
                    }
                }
                
                @media (max-width: 576px) {
                    h1 {
                        font-size: 2rem !important;
                    }
                    
                    .btn-lg {
                        padding: 12px 20px !important;
                    }
                    
                    .hero-image-container {
                        height: 250px !important;
                    }
                }
            `}</style>
        </header>
    );
}