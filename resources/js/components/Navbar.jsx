export default function Navbar() {
    return (
        <nav className="navbar navbar-expand-lg fixed-top">
            <div className="navbar-container">
                {/* Container utama dengan efek glass putih transparan */}
                <div className="navbar-glass-container">
                    {/* Logo dan Brand */}
                    <div className="navbar-brand-section">
                        <a className="navbar-brand-link" href="/">
                            <div className="logo-wrapper">
                                <img
                                    src="/images/logo.png"
                                    alt="LMS FKIP Logo"
                                    className="navbar-logo"
                                />
                                <div className="brand-text-container">
                                    <span className="brand-main">LMS FKIP</span>
                                    <span className="brand-sub">Fakultas Keguruan dan Ilmu Pendidikan</span>
                                </div>
                            </div>
                        </a>
                    </div>

                    {/* Tombol toggle mobile */}
                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarMainMenu"
                        aria-controls="navbarMainMenu"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon">
                            <i className="fas fa-bars"></i>
                        </span>
                    </button>

                    {/* Menu utama */}
                    <div className="collapse navbar-collapse" id="navbarMainMenu">
                        <ul className="navbar-nav ms-auto align-items-lg-center">
                            <li className="nav-item">
                                <a className="nav-link active" href="/">
                                    <div className="nav-icon">
                                        <i className="fas fa-home"></i>
                                    </div>
                                    <span className="nav-text">Utama</span>
                                </a>
                            </li>
                            <li className="nav-item">
                                <a className="nav-link" href="/about">
                                    <div className="nav-icon">
                                        <i className="fas fa-info-circle"></i>
                                    </div>
                                    <span className="nav-text">Tentang</span>
                                </a>
                            </li>
                            <li className="nav-item">
                                <a className="nav-link" href="/guide">
                                    <div className="nav-icon">
                                        <i className="fas fa-book"></i>
                                    </div>
                                    <span className="nav-text">Panduan</span>
                                </a>
                            </li>
                            
                            {/* User Profile/Login */}
                            <li className="nav-item user-section">
                                <div className="user-profile">
                                    <a href="/login" className="login-btn">
                                        <i className="fas fa-sign-in-alt"></i>
                                        <span>Login</span>
                                    </a>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            <style jsx>{`
                /* NAVBAR CONTAINER */
                .navbar {
                    padding: 0;
                    height: 70px;
                    background: transparent;
                    box-shadow: none;
                    z-index: 1030;
                }
                
                .navbar-container {
                    padding: 0;
                    margin: 0;
                    width: 100%;
                }
                
                /* GLASS EFFECT CONTAINER - PUTIH TRANSPARAN (LIKE SCREENSHOT) */
                .navbar-glass-container {
                    background: rgba(255, 255, 255, 0.92);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
                    padding: 0 1.5rem;
                    height: 70px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    position: relative;
                    box-shadow: 
                        0 4px 20px rgba(0, 0, 0, 0.06),
                        0 1px 0 rgba(255, 255, 255, 0.8);
                }
                
                /* BRAND SECTION - DIPERBAIKI UNTUK FULL TEXT */
                .navbar-brand-section {
                    flex: 0 0 auto;
                    min-width: 0; /* Penting untuk ellipsis */
                }
                
                .navbar-brand-link {
                    text-decoration: none;
                    display: flex;
                    align-items: center;
                    transition: transform 0.3s ease;
                }
                
                .navbar-brand-link:hover {
                    transform: translateY(-1px);
                }
                
                .logo-wrapper {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    position: relative;
                    min-width: 0; /* Penting untuk ellipsis */
                }
                
                .navbar-logo {
                    width: 40px;
                    height: 40px;
                    object-fit: contain;
                    filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.15));
                    transition: all 0.3s ease;
                    flex-shrink: 0;
                }
                
                .logo-wrapper:hover .navbar-logo {
                    transform: scale(1.05);
                }
                
                .brand-text-container {
                    display: flex;
                    flex-direction: column;
                    line-height: 1.2;
                    position: relative;
                    padding-left: 0.5rem;
                    min-width: 0; /* Penting untuk ellipsis */
                    flex: 1;
                }
                
                .brand-text-container::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 2px;
                    height: 70%;
                    background: linear-gradient(to bottom, 
                        rgba(111, 66, 193, 0.8), 
                        rgba(123, 44, 191, 0.8));
                    border-radius: 1px;
                }
                
                .brand-main {
                    color: #2d3748;
                    font-size: 1.1rem;
                    font-weight: 700;
                    letter-spacing: -0.3px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                
                .brand-sub {
                    color: #718096;
                    font-size: 0.7rem;
                    font-weight: 400;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    margin-top: 2px;
                    max-width: 220px; /* Lebih lebar dari sebelumnya */
                }
                
                /* TOGGLER BUTTON */
                .navbar-toggler {
                    background: rgba(111, 66, 193, 0.1);
                    border: 1px solid rgba(111, 66, 193, 0.2);
                    border-radius: 8px;
                    padding: 0.5rem 0.75rem;
                    color: #6f42c1;
                    display: none;
                    transition: all 0.3s ease;
                    flex-shrink: 0;
                }
                
                .navbar-toggler:hover {
                    background: rgba(111, 66, 193, 0.15);
                    border-color: rgba(111, 66, 193, 0.3);
                }
                
                .navbar-toggler-icon {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .navbar-toggler i {
                    font-size: 1.1rem;
                }
                
                /* NAV MENU - DIKOMPRESI AGAR MUAT */
                .navbar-nav {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin: 0;
                    padding: 0;
                    flex-wrap: nowrap;
                }
                
                .nav-item {
                    list-style: none;
                    flex-shrink: 0;
                }
                
                .nav-link {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    text-decoration: none;
                    padding: 0.6rem 1rem;
                    border-radius: 10px;
                    transition: all 0.3s ease;
                    position: relative;
                    overflow: hidden;
                    flex-shrink: 0;
                }
                
                .nav-link::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(135deg, 
                        rgba(111, 66, 193, 0) 0%, 
                        rgba(111, 66, 193, 0.05) 100%);
                    opacity: 0;
                    transition: opacity 0.3s ease;
                }
                
                .nav-link:hover {
                    background: rgba(111, 66, 193, 0.08);
                    transform: translateY(-2px);
                }
                
                .nav-link:hover::before {
                    opacity: 1;
                }
                
                .nav-link.active {
                    background: rgba(111, 66, 193, 0.12);
                    border: 1px solid rgba(111, 66, 193, 0.2);
                    box-shadow: 0 4px 12px rgba(111, 66, 193, 0.15);
                }
                
                .nav-link.active::after {
                    content: '';
                    position: absolute;
                    bottom: -4px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 6px;
                    height: 6px;
                    background: #6f42c1;
                    border-radius: 50%;
                    box-shadow: 0 0 10px rgba(111, 66, 193, 0.5);
                }
                
                .nav-icon {
                    width: 32px;
                    height: 32px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(111, 66, 193, 0.1);
                    border-radius: 8px;
                    font-size: 0.9rem;
                    color: #6f42c1;
                    transition: all 0.3s ease;
                    position: relative;
                    z-index: 1;
                    flex-shrink: 0;
                }
                
                .nav-link:hover .nav-icon {
                    background: rgba(111, 66, 193, 0.2);
                    transform: scale(1.1);
                    box-shadow: 0 4px 12px rgba(111, 66, 193, 0.15);
                }
                
                .nav-link.active .nav-icon {
                    background: rgba(111, 66, 193, 0.25);
                    box-shadow: 0 4px 12px rgba(111, 66, 193, 0.2);
                }
                
                .nav-text {
                    color: #2d3748;
                    font-weight: 500;
                    font-size: 0.85rem;
                    white-space: nowrap;
                    position: relative;
                    z-index: 1;
                }
                
                .nav-link.active .nav-text {
                    color: #6f42c1;
                    font-weight: 600;
                }
                
                /* USER SECTION - DIKOMPRESI */
                .user-section {
                    margin-left: 0.5rem;
                    flex-shrink: 0;
                }
                
                .user-profile {
                    display: flex;
                    align-items: center;
                }
                
                .login-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: linear-gradient(135deg, 
                        rgba(111, 66, 193, 0.9) 0%, 
                        rgba(123, 44, 191, 0.9) 100%);
                    color: white;
                    padding: 0.5rem 1.25rem;
                    border-radius: 8px;
                    text-decoration: none;
                    font-weight: 600;
                    font-size: 0.85rem;
                    transition: all 0.3s ease;
                    border: 1px solid rgba(111, 66, 193, 0.3);
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 4px 15px rgba(111, 66, 193, 0.2);
                    white-space: nowrap;
                }
                
                .login-btn::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, 
                        transparent, 
                        rgba(255, 255, 255, 0.2), 
                        transparent);
                    transition: left 0.6s ease;
                }
                
                .login-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 
                        0 6px 20px rgba(111, 66, 193, 0.3),
                        0 0 20px rgba(123, 44, 191, 0.2);
                    text-decoration: none;
                    color: white;
                }
                
                .login-btn:hover::before {
                    left: 100%;
                }
                
                .login-btn i {
                    font-size: 0.8rem;
                }
                
                /* RESPONSIVE */
                @media (max-width: 1200px) {
                    .brand-sub {
                        max-width: 200px;
                    }
                }
                
                @media (max-width: 992px) {
                    .navbar-glass-container {
                        padding: 0 1.5rem;
                    }
                    
                    .navbar-toggler {
                        display: block;
                    }
                    
                    .brand-sub {
                        max-width: 180px;
                    }
                    
                    #navbarMainMenu {
                        position: absolute;
                        top: 70px;
                        left: 0;
                        right: 0;
                        background: rgba(255, 255, 255, 0.98);
                        backdrop-filter: blur(25px);
                        -webkit-backdrop-filter: blur(25px);
                        border-top: 1px solid rgba(0, 0, 0, 0.08);
                        padding: 1.5rem;
                        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
                        border-radius: 0 0 20px 20px;
                        border: 1px solid rgba(0, 0, 0, 0.05);
                    }
                    
                    .navbar-nav {
                        flex-direction: column;
                        align-items: stretch;
                        gap: 0.5rem;
                    }
                    
                    .nav-link {
                        justify-content: flex-start;
                        padding: 1rem 1.5rem;
                        background: rgba(111, 66, 193, 0.03);
                        border: 1px solid rgba(111, 66, 193, 0.08);
                    }
                    
                    .nav-link:hover {
                        background: rgba(111, 66, 193, 0.08);
                    }
                    
                    .user-profile {
                        margin-top: 1rem;
                        padding-top: 1rem;
                        border-top: 1px solid rgba(111, 66, 193, 0.1);
                    }
                    
                    .login-btn {
                        width: 100%;
                        justify-content: center;
                        margin-top: 0.5rem;
                        padding: 0.75rem 1.5rem;
                    }
                }
                
                @media (max-width: 768px) {
                    .navbar-glass-container {
                        padding: 0 1rem;
                    }
                    
                    .brand-sub {
                        max-width: 150px;
                        font-size: 0.65rem;
                    }
                    
                    .brand-main {
                        font-size: 1rem;
                    }
                    
                    .nav-text {
                        font-size: 0.85rem;
                    }
                    
                    .nav-link {
                        padding: 0.85rem 1.25rem;
                    }
                }
                
                @media (max-width: 576px) {
                    .navbar-glass-container {
                        padding: 0 0.75rem;
                    }
                    
                    .brand-sub {
                        display: none; /* Sembunyikan di mobile sangat kecil */
                    }
                    
                    .navbar-logo {
                        width: 36px;
                        height: 36px;
                    }
                    
                    .brand-main {
                        font-size: 0.95rem;
                    }
                    
                    .brand-text-container::before {
                        height: 60%;
                    }
                    
                    .nav-icon {
                        width: 30px;
                        height: 30px;
                        font-size: 0.85rem;
                    }
                }
                
                /* ANIMATIONS */
                @keyframes fadeInDown {
                    from {
                        opacity: 0;
                        transform: translateY(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                .navbar-glass-container {
                    animation: fadeInDown 0.5s ease;
                }
                
                /* OPTIMASI SPASI DENGAN FLEXIBLE WIDTH */
                .navbar-brand-section {
                    flex: 0 1 auto; /* Bisa menyusut tapi bisa tumbuh */
                }
                
                .navbar-nav {
                    flex: 0 0 auto; /* Tidak menyusut, ukuran sesuai konten */
                }
            `}</style>
        </nav>
    );
}