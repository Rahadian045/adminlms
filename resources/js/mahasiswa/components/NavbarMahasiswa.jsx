import { useEffect, useState, useRef } from "react";
import Swal from "sweetalert2";
import axios from "axios";

const notifSound = new Audio("/sound/notif.mp3");

export default function NavbarMahasiswa() {
    const path = window.location.pathname;
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
    
    // State untuk notifikasi
    const [systemNotifications, setSystemNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [chatNotifications, setChatNotifications] = useState([]);
    const [chatCount, setChatCount] = useState(0);

    // State untuk auto-refresh
    const [lastUpdate, setLastUpdate] = useState(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    
    // Ref untuk interval
    const refreshIntervalRef = useRef(null);
    const isMountedRef = useRef(true);

    const user = window.authUser;
    const role = user?.role;

    const dashboardUrl = "/mahasiswa";

    const profilePhoto = user?.foto
        ? `/storage/${user.foto}`
        : "/images/default-avatar.png";

    // Fungsi untuk mengecek apakah path aktif
    const isActive = (p) => path === p;
    const isGroupActive = (paths) => {
        return paths.some(p => path.startsWith(p));
    };

    // 🔥 FUNGSI DECODE DATA NOTIFIKASI
    const decodeNotificationData = (notification) => {
        try {
            // Jika data adalah string, parse JSON
            if (typeof notification.data === 'string') {
                // Decode Unicode emoji
                let decodedString = notification.data;
                // Handle unicode emoji seperti ud83dudcc4
                decodedString = decodedString.replace(/u([0-9a-fA-F]{4})/g, (match, hex) => {
                    return String.fromCharCode(parseInt(hex, 16));
                });
                return JSON.parse(decodedString);
            }
            // Jika sudah object, langsung return
            return notification.data || {};
        } catch (error) {
            console.error('❌ Error decoding notification:', error);
            console.log('📄 Raw data:', notification.data);
            return {};
        }
    };

    // 🔥 FUNGSI BARU: Untuk mendapatkan deskripsi detail notifikasi
    const getNotificationDetail = (notification) => {
        const decodedData = decodeNotificationData(notification);
        const data = decodedData?.data || decodedData || {};
        const type = data.type || decodedData.type || 'general';
        
        console.log('🔍 Decoded notification:', { decodedData, data, type });
        
        let icon = 'fas fa-bell';
        let color = '#7b2cbf';
        let label = 'Notifikasi';
        let detail = data.message || decodedData.message || '';
        let actionUrl = data.url || decodedData.url || '#';
        
        switch(type) {
            case 'tugas_baru':
            case 'tugas':
                icon = 'fas fa-tasks';
                color = '#f39c12';
                label = 'Tugas Baru';
                if (data.judul_tugas || data.title || decodedData.title) {
                    detail = `📘 ${data.judul_tugas || data.title || decodedData.title}`;
                }
                if (data.mata_kuliah || decodedData.mata_kuliah) {
                    detail += ` | ${data.mata_kuliah || decodedData.mata_kuliah}`;
                }
                if (data.deadline || decodedData.deadline) {
                    detail += ` | Deadline: ${new Date(data.deadline || decodedData.deadline).toLocaleDateString('id-ID')}`;
                }
                if (data.jenis_tugas) {
                    detail += ` (${data.jenis_tugas})`;
                }
                break;
                
            case 'materi_baru':
            case 'materi':
                icon = 'fas fa-file-alt';
                color = '#3498db';
                label = 'Materi Baru';
                if (data.judul_materi || data.title || decodedData.title) {
                    detail = `📄 ${data.judul_materi || data.title || decodedData.title}`;
                }
                if (data.mata_kuliah || decodedData.mata_kuliah) {
                    detail += ` | ${data.mata_kuliah || decodedData.mata_kuliah}`;
                }
                break;
                
            case 'video':
                icon = 'fas fa-video';
                color = '#2ecc71';
                label = 'Video Baru';
                if (data.judul_video || data.title || decodedData.title) {
                    detail = `🎬 ${data.judul_video || data.title || decodedData.title}`;
                }
                break;
                
            case 'pengumuman':
                icon = 'fas fa-bullhorn';
                color = '#e74c3c';
                label = 'Pengumuman';
                break;
                
            case 'presensi':
                icon = 'fas fa-calendar-check';
                color = '#1abc9c';
                label = 'Presensi';
                break;
        }
        
        return { 
            icon, 
            color, 
            label, 
            detail, 
            actionUrl,
            rawData: data,
            decodedData: decodedData
        };
    };

    // Fungsi untuk mengambil notifikasi dari API
    const fetchNotifications = async (silent = false) => {
        if (!silent) setIsRefreshing(true);
        
        try {
            console.log('📡 Fetching notifications from API...');
            const response = await axios.get('/api/notifications', {
                headers: { 'X-CSRF-TOKEN': csrfToken }
            });
            
            console.log('📦 API Response:', response.data);
            
            if (response.data.success) {
                console.log('✅ Notifications loaded:', response.data.notifications?.length || 0);
                console.log('🔴 Unread count:', response.data.unread_count || 0);
                
                setSystemNotifications(response.data.notifications || []);
                setUnreadCount(response.data.unread_count || 0);
                setLastUpdate(new Date());
                
                // 🔥 LOG DETAIL NOTIFIKASI MASUK
                const notifications = response.data.notifications || [];
                if (notifications.length > 0) {
                    console.group('📊 DETAIL NOTIFIKASI YANG MASUK:');
                    notifications.forEach((notif, idx) => {
                        const decoded = decodeNotificationData(notif);
                        console.log(`#${idx + 1}: ID: ${notif.id}`);
                        console.log('   Type:', notif.type);
                        console.log('   Read at:', notif.read_at || 'BELUM DIBACA');
                        console.log('   Created at:', notif.created_at);
                        console.log('   Decoded data:', decoded);
                        console.log('   Raw data:', notif.data);
                        console.log('---');
                    });
                    console.groupEnd();
                }
            } else {
                console.error('❌ API returned error:', response.data.message);
            }
        } catch (error) {
            console.error('❌ Error fetching notifications:', error);
            console.error('📡 Error response:', error.response?.data);
            console.error('🔢 Error status:', error.response?.status);
        } finally {
            if (!silent) setIsRefreshing(false);
        }
    };

    // Fungsi untuk menandai notifikasi sebagai dibaca
    const markAsRead = async (id = null) => {
        try {
            const url = id 
                ? `/api/notifications/${id}/read`
                : '/api/notifications/mark-all-read';
            
            console.log('📝 Marking as read:', url);
            
            await axios.post(url, {}, {
                headers: { 'X-CSRF-TOKEN': csrfToken }
            });
            
            // Update state secara langsung untuk responsif
            if (id) {
                setSystemNotifications(prev => 
                    prev.map(notif => 
                        notif.id === id 
                            ? { ...notif, read_at: new Date().toISOString() }
                            : notif
                    )
                );
                setUnreadCount(prev => Math.max(0, prev - 1));
            } else {
                // Mark all as read
                setSystemNotifications(prev => 
                    prev.map(notif => ({ 
                        ...notif, 
                        read_at: notif.read_at || new Date().toISOString() 
                    }))
                );
                setUnreadCount(0);
            }
        } catch (error) {
            console.error('❌ Error marking notification as read:', error);
        }
    };

    // Format waktu
    const formatTime = (timeString, isReadTime = false) => {
        if (!timeString) return isReadTime ? 'Belum dibaca' : '';
        
        try {
            const time = new Date(timeString);
            const now = new Date();
            const diffMs = now - time;
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / 3600000);
            const diffDays = Math.floor(diffMs / 86400000);

            if (diffMins < 1) return 'Baru saja';
            if (diffMins < 60) return `${diffMins} menit lalu`;
            if (diffHours < 24) return `${diffHours} jam lalu`;
            if (diffDays < 7) return `${diffDays} hari lalu`;
            
            return time.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        } catch (e) {
            return '';
        }
    };

    // 🔥 Get icon dengan detail
    const getNotificationIcon = (notification) => {
        const { icon, color } = getNotificationDetail(notification);
        return { iconClass: icon, iconColor: color };
    };

    // 🔥 FUNGSI BARU: Tampilkan detail lengkap notifikasi
    const showNotificationDetails = (notification) => {
        const { label, color, rawData, decodedData } = getNotificationDetail(notification);
        const isUnread = !notification.read_at;
        
        // Format data untuk ditampilkan
        const detailsHtml = `
            <div style="text-align: left; max-height: 400px; overflow-y: auto; padding: 5px;">
                <div class="mb-3">
                    <strong>Status:</strong> 
                    <span class="badge ${isUnread ? 'bg-warning' : 'bg-success'} ms-2">
                        ${isUnread ? 'BELUM DIBACA' : 'SUDAH DIBACA'}
                    </span>
                </div>
                
                <div class="mb-2"><strong>Tipe Notifikasi:</strong> ${label}</div>
                
                ${decodedData.title ? `<div class="mb-2"><strong>Judul:</strong> ${decodedData.title}</div>` : ''}
                ${decodedData.message ? `<div class="mb-2"><strong>Pesan:</strong> ${decodedData.message}</div>` : ''}
                
                ${decodedData.mata_kuliah || rawData.mata_kuliah ? `
                    <div class="mb-2">
                        <strong><i class="fas fa-book me-1"></i> Mata Kuliah:</strong> 
                        ${decodedData.mata_kuliah || rawData.mata_kuliah}
                    </div>
                ` : ''}
                
                ${decodedData.kelas || rawData.kelas ? `
                    <div class="mb-2">
                        <strong><i class="fas fa-users me-1"></i> Kelas:</strong> 
                        ${decodedData.kelas || rawData.kelas}
                    </div>
                ` : ''}
                
                ${rawData.jenis_tugas ? `
                    <div class="mb-2">
                        <strong>Jenis Tugas:</strong> 
                        <span class="badge bg-warning">${rawData.jenis_tugas}</span>
                    </div>
                ` : ''}
                
                ${rawData.deadline || decodedData.deadline ? `
                    <div class="mb-2">
                        <strong><i class="fas fa-clock me-1"></i> Deadline:</strong> 
                        ${new Date(rawData.deadline || decodedData.deadline).toLocaleDateString('id-ID', { 
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </div>
                ` : ''}
                
                ${rawData.deskripsi || decodedData.deskripsi ? `
                    <div class="mb-2">
                        <strong>Deskripsi:</strong> 
                        <div style="background: #f8f9fa; padding: 8px; border-radius: 5px; margin-top: 5px; font-size: 0.9rem;">
                            ${rawData.deskripsi || decodedData.deskripsi}
                        </div>
                    </div>
                ` : ''}
                
                ${rawData.file_type ? `
                    <div class="mb-2">
                        <strong>Tipe File:</strong> 
                        <span class="badge bg-info">${rawData.file_type.toUpperCase()}</span>
                    </div>
                ` : ''}
                
                <hr style="margin: 15px 0;"/>
                
                <div class="small text-muted">
                    <div><strong><i class="fas fa-paper-plane me-1"></i> Dikirim:</strong> ${formatTime(notification.created_at)}</div>
                    ${notification.read_at ? `
                        <div><strong><i class="fas fa-eye me-1"></i> Dibaca:</strong> ${formatTime(notification.read_at, true)}</div>
                    ` : ''}
                    <div><strong><i class="fas fa-fingerprint me-1"></i> ID:</strong> ${notification.id?.substring(0, 8)}...</div>
                </div>
            </div>
        `;
        
        Swal.fire({
            title: `<span style="color: ${color}">📋 Detail ${label}</span>`,
            html: detailsHtml,
            width: 550,
            showCloseButton: true,
            showCancelButton: isUnread,
            confirmButtonText: 'Tutup',
            cancelButtonText: 'Tandai Dibaca',
            confirmButtonColor: color,
            cancelButtonColor: '#f39c12',
            didOpen: () => {
                // Scroll to top
                const popup = Swal.getPopup();
                if (popup) {
                    const content = popup.querySelector('.swal2-html-container');
                    if (content) content.scrollTop = 0;
                }
            }
        }).then((result) => {
            if (result.dismiss === Swal.DismissReason.cancel) {
                markAsRead(notification.id);
            }
        });
    };

    // Handle klik notifikasi di dropdown
    const handleNotificationClick = (notification) => {
        console.log('🖱️ Notification clicked:', notification);
        
        // Cari URL untuk redirect
        const { actionUrl, decodedData } = getNotificationDetail(notification);
        let redirectUrl = actionUrl;
        
        // Coba dapatkan URL dari berbagai sumber
        if (!redirectUrl || redirectUrl === '#') {
            redirectUrl = decodedData.url || decodedData.data?.url;
        }
        
        // Tandai sebagai dibaca jika belum
        if (!notification.read_at) {
            markAsRead(notification.id);
        }
        
        // Jika ada URL valid, redirect
        if (redirectUrl && redirectUrl !== '#') {
            console.log('🔗 Redirecting to:', redirectUrl);
            window.location.href = redirectUrl;
        } else {
            // Jika tidak ada URL, tampilkan detail
            showNotificationDetails(notification);
        }
    };

    // Fungsi untuk menampilkan alert Gamifikasi
    const handleGamifikasiClick = (e) => {
        e.preventDefault();
        Swal.fire({
            title: 'Dalam Pengembangan',
            text: 'Fitur Gamifikasi akan segera hadir!',
            icon: 'info',
            confirmButtonText: 'Mengerti',
            confirmButtonColor: '#7b2cbf',
            customClass: {
                popup: 'swal-custom-popup'
            }
        });
    };

    // 🔥 FUNGSI BARU: Setup auto-refresh
    const setupAutoRefresh = () => {
        // Bersihkan interval sebelumnya jika ada
        if (refreshIntervalRef.current) {
            clearInterval(refreshIntervalRef.current);
        }
        
        // Set interval baru untuk auto-refresh setiap 30 detik
        refreshIntervalRef.current = setInterval(() => {
            if (isMountedRef.current && !document.hidden) {
                console.log('🔄 Auto-refresh notifications...');
                fetchNotifications(true); // Silent refresh
            }
        }, 30000); // 30 detik
        
        console.log('✅ Auto-refresh interval setup: 30 seconds');
    };

    // 🔥 FUNGSI BARU: Handle page visibility change
    const handleVisibilityChange = () => {
        if (!document.hidden) {
            console.log('👀 Page became visible, refreshing notifications...');
            fetchNotifications(true);
        }
    };

    // 🔥 FUNGSI BARU: Manual refresh button
    const handleManualRefresh = () => {
        Swal.fire({
            title: 'Menyegarkan...',
            text: 'Mengambil notifikasi terbaru',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });
        
        fetchNotifications().then(() => {
            Swal.close();
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Diperbarui!',
                text: `Notifikasi telah diperbarui (${new Date().toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})})`,
                showConfirmButton: false,
                timer: 2000
            });
        });
    };

    // Listen untuk real-time notifications
    useEffect(() => {
        console.log('🚀 Navbar initialized, user:', user?.id);
        isMountedRef.current = true;
        
        // Load notifikasi pertama kali
        fetchNotifications();

        // 🔥 SETUP AUTO-REFRESH
        setupAutoRefresh();
        
        // 🔥 LISTEN UNTUK PAGE VISIBILITY
        document.addEventListener('visibilitychange', handleVisibilityChange);

        // Setup Echo untuk real-time notifications
        if (window.Echo && user) {
            console.log('📡 Setting up Echo for user:', user.id);
            
            // Listen untuk system notifications
            window.Echo.private(`users.${user.id}`)
                .notification((notification) => {
                    console.log('🔔 Real-time notification received:', notification);
                    
                    // Play sound
                    try {
                        notifSound.play().catch(() => {
                            console.log('🔇 Sound play failed or muted');
                        });
                    } catch (e) {
                        console.log('🔇 Sound error:', e);
                    }
                    
                    // Update state
                    setSystemNotifications(prev => [notification, ...prev]);
                    setUnreadCount(prev => prev + 1);
                    
                    // Tampilkan detail notifikasi yang masuk
                    const decoded = decodeNotificationData(notification);
                    const { label, detail } = getNotificationDetail(notification);
                    
                    // Show toast notification dengan detail
                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        icon: 'info',
                        title: label,
                        html: `
                            <div style="text-align: left;">
                                <strong>${decoded.title || label}</strong><br/>
                                <small>${detail || decoded.message || 'Ada notifikasi baru'}</small>
                                ${decoded.mata_kuliah ? `<br/><small><i class="fas fa-book me-1"></i>${decoded.mata_kuliah}</small>` : ''}
                            </div>
                        `,
                        showConfirmButton: false,
                        timer: 5000,
                        timerProgressBar: true,
                        didOpen: (toast) => {
                            toast.addEventListener('mouseenter', Swal.stopTimer);
                            toast.addEventListener('mouseleave', Swal.resumeTimer);
                        }
                    });
                });

            console.log('✅ Echo listener setup complete');
            
            return () => {
                console.log('🔄 Cleaning up Echo listeners');
                isMountedRef.current = false;
                window.Echo.leave(`users.${user.id}`);
                
                // 🔥 BERSIHKAN INTERVAL
                if (refreshIntervalRef.current) {
                    clearInterval(refreshIntervalRef.current);
                }
                
                // 🔥 HAPUS EVENT LISTENER
                document.removeEventListener('visibilitychange', handleVisibilityChange);
            };
        } else {
            console.log('⚠️ Echo or user not available, using polling only');
            
            return () => {
                isMountedRef.current = false;
                
                // 🔥 BERSIHKAN INTERVAL
                if (refreshIntervalRef.current) {
                    clearInterval(refreshIntervalRef.current);
                }
                
                // 🔥 HAPUS EVENT LISTENER
                document.removeEventListener('visibilitychange', handleVisibilityChange);
            };
        }
    }, [user]);

    // 🔥 FUNGSI RENDER NOTIFIKASI ITEM
    const renderNotificationItem = (notification, index, isMobile = false) => {
        const { icon, color, label, detail } = getNotificationDetail(notification);
        const decodedData = decodeNotificationData(notification);
        const isUnread = !notification.read_at;
        
        return (
            <li key={notification.id || index}>
                <div 
                    className={`dropdown-item ${isMobile ? 'p-2' : 'p-3'} ${isUnread ? 'unread-notification' : ''}`}
                    style={{ 
                        cursor: 'pointer',
                        borderLeft: `3px solid ${color}`,
                        backgroundColor: isUnread ? `${color}10` : 'white',
                        transition: 'all 0.2s',
                        marginBottom: '2px',
                        borderRadius: '4px'
                    }}
                    onClick={() => handleNotificationClick(notification)}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = `${color}15`;
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = isUnread ? `${color}10` : 'white';
                    }}
                    title="Klik untuk detail"
                >
                    <div className="d-flex gap-2">
                        <div className="flex-shrink-0">
                            <i 
                                className={`${icon} ${isMobile ? 'fa-sm' : 'fa-lg'}`}
                                style={{ color, marginTop: '3px' }}
                            ></i>
                        </div>
                        
                        <div className="flex-grow-1" style={{ minWidth: 0 }}>
                            <div className="d-flex justify-content-between align-items-start">
                                <div style={{ maxWidth: '70%' }}>
                                    <div className="d-flex align-items-center mb-1">
                                        <span 
                                            className="small fw-bold" 
                                            style={{ 
                                                color, 
                                                fontSize: isMobile ? '0.75rem' : '0.8rem' 
                                            }}
                                        >
                                            {label}
                                        </span>
                                        {isUnread && (
                                            <span 
                                                className="badge bg-warning ms-2" 
                                                style={{ 
                                                    fontSize: '0.6rem',
                                                    padding: '1px 4px'
                                                }}
                                            >
                                                BARU
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div 
                                        className={`mb-1 ${isMobile ? 'small' : ''}`}
                                        style={{ 
                                            fontSize: isMobile ? '0.8rem' : '0.85rem',
                                            color: '#333',
                                            lineHeight: '1.3'
                                        }}
                                    >
                                        {decodedData.title || 'Notifikasi'}
                                    </div>
                                    
                                    <div 
                                        className="text-muted"
                                        style={{ 
                                            fontSize: isMobile ? '0.7rem' : '0.75rem',
                                            lineHeight: '1.2'
                                        }}
                                    >
                                        {detail}
                                    </div>
                                    
                                    {/* 🔥 INFO TAMBAHAN */}
                                    {(decodedData.mata_kuliah || decodedData.kelas) && !isMobile && (
                                        <div className="mt-1">
                                            <small className="text-muted d-flex align-items-center gap-2 flex-wrap">
                                                {decodedData.mata_kuliah && (
                                                    <span className="d-inline-flex align-items-center">
                                                        <i className="fas fa-book me-1" style={{ fontSize: '0.7rem' }}></i>
                                                        <span style={{ fontSize: '0.75rem' }}>{decodedData.mata_kuliah}</span>
                                                    </span>
                                                )}
                                                {decodedData.kelas && (
                                                    <span className="d-inline-flex align-items-center">
                                                        <i className="fas fa-users me-1" style={{ fontSize: '0.7rem' }}></i>
                                                        <span style={{ fontSize: '0.75rem' }}>{decodedData.kelas}</span>
                                                    </span>
                                                )}
                                            </small>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="text-end" style={{ minWidth: '60px' }}>
                                    {!isUnread && (
                                        <span 
                                            className="badge bg-success" 
                                            style={{ 
                                                fontSize: '0.6rem',
                                                padding: '1px 4px',
                                                marginBottom: '2px'
                                            }}
                                        >
                                            <i className="fas fa-check me-1"></i>
                                        </span>
                                    )}
                                    
                                    <div 
                                        className="text-muted" 
                                        style={{ 
                                            fontSize: '0.7rem',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        {formatTime(notification.created_at)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </li>
        );
    };

    return (
        <>
            {/* ================= DESKTOP NAVBAR ================= */}
            <nav className="navbar navbar-expand-lg fixed-top bg-white shadow-sm d-none d-lg-flex">
                <div className="container">
                    <span
                        className="navbar-brand fw-bold text-purple"
                        role="button"
                        onClick={() => window.location.href = dashboardUrl}
                        style={{ cursor: 'pointer' }}
                    >
                        LMS FKIP
                    </span>

                    <ul className="navbar-nav mx-auto gap-lg-4">
                        {/* Dashboard */}
                        <li className="nav-item">
                            <a
                                href={dashboardUrl}
                                className={`nav-link ${isActive(dashboardUrl) ? "active fw-bold" : ""}`}
                                style={{
                                    color: isActive(dashboardUrl) ? '#7b2cbf' : '#495057',
                                    borderBottom: isActive(dashboardUrl) ? '2px solid #7b2cbf' : 'none',
                                    paddingBottom: '0.3rem'
                                }}
                            >
                                <i className="fas fa-home me-1"></i> Dashboard
                            </a>
                        </li>

                        {/* Mata Kuliah */}
                        <li className="nav-item">
                            <a
                                href="/mahasiswa/mata-kuliah"
                                className={`nav-link ${isGroupActive([
                                    "/mahasiswa/mata-kuliah",
                                    "/mahasiswa/materi",
                                    "/mahasiswa/presensi",
                                    "/mahasiswa/tugas",
                                    "/mahasiswa/pembelajaran",
                                    "/mahasiswa/ujian",
                                ]) ? "active fw-bold" : ""}`}
                                style={{
                                    color: isGroupActive([
                                        "/mahasiswa/mata-kuliah",
                                        "/mahasiswa/materi",
                                        "/mahasiswa/presensi",
                                        "/mahasiswa/tugas",
                                        "/mahasiswa/pembelajaran",
                                        "/mahasiswa/ujian",
                                    ]) ? '#7b2cbf' : '#495057',
                                    borderBottom: isGroupActive([
                                        "/mahasiswa/mata-kuliah",
                                        "/mahasiswa/materi",
                                        "/mahasiswa/presensi",
                                        "/mahasiswa/tugas",
                                        "/mahasiswa/pembelajaran",
                                        "/mahasiswa/ujian",
                                    ]) ? '2px solid #7b2cbf' : 'none',
                                    paddingBottom: '0.3rem'
                                }}
                            >
                                <i className="fas fa-book me-1"></i> Mata Kuliah
                            </a>
                        </li>

                        {/* Gamifikasi */}
                        <li className="nav-item">
                            <a
                                href="#"
                                onClick={handleGamifikasiClick}
                                className="nav-link"
                                style={{
                                    color: '#495057',
                                    paddingBottom: '0.3rem',
                                    cursor: 'pointer'
                                }}
                            >
                                <i className="fas fa-trophy me-1"></i> Gamifikasi
                            </a>
                        </li>
                    </ul>

                    {/* ================= NOTIF & PROFILE ================= */}
                    <div className="d-flex align-items-center gap-3">
                        
                        {/* CHAT NOTIFICATIONS */}
                        {chatCount > 0 && (
                            <div className="dropdown position-relative">
                                <i
                                    className="fas fa-comment text-purple dropdown-toggle"
                                    data-bs-toggle="dropdown"
                                    style={{ 
                                        cursor: "pointer", 
                                        fontSize: "1.2rem",
                                        position: 'relative'
                                    }}
                                    onClick={() => setChatCount(0)}
                                ></i>

                                <span className="badge bg-danger position-absolute top-0 start-100 translate-middle">
                                    {chatCount}
                                </span>

                                <ul className="dropdown-menu dropdown-menu-end p-2" style={{ width: 260 }}>
                                    <li className="dropdown-header">Pesan Baru</li>
                                    {chatNotifications.map((chat, index) => (
                                        <li key={index}>
                                            <a
                                                href={`/mahasiswa/chat/${chat.kode_matkul}`}
                                                className="dropdown-item small p-3"
                                            >
                                                <div className="d-flex justify-content-between">
                                                    <strong>{chat.user?.name}</strong>
                                                </div>
                                                <div className="text-muted text-truncate mt-1">
                                                    {chat.message}
                                                </div>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* SYSTEM NOTIFICATIONS DROPDOWN */}
                        <div className="dropdown position-relative">
                            <i
                                className="fas fa-bell text-purple dropdown-toggle"
                                data-bs-toggle="dropdown"
                                style={{ 
                                    cursor: "pointer", 
                                    fontSize: "1.2rem",
                                    position: 'relative'
                                }}
                            ></i>

                            {unreadCount > 0 && (
                                <span className="badge bg-danger position-absolute top-0 start-100 translate-middle">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}

                            {/* BADGE AUTO-REFRESH */}
                            {isRefreshing && (
                                <span className="badge bg-info position-absolute" 
                                    style={{ 
                                        top: '-5px', 
                                        right: '-5px',
                                        fontSize: '0.6rem',
                                        padding: '2px 5px'
                                    }}
                                    title="Sedang memperbarui..."
                                >
                                    <i className="fas fa-sync fa-spin"></i>
                                </span>
                            )}

                            <ul className="dropdown-menu dropdown-menu-end p-2" style={{ 
                                width: 380,
                                maxHeight: 450, 
                                overflowY: 'auto' 
                            }}>
                                {/* HEADER DENGAN REFRESH BUTTON */}
                                <div className="d-flex justify-content-between align-items-center mb-2 px-2 border-bottom pb-2">
                                    <div>
                                        <li className="dropdown-header fw-bold">Notifikasi</li>
                                        <small className="text-muted d-flex align-items-center gap-2">
                                            <span className="d-flex align-items-center">
                                                <i className="fas fa-circle text-danger me-1" style={{ fontSize: '0.5rem' }}></i>
                                                {unreadCount} belum dibaca
                                            </span>
                                            <span className="d-flex align-items-center">
                                                <i className="fas fa-circle text-success me-1" style={{ fontSize: '0.5rem' }}></i>
                                                {systemNotifications.length - unreadCount} sudah dibaca
                                            </span>
                                        </small>
                                    </div>
                                    <div className="d-flex gap-1">
                                        <button 
                                            className="btn btn-sm btn-outline-purple"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleManualRefresh();
                                            }}
                                            title="Refresh notifikasi"
                                            disabled={isRefreshing}
                                        >
                                            <i className={`fas fa-sync ${isRefreshing ? 'fa-spin' : ''}`}></i>
                                        </button>
                                        {unreadCount > 0 && (
                                            <button 
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    markAsRead();
                                                }}
                                                title="Tandai semua dibaca"
                                            >
                                                <i className="fas fa-check-double"></i>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {systemNotifications.length === 0 ? (
                                    <li className="dropdown-item text-muted small text-center py-4">
                                        <i className="fas fa-bell-slash fa-2x mb-2"></i>
                                        <div>Tidak ada notifikasi</div>
                                        <small className="text-muted">
                                            Notifikasi akan muncul di sini
                                        </small>
                                    </li>
                                ) : (
                                    <>
                                        {systemNotifications.slice(0, 6).map((notification, index) => 
                                            renderNotificationItem(notification, index, false)
                                        )}
                                        
                                        {systemNotifications.length > 6 && (
                                            <li className="text-center mt-2 pt-2 border-top">
                                                <a 
                                                    href="/mahasiswa/notifikasi" 
                                                    className="btn btn-sm btn-purple w-100"
                                                    style={{ backgroundColor: '#7b2cbf', color: 'white', border: 'none' }}
                                                >
                                                    <i className="fas fa-list me-2"></i>
                                                    Lihat Semua Notifikasi ({systemNotifications.length})
                                                </a>
                                            </li>
                                        )}
                                    </>
                                )}
                            </ul>
                        </div>

                        {/* PROFILE DROPDOWN */}
                        <div className="dropdown">
                            <div
                                className="dropdown-toggle d-flex align-items-center gap-2"
                                data-bs-toggle="dropdown"
                                style={{ cursor: "pointer" }}
                            >
                                <img
                                    src={profilePhoto}
                                    alt="Profile"
                                    style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: "50%",
                                        objectFit: "cover",
                                        border: "2px solid #7b2cbf"
                                    }}
                                />
                                <span className="small">{user?.name}</span>
                            </div>

                            <ul className="dropdown-menu dropdown-menu-end">
                                <li>
                                    <a
                                        href="/mahasiswa/profile"
                                        className={`dropdown-item ${isActive("/mahasiswa/profile") ? "fw-bold" : ""}`}
                                        style={{
                                            color: isActive("/mahasiswa/profile") ? '#7b2cbf' : 'inherit'
                                        }}
                                    >
                                        <i className="fas fa-user me-2"></i> Profil
                                    </a>
                                </li>
                                <li><hr /></li>
                                <li>
                                    <form action="/logout" method="POST">
                                        <input
                                            type="hidden"
                                            name="_token"
                                            value={csrfToken}
                                        />
                                        <button className="dropdown-item text-danger">
                                            <i className="fas fa-sign-out-alt me-2"></i> Logout
                                        </button>
                                    </form>
                                </li>
                            </ul>
                        </div>

                    </div>
                </div>
            </nav>

            {/* ================= TOP NAVBAR MOBILE ================= */}
            <nav className="navbar fixed-top bg-white border-bottom d-lg-none">
                <div className="container-fluid d-flex justify-content-between align-items-center px-3">

                    {/* TITLE */}
                    <span
                        className="fw-bold"
                        role="button"
                        onClick={() => window.location.href = dashboardUrl}
                        style={{ 
                            cursor: 'pointer',
                            color: '#7b2cbf'
                        }}
                    >
                        LMS FKIP
                    </span>

                    <div className="d-flex align-items-center gap-3">

                        {/* NOTIF TOP MOBILE */}
                        <div className="dropdown position-relative">
                            <i
                                className="fas fa-bell dropdown-toggle"
                                data-bs-toggle="dropdown"
                                style={{ 
                                    cursor: "pointer", 
                                    fontSize: "1.2rem",
                                    color: '#7b2cbf',
                                    position: 'relative'
                                }}
                            ></i>

                            {unreadCount > 0 && (
                                <span className="badge bg-danger position-absolute top-0 start-100 translate-middle">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                            
                            {/* BADGE AUTO-REFRESH MOBILE */}
                            {isRefreshing && (
                                <span className="badge bg-info position-absolute" 
                                    style={{ 
                                        top: '-3px', 
                                        right: '-3px',
                                        fontSize: '0.5rem',
                                        padding: '1px 3px'
                                    }}
                                >
                                    <i className="fas fa-sync fa-spin"></i>
                                </span>
                            )}

                            <ul className="dropdown-menu dropdown-menu-end p-2" style={{ width: 320 }}>
                                <li className="dropdown-header fw-bold d-flex justify-content-between align-items-center">
                                    <span>Notifikasi</span>
                                    <button 
                                        className="btn btn-sm btn-outline-purple"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleManualRefresh();
                                        }}
                                        disabled={isRefreshing}
                                        style={{ padding: '2px 6px', fontSize: '0.7rem' }}
                                    >
                                        <i className={`fas fa-sync ${isRefreshing ? 'fa-spin' : ''}`}></i>
                                    </button>
                                </li>

                                {systemNotifications.length === 0 ? (
                                    <li className="dropdown-item text-muted small text-center py-3">
                                        <i className="fas fa-bell-slash fa-2x mb-2"></i>
                                        <div>Tidak ada notifikasi</div>
                                    </li>
                                ) : (
                                    <>
                                        {systemNotifications.slice(0, 4).map((notification, index) => 
                                            renderNotificationItem(notification, index, true)
                                        )}
                                        
                                        {systemNotifications.length > 4 && (
                                            <li className="text-center mt-2">
                                                <a 
                                                    href="/mahasiswa/notifikasi" 
                                                    className="btn btn-sm btn-outline-purple w-100"
                                                >
                                                    Lihat Semua ({systemNotifications.length})
                                                </a>
                                            </li>
                                        )}
                                    </>
                                )}
                            </ul>
                        </div>

                        {/* FOTO PROFILE TOP */}
                        <div className="dropdown">
                            <img
                                src={profilePhoto}
                                alt="Profile"
                                className="dropdown-toggle"
                                data-bs-toggle="dropdown"
                                style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                    border: "2px solid #7b2cbf",
                                    cursor: "pointer"
                                }}
                            />

                            <ul className="dropdown-menu dropdown-menu-end">
                                <li>
                                    <a 
                                        href="/mahasiswa/profile" 
                                        className={`dropdown-item ${isActive("/mahasiswa/profile") ? "fw-bold" : ""}`}
                                        style={{
                                            color: isActive("/mahasiswa/profile") ? '#7b2cbf' : 'inherit'
                                        }}
                                    >
                                        <i className="fas fa-user me-2"></i> Profil
                                    </a>
                                </li>
                                <li>
                                    <a 
                                        href="/mahasiswa/notifikasi" 
                                        className={`dropdown-item ${isActive("/mahasiswa/notifikasi") ? "fw-bold" : ""}`}
                                        style={{
                                            color: isActive("/mahasiswa/notifikasi") ? '#7b2cbf' : 'inherit'
                                        }}
                                    >
                                        <i className="fas fa-bell me-2"></i> Notifikasi
                                        {unreadCount > 0 && (
                                            <span className="badge bg-danger rounded-pill ms-2">
                                                {unreadCount}
                                            </span>
                                        )}
                                    </a>
                                </li>
                                <li><hr /></li>
                                <li>
                                    <form action="/logout" method="POST">
                                        <input
                                            type="hidden"
                                            name="_token"
                                            value={csrfToken}
                                        />
                                        <button className="dropdown-item text-danger">
                                            <i className="fas fa-sign-out-alt me-2"></i> Logout
                                        </button>
                                    </form>
                                </li>
                            </ul>
                        </div>

                    </div>
                </div>
            </nav>

            {/* ================= BOTTOM NAVBAR MOBILE ================= */}
            <nav className="navbar fixed-bottom bg-white shadow-lg d-flex d-lg-none border-top">
                <div className="container-fluid">
                    <div className="d-flex justify-content-around w-100 text-center">

                        {/* DASHBOARD */}
                        <a
                            href={dashboardUrl}
                            className={`nav-item text-decoration-none ${isActive(dashboardUrl) ? "fw-bold" : ""}`}
                            style={{ 
                                padding: '0.5rem',
                                borderRadius: '8px',
                                transition: 'all 0.3s',
                                backgroundColor: isActive(dashboardUrl) ? 'rgba(123, 44, 191, 0.1)' : 'transparent'
                            }}
                        >
                            <i
                                className={`fas fa-home ${isActive(dashboardUrl) ? "text-purple" : "text-muted"}`}
                                style={{ 
                                    fontSize: '1.2rem',
                                    color: isActive(dashboardUrl) ? '#7b2cbf' : '#6c757d'
                                }}
                            ></i>
                            <div 
                                className="small mt-1"
                                style={{
                                    color: isActive(dashboardUrl) ? '#7b2cbf' : '#6c757d'
                                }}
                            >
                                Dashboard
                            </div>
                        </a>

                        {/* MATA KULIAH */}
                        <a
                            href="/mahasiswa/mata-kuliah"
                            className={`nav-item text-decoration-none ${isGroupActive([
                                "/mahasiswa/mata-kuliah",
                                "/mahasiswa/materi",
                                "/mahasiswa/presensi",
                                "/mahasiswa/tugas",
                                "/mahasiswa/pembelajaran",
                                "/mahasiswa/ujian",
                            ]) ? "fw-bold" : ""}`}
                            style={{ 
                                padding: '0.5rem',
                                borderRadius: '8px',
                                transition: 'all 0.3s',
                                backgroundColor: isGroupActive([
                                    "/mahasiswa/mata-kuliah",
                                    "/mahasiswa/materi",
                                    "/mahasiswa/presensi",
                                    "/mahasiswa/tugas",
                                    "/mahasiswa/pembelajaran",
                                    "/mahasiswa/ujian",
                                ]) ? 'rgba(123, 44, 191, 0.1)' : 'transparent'
                            }}
                        >
                            <i
                                className="fas fa-book"
                                style={{ 
                                    fontSize: '1.2rem',
                                    color: isGroupActive([
                                        "/mahasiswa/mata-kuliah",
                                        "/mahasiswa/materi",
                                        "/mahasiswa/presensi",
                                        "/mahasiswa/tugas",
                                        "/mahasiswa/pembelajaran",
                                        "/mahasiswa/ujian",
                                    ]) ? '#7b2cbf' : '#6c757d'
                                }}
                            ></i>
                            <div 
                                className="small mt-1"
                                style={{
                                    color: isGroupActive([
                                        "/mahasiswa/mata-kuliah",
                                        "/mahasiswa/materi",
                                        "/mahasiswa/presensi",
                                        "/mahasiswa/tugas",
                                        "/mahasiswa/pembelajaran",
                                        "/mahasiswa/ujian",
                                    ]) ? '#7b2cbf' : '#6c757d'
                                }}
                            >
                                MK
                            </div>
                        </a>

                        {/* TOMBOL TENGAH */}
                        <a 
                            href={dashboardUrl} 
                            className="nav-item text-decoration-none"
                            style={{ padding: '0.5rem' }}
                        >
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center mx-auto"
                                style={{ 
                                    width: 48, 
                                    height: 48, 
                                    marginTop: "-24px",
                                    backgroundColor: '#7b2cbf',
                                    boxShadow: '0 4px 8px rgba(123, 44, 191, 0.3)'
                                }}
                            >
                                <i className="fas fa-graduation-cap" style={{ color: 'white' }}></i>
                            </div>
                            <div 
                                className="small fw-bold mt-1"
                                style={{ color: '#7b2cbf' }}
                            >
                                LMS
                            </div>
                        </a>

                        {/* GAMIFIKASI MOBILE */}
                        <a
                            href="#"
                            onClick={handleGamifikasiClick}
                            className="nav-item text-decoration-none"
                            style={{ 
                                padding: '0.5rem',
                                borderRadius: '8px',
                                transition: 'all 0.3s',
                                cursor: 'pointer'
                            }}
                        >
                            <i
                                className="fas fa-trophy"
                                style={{ 
                                    fontSize: '1.2rem',
                                    color: '#6c757d'
                                }}
                            ></i>
                            <div 
                                className="small mt-1"
                                style={{
                                    color: '#6c757d'
                                }}
                            >
                                Trophy
                            </div>
                        </a>

                        {/* PROFILE */}
                        <a
                            href="/mahasiswa/profile"
                            className={`nav-item text-decoration-none ${isActive("/mahasiswa/profile") ? "fw-bold" : ""}`}
                            style={{ 
                                padding: '0.5rem',
                                borderRadius: '8px',
                                transition: 'all 0.3s',
                                backgroundColor: isActive("/mahasiswa/profile") ? 'rgba(123, 44, 191, 0.1)' : 'transparent'
                            }}
                        >
                            <img
                                src={profilePhoto}
                                alt="Profile"
                                style={{
                                    width: 26,
                                    height: 26,
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                    border: isActive("/mahasiswa/profile")
                                        ? "2px solid #7b2cbf"
                                        : "2px solid #e0e0e0",
                                }}
                            />
                            <div 
                                className="small mt-1"
                                style={{
                                    color: isActive("/mahasiswa/profile") ? '#7b2cbf' : '#6c757d'
                                }}
                            >
                                Profil
                            </div>
                        </a>

                    </div>
                </div>
            </nav>

            <style jsx>{`
                .swal-custom-popup {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                }
                
                .unread-notification {
                    animation: pulse 2s infinite;
                    position: relative;
                }
                
                .unread-notification::before {
                    content: '';
                    position: absolute;
                    left: 5px;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 6px;
                    height: 6px;
                    background-color: #f39c12;
                    border-radius: 50%;
                    animation: blink 1.5s infinite;
                }
                
                @keyframes pulse {
                    0% { opacity: 1; }
                    50% { opacity: 0.95; }
                    100% { opacity: 1; }
                }
                
                @keyframes blink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }
                
                @media (max-width: 768px) {
                    .dropdown-menu {
                        max-height: 350px;
                    }
                }
                
                /* Styling untuk badge refresh */
                .badge.bg-info {
                    background-color: #17a2b8 !important;
                    color: white;
                    z-index: 1051;
                }
                
                /* Hover effect untuk dropdown item */
                .dropdown-item:hover {
                    transform: translateX(3px);
                    transition: transform 0.2s ease;
                }
                
                /* Custom scrollbar untuk dropdown */
                .dropdown-menu::-webkit-scrollbar {
                    width: 6px;
                }
                
                .dropdown-menu::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 10px;
                }
                
                .dropdown-menu::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 10px;
                }
                
                .dropdown-menu::-webkit-scrollbar-thumb:hover {
                    background: #a8a8a8;
                }
            `}</style>
        </>
    );
}