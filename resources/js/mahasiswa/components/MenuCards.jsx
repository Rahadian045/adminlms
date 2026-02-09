import { useState, useEffect } from "react";

export default function MenuCards({ dashboardData }) {
    // Inisialisasi dengan data dari props
    const [statsData, setStatsData] = useState([
        {
            icon: "fa-book",
            title: "Mata Kuliah",
            value: dashboardData?.stats?.totalMataKuliah || 0,
            color: "purple"
        },
        {
            icon: "fa-tasks",
            title: "Tugas Aktif",
            value: (dashboardData?.stats?.totalTugas - dashboardData?.stats?.totalTugasDikerjakan) || 0,
            color: "warning"
        },
        {
            icon: "fa-user-check",
            title: "Presensi",
            value: dashboardData?.stats?.totalPresensi || 0,
            color: "success"
        },
        {
            icon: "fa-trophy",
            title: "Progress",
            value: dashboardData?.stats?.totalProgress || 0,
            suffix: "%",
            color: "info"
        }
    ]);

    // State untuk animasi
    const [stats, setStats] = useState(
        statsData.map(item => ({ ...item, display: 0 }))
    );

    // Update ketika dashboardData berubah
    useEffect(() => {
        if (dashboardData?.stats) {
            const stats = dashboardData.stats;
            setStatsData([
                {
                    icon: "fa-book",
                    title: "Mata Kuliah",
                    value: stats.totalMataKuliah || 0,
                    color: "purple"
                },
                {
                    icon: "fa-tasks",
                    title: "Tugas Aktif",
                    value: (stats.totalTugas - stats.totalTugasDikerjakan) || 0,
                    color: "warning"
                },
                {
                    icon: "fa-user-check",
                    title: "Presensi",
                    value: stats.totalPresensi || 0,
                    color: "success"
                },
                {
                    icon: "fa-trophy",
                    title: "Progress",
                    value: stats.totalProgress || 0,
                    suffix: "%",
                    color: "info"
                }
            ]);
        }
    }, [dashboardData]);

    // Update stats display ketika statsData berubah
    useEffect(() => {
        setStats(statsData.map(item => ({ ...item, display: 0 })));
    }, [statsData]);

    // Animasi counter
    useEffect(() => {
        const interval = setInterval(() => {
            setStats(prev =>
                prev.map(item => {
                    if (item.display < item.value) {
                        const step = Math.max(1, Math.ceil(item.value / 50));
                        return { ...item, display: Math.min(item.display + step, item.value) };
                    }
                    return item;
                })
            );
        }, 40);

        return () => clearInterval(interval);
    }, [statsData]);

    // Quick action handlers
    const handleQuickAction = (action) => {
        switch(action) {
            case 'mata-kuliah':
                window.location.href = '/mahasiswa/mata-kuliah';
                break;
            case 'tugas':
                window.location.href = '/mahasiswa/tugas';
                break;
            case 'diskusi':
                window.location.href = '/mahasiswa/diskusi';
                break;
        }
    };

    return (
        <section className="menu-cards-section" style={{ padding: "80px 0 70px", background: "#f8f9fa" }}>
            <div className="container">

                {/* HEADER */}
                <div className="mb-5 text-center">
                    <h3 className="fw-bold mk-title-gradient mb-1">
                        Ringkasan Akademik
                    </h3>
                    <p className="text-muted mb-0">
                        Pantau aktivitas akademik dan pembelajaran Anda secara real-time
                    </p>
                </div>

                {/* STAT CARDS */}
                <div className="row g-4 mb-5">
                    {stats.map((item, i) => (
                        <div key={i} className="col-md-6 col-lg-3">
                            <div
                                className="card border-0 rounded-4 p-4 h-100 mk-stat-card"
                                role="button"
                                onClick={() => {
                                    if (i === 0) handleQuickAction('mata-kuliah');
                                    if (i === 1) handleQuickAction('tugas');
                                }}
                            >
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <div
                                        className={`mk-icon-box bg-${item.color}`}
                                    >
                                        <i
                                            className={`fas ${item.icon} text-white`}
                                        ></i>
                                    </div>

                                    <i className="fas fa-arrow-right text-muted small"></i>
                                </div>

                                <h3 className="fw-bold mb-0">
                                    {item.display}
                                    {item.suffix || ""}
                                </h3>
                                <small className="text-muted">
                                    {item.title}
                                </small>
                            </div>
                        </div>
                    ))}
                </div>

                {/* QUICK ACTION */}
                <div className="row g-4">
                    {[
                        {
                            icon: "fa-book-open",
                            title: "Mata Kuliah Aktif",
                            desc: "Lihat materi & modul perkuliahan terbaru",
                            action: "mata-kuliah"
                        },
                        {
                            icon: "fa-clock",
                            title: "Deadline Tugas",
                            desc: "Pantau tugas dengan tenggat terdekat",
                            action: "tugas"
                        },
                        {
                            icon: "fa-comments",
                            title: "Diskusi Terbaru",
                            desc: "Ikuti diskusi aktif di kelas Anda",
                            action: "diskusi"
                        }
                    ].map((item, i) => (
                        <div key={i} className="col-lg-4">
                            <div
                                className="card border-0 shadow-sm rounded-4 p-4 h-100 mk-action-card"
                                role="button"
                                onClick={() => handleQuickAction(item.action)}
                            >
                                <div className="mk-action-icon mb-3">
                                    <i className={`fas ${item.icon} fa-lg`}></i>
                                </div>
                                <h6 className="fw-semibold mb-1">
                                    {item.title}
                                </h6>
                                <p className="text-muted mb-0 small">
                                    {item.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

            </div>

            {/* STYLE */}
            <style jsx>{`
                .menu-cards-section {
                    background: linear-gradient(to bottom, #f5f3ff 0%, #f8f9fa 100%);
                }
                
                .mk-title-gradient {
                    font-size: 2rem;
                    background: linear-gradient(90deg, #4c1d95 0%, #7c3aed 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                
                .mk-stat-card {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    box-shadow: 0 8px 24px rgba(147, 51, 234, 0.08);
                    background: linear-gradient(145deg, #ffffff 0%, #fefeff 100%);
                    border: 1px solid rgba(147, 51, 234, 0.1);
                    cursor: pointer;
                }

                .mk-stat-card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 16px 32px rgba(147, 51, 234, 0.15);
                    border-color: rgba(147, 51, 234, 0.2);
                }

                .mk-icon-box {
                    width: 56px;
                    height: 56px;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 22px;
                    transition: all 0.3s ease;
                }
                
                .mk-stat-card:hover .mk-icon-box {
                    transform: scale(1.1);
                }

                .bg-purple {
                    background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
                }
                
                .bg-warning {
                    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
                }
                
                .bg-success {
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                }
                
                .bg-info {
                    background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
                }

                .mk-action-card {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    background: white;
                    border: 1px solid rgba(147, 51, 234, 0.1);
                    cursor: pointer;
                }

                .mk-action-card:hover {
                    transform: translateY(-6px);
                    box-shadow: 0 12px 28px rgba(147, 51, 234, 0.15);
                    border-color: rgba(147, 51, 234, 0.2);
                }
                
                .mk-action-icon {
                    width: 60px;
                    height: 60px;
                    border-radius: 16px;
                    background: linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(124, 58, 237, 0.05) 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #7c3aed;
                    font-size: 24px;
                    transition: all 0.3s ease;
                }
                
                .mk-action-card:hover .mk-action-icon {
                    background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
                    color: white;
                    transform: scale(1.1);
                }
                
                /* Stat card hover effects per color */
                .mk-stat-card:hover .bg-purple {
                    box-shadow: 0 8px 20px rgba(124, 58, 237, 0.3);
                }
                
                .mk-stat-card:hover .bg-warning {
                    box-shadow: 0 8px 20px rgba(245, 158, 11, 0.3);
                }
                
                .mk-stat-card:hover .bg-success {
                    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
                }
                
                .mk-stat-card:hover .bg-info {
                                    box-shadow: 0 8px 20px rgba(14, 165, 233, 0.3);
                }
                
                /* Responsive */
                @media (max-width: 768px) {
                    .menu-cards-section {
                        padding: 60px 0 50px;
                    }
                    
                    .mk-title-gradient {
                        font-size: 1.75rem;
                    }
                    
                    .mk-stat-card, .mk-action-card {
                        padding: 1.5rem;
                    }
                    
                    .mk-icon-box {
                        width: 48px;
                        height: 48px;
                        font-size: 20px;
                    }
                }
                
                @media (max-width: 576px) {
                    .menu-cards-section {
                        padding: 40px 0 30px;
                    }
                }
            `}</style>
        </section>
    );
}