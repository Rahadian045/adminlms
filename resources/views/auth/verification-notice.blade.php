<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verifikasi Email - LMS FKIP</title>
    
    <!-- Bootstrap 5 -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    
    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #f9f5ff 0%, #e8d5ff 100%);
            min-height: 100vh;
        }
        
        .verification-container {
            max-width: 600px;
            animation: fadeIn 0.5s ease;
        }
        
        .verification-card {
            border-radius: 20px;
            border: none;
            backdrop-filter: blur(10px);
            background: rgba(255, 255, 255, 0.95);
            box-shadow: 0 20px 40px rgba(123, 44, 191, 0.15);
        }
        
        .verification-icon {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #7b2cbf, #9d4edd);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 32px;
            margin: 0 auto 20px;
            box-shadow: 0 10px 20px rgba(123, 44, 191, 0.3);
        }
        
        .title-purple {
            color: #7b2cbf;
            font-weight: 700;
        }
        
        .info-box {
            background: #f8f5fb;
            border-radius: 12px;
            border-left: 4px solid #9d4edd;
            padding: 20px;
        }
        
        .info-box p {
            margin-bottom: 8px;
        }
        
        .btn-purple {
            background: linear-gradient(135deg, #7b2cbf, #9d4edd);
            color: white;
            border: none;
            padding: 12px 30px;
            border-radius: 50px;
            font-weight: 600;
            transition: all 0.3s ease;
        }
        
        .btn-purple:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(123, 44, 191, 0.3);
            color: white;
        }
        
        .btn-purple:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }
        
        .email-display {
            background: #fff9ff;
            border: 2px solid #e8d5ff;
            border-radius: 12px;
            padding: 15px;
            font-weight: 600;
            color: #7b2cbf;
            font-size: 18px;
            margin: 20px 0;
        }
        
        .text-purple {
            color: #7b2cbf !important;
        }
        
        .text-purple:hover {
            color: #5a189a !important;
            text-decoration: underline;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        .resend-count {
            font-size: 14px;
            color: #666;
        }
        
        .countdown {
            color: #7b2cbf;
            font-weight: 600;
        }
    </style>
</head>
<body class="d-flex align-items-center justify-content-center min-vh-100 p-3">
    
    <div class="verification-container w-100">
        <div class="verification-card p-4 p-md-5">
            
            <!-- Icon -->
            <div class="verification-icon">
                <i class="fas fa-envelope-open-text"></i>
            </div>
            
            <!-- Title -->
            <div class="text-center mb-4">
                <h2 class="title-purple mb-2">Verifikasi Email Dibutuhkan</h2>
                <p class="text-muted mb-4">
                    LMS FKIP Universitas Trunojoyo Madura
                </p>
            </div>
            
            <!-- Email Display -->
            @if(isset($email) && !empty($email))
            <div class="email-display text-center">
                <i class="fas fa-envelope me-2"></i>
                {{ $email }}
            </div>
            @endif
            
            <!-- Message -->
            <div class="mb-4">
                <p class="text-center">
                    Kami telah mengirim link verifikasi ke email Anda. 
                    Silakan cek inbox (dan folder spam) untuk melanjutkan proses registrasi.
                </p>
            </div>
            
            <!-- Info Box -->
            <div class="info-box mb-4">
                <p><i class="fas fa-info-circle text-purple me-2"></i> Cek folder <strong>inbox</strong> atau <strong>spam</strong></p>
                <p><i class="fas fa-clock text-purple me-2"></i> Link berlaku <strong>24 jam</strong></p>
                <p><i class="fas fa-lightbulb text-purple me-2"></i> Setelah verifikasi, Anda bisa login</p>
            </div>
            
            <!-- Resend Form -->
            <div class="mb-4">
                <form id="resendForm">
                    @csrf
                    <input type="hidden" name="email" id="emailInput" value="{{ $email ?? '' }}">
                    
                    <div class="d-grid">
                        <button type="submit" id="resendBtn" class="btn btn-purple">
                            <i class="fas fa-redo me-2"></i> Kirim Ulang Email Verifikasi
                        </button>
                    </div>
                </form>
                
                <div id="resendInfo" class="text-center mt-2 resend-count d-none">
                    <p>Email telah dikirim ulang. Tunggu <span id="countdown" class="countdown">60</span> detik untuk mengirim ulang.</p>
                </div>
            </div>
            
            <!-- Additional Info -->
            <div class="text-center">
                <p class="mb-2">
                    <a href="/login" class="text-purple fw-semibold text-decoration-none">
                        <i class="fas fa-arrow-left me-2"></i> Kembali ke Login
                    </a>
                </p>
                <p class="text-muted small mb-0">
                    Butuh bantuan? 
                    <a href="mailto:support@lms-fkip.utm.ac.id" class="text-purple">Hubungi Support</a>
                </p>
            </div>
        </div>
    </div>
    
    <!-- SweetAlert2 -->
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const resendForm = document.getElementById('resendForm');
            const resendBtn = document.getElementById('resendBtn');
            const resendInfo = document.getElementById('resendInfo');
            const countdownEl = document.getElementById('countdown');
            const emailInput = document.getElementById('emailInput');
            
            let countdown = 0;
            let countdownInterval;
            
            // Check if there's a countdown in localStorage
            const lastResendTime = localStorage.getItem('lastResendTime');
            if (lastResendTime) {
                const timePassed = Math.floor((Date.now() - parseInt(lastResendTime)) / 1000);
                if (timePassed < 60) {
                    startCountdown(60 - timePassed);
                }
            }
            
            // Handle form submission
            resendForm.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                const email = emailInput.value;
                
                if (!email) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Email Kosong',
                        text: 'Silakan masukkan email Anda',
                        confirmButtonColor: '#7b2cbf'
                    });
                    return;
                }
                
                if (countdown > 0) {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Tunggu Sebentar',
                        text: `Tunggu ${countdown} detik sebelum mengirim ulang`,
                        confirmButtonColor: '#7b2cbf'
                    });
                    return;
                }
                
                // Disable button
                resendBtn.disabled = true;
                resendBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Mengirim...';
                
                try {
                    const response = await fetch('/resend-verification', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '{{ csrf_token() }}',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify({ email: email })
                    });
                    
                    const data = await response.json();
                    
                    if (data.success) {
                        // Start countdown
                        startCountdown(60);
                        
                        // Save time to localStorage
                        localStorage.setItem('lastResendTime', Date.now().toString());
                        
                        Swal.fire({
                            icon: 'success',
                            title: 'Email Terkirim!',
                            html: `
                                <div class="text-start">
                                    <p>Email verifikasi telah dikirim ulang ke:</p>
                                    <p class="fw-bold text-purple">${email}</p>
                                    <div class="mt-3 p-3 bg-light rounded">
                                        <p class="mb-2"><i class="fas fa-lightbulb me-2"></i>Tips:</p>
                                        <ul class="mb-0 ps-3">
                                            <li>Cek folder <strong>Spam/Promosi</strong></li>
                                            <li>Link berlaku <strong>24 jam</strong></li>
                                            <li>Tunggu 60 detik sebelum kirim ulang</li>
                                        </ul>
                                    </div>
                                </div>
                            `,
                            confirmButtonColor: '#7b2cbf'
                        });
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Gagal',
                            text: data.message || 'Terjadi kesalahan',
                            confirmButtonColor: '#dc3545'
                        });
                    }
                } catch (error) {
                    console.error('Error:', error);
                    Swal.fire({
                        icon: 'error',
                        title: 'Kesalahan',
                        text: 'Terjadi kesalahan pada jaringan',
                        confirmButtonColor: '#dc3545'
                    });
                } finally {
                    // Re-enable button
                    resendBtn.disabled = false;
                    resendBtn.innerHTML = '<i class="fas fa-redo me-2"></i> Kirim Ulang Email Verifikasi';
                }
            });
            
            // Countdown function
            function startCountdown(seconds) {
                countdown = seconds;
                resendInfo.classList.remove('d-none');
                resendBtn.disabled = true;
                
                countdownInterval = setInterval(() => {
                    countdown--;
                    countdownEl.textContent = countdown;
                    
                    if (countdown <= 0) {
                        clearInterval(countdownInterval);
                        resendInfo.classList.add('d-none');
                        resendBtn.disabled = false;
                    }
                }, 1000);
            }
        });
    </script>
</body>
</html>