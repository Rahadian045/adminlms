<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Verifikasi Kode - LMS FKIP</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">
    
    <!-- Bootstrap 5 -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    
    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    @viteReactRefresh
    @vite('resources/js/app.jsx')
    
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #f9f5ff 0%, #e8d5ff 100%);
            min-height: 100vh;
        }
        
        .verification-container {
            max-width: 500px;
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
        
        .code-inputs {
            display: flex;
            gap: 12px;
            justify-content: center;
            margin: 25px 0;
        }
        
        .code-input {
            width: 55px;
            height: 65px;
            text-align: center;
            font-size: 28px;
            font-weight: bold;
            border: 2px solid #e8d5ff;
            border-radius: 12px;
            background: #f8f5fb;
            color: #7b2cbf;
            transition: all 0.3s ease;
        }
        
        .code-input:focus {
            border-color: #9d4edd;
            box-shadow: 0 0 0 3px rgba(157, 78, 221, 0.25);
            background: white;
            outline: none;
        }
        
        .code-input.filled {
            border-color: #7b2cbf;
            background: #f0e6ff;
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
        
        .resend-link {
            cursor: pointer;
            color: #7b2cbf !important;
            text-decoration: none !important;
        }
        
        .resend-link:hover {
            text-decoration: underline !important;
        }
        
        .resend-link.disabled {
            color: #999 !important;
            cursor: not-allowed;
        }
        
        .email-display {
            background: #f8f5fb;
            border: 2px solid #e8d5ff;
            border-radius: 12px;
            padding: 12px;
            font-weight: 600;
            color: #7b2cbf;
            margin: 15px 0;
        }
        
        .timer {
            color: #dc3545;
            font-weight: 600;
        }
    </style>
</head>
<body class="d-flex align-items-center justify-content-center min-vh-100 p-3">
    
    <div class="verification-container w-100">
        <div class="verification-card p-4 p-md-5">
            
            <!-- Icon -->
            <div class="verification-icon">
                <i class="fas fa-key"></i>
            </div>
            
            <!-- Title -->
            <div class="text-center mb-4">
                <h2 class="title-purple mb-2">Verifikasi Kode</h2>
                <p class="text-muted mb-0">
                    Masukkan kode verifikasi dari email
                </p>
            </div>
            
            <!-- Email Display -->
            @if(session('verification_email'))
            <div class="email-display text-center">
                <i class="fas fa-envelope me-2"></i>
                {{ session('verification_email') }}
            </div>
            @endif
            
            <!-- Message -->
            <div class="text-center mb-4">
                <p>
                    Kami telah mengirim kode verifikasi 6 digit ke email Anda.
                    Masukkan kode di bawah ini:
                </p>
            </div>
            
            <!-- Code Input Form -->
            <form id="verifyCodeForm" method="POST" action="{{ route('verification.verify.code') }}">
                @csrf
                
                <!-- Hidden email input -->
                <input type="hidden" name="email" value="{{ session('verification_email') }}">
                
                <!-- Code Inputs -->
                <div class="code-inputs">
                    <input type="text" name="code[]" class="code-input" maxlength="1" required autofocus>
                    <input type="text" name="code[]" class="code-input" maxlength="1" required>
                    <input type="text" name="code[]" class="code-input" maxlength="1" required>
                    <input type="text" name="code[]" class="code-input" maxlength="1" required>
                    <input type="text" name="code[]" class="code-input" maxlength="1" required>
                    <input type="text" name="code[]" class="code-input" maxlength="1" required>
                </div>
                
                <!-- Hidden full code -->
                <input type="hidden" name="full_code" id="fullCode">
                
                <!-- Error Message -->
                <div id="errorMessage" class="text-center text-danger mb-3" style="display: none;">
                    <i class="fas fa-exclamation-circle me-2"></i>
                    <span id="errorText"></span>
                </div>
                
                <!-- Submit Button -->
                <div class="d-grid mb-4">
                    <button type="submit" id="verifyBtn" class="btn btn-purple">
                        <i class="fas fa-check-circle me-2"></i> Verifikasi
                    </button>
                </div>
            </form>
            
            <!-- Resend Section -->
            <div class="text-center mb-4">
                <p class="mb-2">
                    Tidak menerima kode? 
                    <a href="#" id="resendLink" class="resend-link">
                        Kirim ulang
                    </a>
                </p>
                <p id="timerInfo" class="small text-muted" style="display: none;">
                    Tunggu <span id="countdown" class="timer">60</span> detik untuk mengirim ulang
                </p>
            </div>
            
            <!-- Additional Options -->
            <div class="text-center">
                <p class="mb-2">
                    <a href="/login" class="text-purple fw-semibold">
                        <i class="fas fa-arrow-left me-2"></i> Kembali ke Login
                    </a>
                </p>
                <p class="mb-0" style="font-size: 14px; color: #666;">
                    Butuh bantuan? 
                    <a href="mailto:lmsfkip@gmail.com" class="text-purple">
                        Hubungi Support
                    </a>
                </p>
            </div>
        </div>
    </div>
    
    <!-- SweetAlert2 -->
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const codeInputs = document.querySelectorAll('.code-input');
            const fullCodeInput = document.getElementById('fullCode');
            const verifyBtn = document.getElementById('verifyBtn');
            const verifyForm = document.getElementById('verifyCodeForm');
            const errorMessage = document.getElementById('errorMessage');
            const errorText = document.getElementById('errorText');
            const resendLink = document.getElementById('resendLink');
            const timerInfo = document.getElementById('timerInfo');
            const countdownEl = document.getElementById('countdown');
            
            let timer = 0;
            let countdownInterval;
            
            // Auto-focus and navigation logic
            codeInputs.forEach((input, index) => {
                // Handle input
                input.addEventListener('input', function(e) {
                    // Only allow letters and numbers
                    this.value = this.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
                    
                    // Auto move to next input
                    if (this.value.length === 1 && index < codeInputs.length - 1) {
                        codeInputs[index + 1].focus();
                    }
                    
                    updateFullCode();
                    updateInputStyle();
                });
                
                // Handle backspace
                input.addEventListener('keydown', function(e) {
                    if (e.key === 'Backspace' && !this.value && index > 0) {
                        codeInputs[index - 1].focus();
                    }
                });
                
                // Handle paste
                input.addEventListener('paste', function(e) {
                    e.preventDefault();
                    const pastedData = e.clipboardData.getData('text').toUpperCase();
                    const chars = pastedData.replace(/[^A-Z0-9]/g, '').split('');
                    
                    chars.forEach((char, charIndex) => {
                        if (index + charIndex < codeInputs.length) {
                            codeInputs[index + charIndex].value = char;
                        }
                    });
                    
                    updateFullCode();
                    updateInputStyle();
                    
                    // Focus last filled input
                    const lastIndex = Math.min(index + chars.length - 1, codeInputs.length - 1);
                    codeInputs[lastIndex].focus();
                });
            });
            
            function updateFullCode() {
                let fullCode = '';
                codeInputs.forEach(input => {
                    fullCode += input.value || '';
                });
                fullCodeInput.value = fullCode;
                
                // Enable/disable verify button
                verifyBtn.disabled = fullCode.length !== 6;
            }
            
            function updateInputStyle() {
                codeInputs.forEach(input => {
                    if (input.value) {
                        input.classList.add('filled');
                    } else {
                        input.classList.remove('filled');
                    }
                });
            }
            
            // Form submission
            verifyForm.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                const formData = new FormData(this);
                const fullCode = formData.get('full_code');
                
                if (fullCode.length !== 6) {
                    showError('Kode harus 6 karakter');
                    return;
                }
                
                // Disable button and show loading
                verifyBtn.disabled = true;
                verifyBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Memverifikasi...';
                
                try {
                    const response = await fetch(this.action, {
                        method: 'POST',
                        headers: {
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                            'Accept': 'application/json',
                        },
                        body: formData
                    });
                    
                    const data = await response.json();
                    
                    if (data.success) {
                        // Success
                        Swal.fire({
                            icon: 'success',
                            title: 'Verifikasi Berhasil!',
                            text: data.message,
                            confirmButtonColor: '#7b2cbf',
                        }).then(() => {
                            window.location.href = data.redirect || '/mahasiswa';
                        });
                    } else {
                        // Error
                        showError(data.message || 'Kode verifikasi salah');
                        
                        // Clear inputs
                        codeInputs.forEach(input => {
                            input.value = '';
                            input.classList.remove('filled');
                        });
                        updateFullCode();
                        codeInputs[0].focus();
                        
                        // Re-enable button
                        verifyBtn.disabled = false;
                        verifyBtn.innerHTML = '<i class="fas fa-check-circle me-2"></i> Verifikasi';
                    }
                    
                } catch (error) {
                    console.error('Verification error:', error);
                    showError('Terjadi kesalahan jaringan');
                    
                    verifyBtn.disabled = false;
                    verifyBtn.innerHTML = '<i class="fas fa-check-circle me-2"></i> Verifikasi';
                }
            });
            
            function showError(message) {
                errorText.textContent = message;
                errorMessage.style.display = 'block';
                
                // Auto hide after 5 seconds
                setTimeout(() => {
                    errorMessage.style.display = 'none';
                }, 5000);
            }
            
            // Resend code functionality
            resendLink.addEventListener('click', function(e) {
                e.preventDefault();
                
                if (timer > 0) {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Tunggu Sebentar',
                        text: `Tunggu ${timer} detik sebelum mengirim ulang`,
                        confirmButtonColor: '#7b2cbf'
                    });
                    return;
                }
                
                const email = document.querySelector('input[name="email"]').value;
                
                Swal.fire({
                    title: 'Mengirim kode ulang...',
                    text: 'Mohon tunggu',
                    allowOutsideClick: false,
                    didOpen: () => Swal.showLoading()
                });
                
                fetch("{{ route('verification.resend') }}", {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({ email: email })
                })
                .then(response => response.json())
                .then(data => {
                    Swal.close();
                    
                    if (data.success) {
                        // Start countdown
                        startCountdown(60);
                        
                        Swal.fire({
                            icon: 'success',
                            title: 'Kode Terkirim!',
                            text: 'Kode verifikasi baru telah dikirim ke email Anda',
                            confirmButtonColor: '#7b2cbf'
                        });
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Gagal',
                            text: data.message || 'Gagal mengirim kode ulang',
                            confirmButtonColor: '#dc3545'
                        });
                    }
                })
                .catch(error => {
                    Swal.close();
                    Swal.fire({
                        icon: 'error',
                        title: 'Kesalahan',
                        text: 'Terjadi kesalahan jaringan',
                        confirmButtonColor: '#dc3545'
                    });
                });
            });
            
            function startCountdown(seconds) {
                timer = seconds;
                timerInfo.style.display = 'block';
                resendLink.classList.add('disabled');
                
                countdownInterval = setInterval(() => {
                    timer--;
                    countdownEl.textContent = timer;
                    
                    if (timer <= 0) {
                        clearInterval(countdownInterval);
                        timerInfo.style.display = 'none';
                        resendLink.classList.remove('disabled');
                    }
                }, 1000);
            }
            
            // Check if there's already a countdown
            const lastResend = localStorage.getItem('last_code_resend');
            if (lastResend) {
                const timePassed = Math.floor((Date.now() - parseInt(lastResend)) / 1000);
                if (timePassed < 60) {
                    startCountdown(60 - timePassed);
                }
            }
        });
    </script>
</body>
</html>