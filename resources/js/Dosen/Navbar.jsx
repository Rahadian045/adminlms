import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";

export default function Navbar() {
    
    const [open, setOpen] = useState(false);
    const [showUjianMenu, setShowUjianMenu] = useState(false);
    const [active, setActive] = useState(window.location.pathname);

    // Update active state when route changes
    useEffect(() => {
        const handleRouteChange = () => {
            setActive(window.location.pathname);
        };
        
        window.addEventListener('popstate', handleRouteChange);
        return () => window.removeEventListener('popstate', handleRouteChange);
    }, []);

    const menu = [
        { label: "Dashboard", icon: "fa-home", link: "/dosen/dashboard" },
        { label: "Data Mahasiswa", icon: "fa-users", link: "/dosen/mahasiswa" },
        { label: "Kelas", icon: "fa-chalkboard", link: "/dosen/kelas" },
        { label: "Presensi", icon: "fa-calendar-check", link: "/dosen/presensi" },
        { label: "Tugas", icon: "fa-tasks", link: "/dosen/tugas" },
        { label: "Penilaian Tugas", icon: "fa-check-circle", link: "/dosen/rekap-penilaian" },
        { label: "Materi", icon: "fa-book", link: "/dosen/materi" },
        { 
            label: "Ujian", 
            icon: "fa-file-alt", 
            link: "#",
            badge: "Coming Soon",
            submenu: [
                { label: "UTS", icon: "fa-pencil-alt", link: "#" },
                { label: "UAS", icon: "fa-file-signature", link: "#" }
            ]
        },
        { 
            label: "Aktifitas Mahasiswa", 
            icon: "fa-chart-line", 
            link: "#",
            badge: "Coming Soon"
        },
         { 
            label: "RPS", 
            icon: "fa-book", 
            link: "#",
            badge: "Coming Soon"
        },
        { 
            label: "Akses Data", 
            icon: "fa-database", 
            link: "#",
            badge: "Coming Soon"
        },
    ];

    /* ================= LOGOUT ================= */
/* ================= LOGOUT ================= */
const handleLogout = () => {
    Swal.fire({
        title: "Logout?",
        text: "Anda akan keluar dari akun dosen",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#7b2cbf",
        cancelButtonColor: "#d33",
        confirmButtonText: "Ya, Logout",
        cancelButtonText: "Batal",
    }).then((result) => {
        if (result.isConfirmed) {
            // Tampilkan loading
            Swal.fire({
                title: "Memproses logout...",
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            // Kirim request logout
            fetch("/dosen/logout", {
                method: "POST",
                headers: {
                    "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "",
                    "Accept": "application/json",
                    "Content-Type": "application/json",
                },
                credentials: "same-origin",
            })
            .then(async (response) => {
                Swal.close();
                
                if (response.ok) {
                    try {
                        const data = await response.json();
                        
                        // Tampilkan success message
                        Swal.fire({
                            icon: "success",
                            title: "Logout Berhasil",
                            timer: 1200,
                            showConfirmButton: false,
                        }).then(() => {
                            // Redirect ke /login/dosen (bukan /dosen/login)
                            window.location.href = "/login/dosen";
                        });
                        
                    } catch (error) {
                        // Jika response bukan JSON, redirect langsung
                        window.location.href = "/login/dosen";
                    }
                } else {
                    // Jika response error, redirect manual
                    throw new Error('Logout failed');
                }
            })
            .catch((error) => {
                console.error('Logout error:', error);
                Swal.close();
                
                // Fallback: Redirect langsung ke login page
                Swal.fire({
                    icon: "info",
                    title: "Redirect ke halaman login",
                    timer: 1000,
                    showConfirmButton: false,
                }).then(() => {
                    window.location.href = "/login/dosen";
                });
            });
        }
    });
};
    /* ================= HANDLE MENU CLICK ================= */
    const handleMenuClick = (item, e) => {
        // Jika menu memiliki badge "Coming Soon" atau adalah submenu
        if (item.badge === "Coming Soon" || item.link === "#") {
            e.preventDefault();
            
            let message = "";
            let title = "";
            
            if (item.label === "Ujian") {
                title = "Fitur Ujian";
                message = "Fitur Ujian (UTS & UAS) sedang dalam tahap pengembangan dan akan segera hadir.";
            } else if (item.label === "Aktifitas Mahasiswa") {
                title = "Aktifitas Mahasiswa";
                message = "Fitur untuk memantau aktifitas mahasiswa sedang dalam tahap pengembangan.";
            } else if (item.label === "Akses Data") {
                title = "Akses Data";
                message = "Fitur manajemen akses data sedang dalam tahap pengembangan.";
            }  else if (item.label === "RPS") {
                title = "RPS";
                message = "Fitur RPS sedang dalam tahap pengembangan.";}
            else if (item.label === "UTS" || item.label === "UAS") {
                title = `Fitur ${item.label}`;
                message = `Fitur ujian ${item.label} akan segera hadir dalam versi berikutnya.`;
            }
            
            Swal.fire({
                title: title,
                text: message,
                icon: "info",
                confirmButtonColor: "#7b2cbf",
                confirmButtonText: "Mengerti",
                showCancelButton: false
            });
            
            return false;
        }
        
        // Jika menu memiliki submenu (Ujian)
        if (item.submenu) {
            e.preventDefault();
            setShowUjianMenu(!showUjianMenu);
            return false;
        }
        
        return true;
    };

    return (
        <>
            {/* NAVBAR */}
            <nav className="navbar navbar-dark bg-purple px-4" style={styles.navbar}>
                <button
                    className="btn btn-light d-lg-none"
                    onClick={() => setOpen(!open)}
                    style={styles.menuButton}
                >
                    ☰
                </button>

                <span className="navbar-brand fw-bold" style={styles.brand}>
                    <i className="fas fa-graduation-cap me-2"></i>
                    LMS FKIP
                </span>

                <div className="ms-auto d-flex align-items-center gap-3">
                    {/* NOTIFICATION BELL */}
                    <div className="position-relative">
                        <i className="fas fa-bell text-white fs-5 cursor-pointer" style={styles.bellIcon}>
                            <span className="badge bg-danger position-absolute top-0 start-100 translate-middle rounded-pill" 
                                  style={styles.badge}>
                               V1
                            </span>
                        </i>
                    </div>

                    {/* LOGOUT BUTTON (SIMPLE) */}
                    <button
                        onClick={handleLogout}
                        className="btn btn-sm btn-outline-light"
                        title="Logout"
                        style={styles.logoutButton}
                    >
                        <i className="fas fa-sign-out-alt me-1"></i>
                        Logout
                    </button>
                </div>
            </nav>

            {/* SIDEBAR */}
            <aside className={`sidebar ${open ? "show" : ""}`} style={styles.sidebar}>
                <ul className="nav flex-column p-3" style={styles.sidebarList}>
                    {menu.map((item, index) => (
                        <li className="nav-item" key={index} style={styles.navItem}>
                            <a
                                href={item.link}
                                className={`nav-link ${active.startsWith(item.link) && item.link !== "#" ? "active" : ""}`}
                                style={active.startsWith(item.link) && item.link !== "#" ? styles.navLinkActive : styles.navLink}
                                onClick={(e) => {
                                    handleMenuClick(item, e);
                                    if (window.innerWidth < 992 && item.link !== "#") {
                                        setOpen(false);
                                    }
                                }}
                            >
                                <i className={`fas ${item.icon} me-2`}></i>
                                <span className="flex-grow-1">{item.label}</span>
                                {item.badge && (
                                    <span className="badge bg-warning text-dark ms-2" style={styles.menuBadge}>
                                        {item.badge}
                                    </span>
                                )}
                                {item.submenu && (
                                    <i className={`fas fa-chevron-${showUjianMenu && item.label === "Ujian" ? 'up' : 'down'} ms-auto`}></i>
                                )}
                            </a>
                            
                            {/* SUBMENU UJIAN */}
                            {item.submenu && showUjianMenu && item.label === "Ujian" && (
                                <div className="submenu ps-4 mt-1" style={styles.submenu}>
                                    {item.submenu.map((subitem, subIndex) => (
                                        <a
                                            key={subIndex}
                                            href={subitem.link}
                                            className={`nav-link submenu-link ${active === subitem.link ? "active" : ""}`}
                                            style={active === subitem.link ? styles.submenuLinkActive : styles.submenuLink}
                                            onClick={(e) => {
                                                handleMenuClick(subitem, e);
                                                if (window.innerWidth < 992) {
                                                    setOpen(false);
                                                }
                                            }}
                                        >
                                            <i className={`fas ${subitem.icon} me-2`}></i>
                                            {subitem.label}
                                            <span className="badge bg-info ms-2" style={styles.submenuBadge}>
                                                Soon
                                            </span>
                                        </a>
                                    ))}
                                </div>
                            )}
                        </li>
                    ))}

                    {/* LOGOUT DI SIDEBAR (for mobile) */}
                    <li className="nav-item mt-3 d-lg-none" style={styles.mobileLogoutItem}>
                        <button
                            onClick={handleLogout}
                            className="nav-link text-danger border-0 bg-transparent w-100 text-start"
                            style={styles.mobileLogoutButton}
                        >
                            <i className="fas fa-power-off me-2"></i>
                            Logout
                        </button>
                    </li>
                </ul>
            </aside>

            {/* OVERLAY FOR MOBILE */}
            {open && (
                <div 
                    className="sidebar-overlay"
                    style={styles.overlay}
                    onClick={() => {
                        setOpen(false);
                        setShowUjianMenu(false);
                    }}
                ></div>
            )}

            <style jsx>{`
                @media (min-width: 992px) {
                    .sidebar-overlay {
                        display: none !important;
                    }
                    .navbar .d-lg-none {
                        display: none !important;
                    }
                }
                .cursor-pointer {
                    cursor: pointer;
                }
                .sidebar {
                    transform: translateX(-100%);
                    transition: transform 0.3s ease;
                }
                .sidebar.show {
                    transform: translateX(0);
                }
                @media (min-width: 992px) {
                    .sidebar {
                        transform: translateX(0);
                    }
                }
                @keyframes slideDown {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                        max-height: 0;
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                        max-height: 200px;
                    }
                }
            `}</style>
        </>
    );
}

// CSS inline styles untuk menghindari konflik
const styles = {
    navbar: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '56px',
        zIndex: 1000, // ⬅️ KURANGI DARI 1100 KE 1000
        backgroundColor: '#7b2cbf',
        background: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,.12) 1px, transparent 0), linear-gradient(135deg, #7b2cbf, #b8a1ea)',
        backgroundSize: '18px 18px, cover',
        boxShadow: '0 6px 18px rgba(111,45,189,.25)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 1rem'
    },
    menuButton: {
        padding: '6px 12px',
        marginRight: '10px'
    },
    brand: {
        fontSize: '1.2rem',
        color: '#fff'
    },
    bellIcon: {
        position: 'relative',
        cursor: 'pointer'
    },
    badge: {
        fontSize: '0.6rem',
        padding: '0.2rem 0.4rem',
        minWidth: '20px'
    },
    logoutButton: {
        padding: '5px 12px',
        fontSize: '0.875rem'
    },
    sidebar: {
        position: 'fixed',
        top: '56px',
        left: 0,
        width: '260px',
        height: 'calc(100vh - 56px)',
        zIndex: 1000,
        backgroundColor: '#4a148c',
        background: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,.08) 1px, transparent 0), linear-gradient(180deg, #4a148c, #7b2cbf)',
        backgroundSize: '20px 20px, cover',
        overflowY: 'auto'
    },
    sidebarList: {
        margin: 0,
        padding: '1rem'
    },
    navItem: {
        marginBottom: '4px'
    },
    navLink: {
        padding: '12px 14px !important',
        marginBottom: '4px !important',
        borderRadius: '10px !important',
        display: 'flex !important',
        alignItems: 'center !important',
        gap: '10px !important',
        transition: 'all 0.2s ease !important',
        color: '#fff !important',
        textDecoration: 'none !important',
        cursor: 'pointer'
    },
    navLinkActive: {
        padding: '12px 14px !important',
        marginBottom: '4px !important',
        borderRadius: '10px !important',
        display: 'flex !important',
        alignItems: 'center !important',
        gap: '10px !important',
        transition: 'all 0.2s ease !important',
        color: '#fff !important',
        textDecoration: 'none !important',
        cursor: 'pointer',
        backgroundColor: 'rgba(255,255,255,.25) !important',
        fontWeight: '600 !important',
        boxShadow: 'inset 4px 0 0 #ffffff !important'
    },
    menuBadge: {
        fontSize: '0.65rem',
        padding: '0.25rem 0.5rem'
    },
    submenu: {
        animation: 'slideDown 0.3s ease',
        overflow: 'hidden',
        marginLeft: '1rem',
        paddingLeft: '1rem',
        borderLeft: '2px solid rgba(255, 255, 255, 0.1)'
    },
    submenuLink: {
        padding: '10px 14px !important',
        marginBottom: '2px !important',
        backgroundColor: 'rgba(255,255,255,0.05) !important',
        fontSize: '0.9rem',
        borderLeft: '2px solid transparent',
        color: '#fff !important',
        textDecoration: 'none !important',
        display: 'flex',
        alignItems: 'center',
        borderRadius: '8px'
    },
    submenuLinkActive: {
        padding: '10px 14px !important',
        marginBottom: '2px !important',
        backgroundColor: 'rgba(255,255,255,0.1) !important',
        fontSize: '0.9rem',
        borderLeft: '2px solid #ffd700',
        color: '#fff !important',
        textDecoration: 'none !important',
        display: 'flex',
        alignItems: 'center',
        borderRadius: '8px'
    },
    submenuBadge: {
        fontSize: '0.6rem',
        padding: '0.2rem 0.4rem',
        marginLeft: '0.5rem'
    },
    mobileLogoutItem: {
        marginTop: '1rem'
    },
    mobileLogoutButton: {
        padding: '10px 14px',
        color: '#dc3545',
        background: 'transparent',
        border: 'none',
        width: '100%',
        textAlign: 'left',
        display: 'flex',
        alignItems: 'center',
        cursor: 'pointer'
    },
    overlay: {
        position: 'fixed',
        top: '56px',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 999
    }
};