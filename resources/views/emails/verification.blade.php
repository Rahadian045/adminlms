<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verifikasi Email - LMS FKIP</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f9f5ff;
            padding: 20px;
        }
        
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(123, 44, 191, 0.15);
            border: 1px solid #e8d5ff;
        }
        
        .email-header {
            background: linear-gradient(135deg, #7b2cbf 0%, #9d4edd 100%);
            padding: 40px 30px;
            text-align: center;
            color: white;
        }
        
        .header-icon {
            font-size: 48px;
            margin-bottom: 20px;
        }
        
        .header-title {
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 10px;
        }
        
        .header-subtitle {
            font-size: 16px;
            opacity: 0.9;
        }
        
        .email-body {
            padding: 40px 30px;
        }
        
        .greeting {
            font-size: 18px;
            color: #7b2cbf;
            margin-bottom: 20px;
            font-weight: 500;
        }
        
        .user-info {
            background: #f8f5fb;
            padding: 20px;
            border-radius: 12px;
            margin-bottom: 25px;
            border-left: 4px solid #9d4edd;
        }
        
        .info-row {
            margin-bottom: 8px;
            display: flex;
        }
        
        .info-label {
            font-weight: 600;
            color: #7b2cbf;
            min-width: 100px;
        }
        
        .verification-section {
            text-align: center;
            margin: 35px 0;
        }
        
        .verification-btn {
            display: inline-block;
            background: linear-gradient(135deg, #7b2cbf 0%, #9d4edd 100%);
            color: white;
            text-decoration: none;
            padding: 18px 45px;
            border-radius: 50px;
            font-size: 18px;
            font-weight: 600;
            transition: all 0.3s ease;
            box-shadow: 0 8px 25px rgba(123, 44, 191, 0.3);
            margin-bottom: 20px;
        }
        
        .verification-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 12px 30px rgba(123, 44, 191, 0.4);
        }
        
        .verification-code {
            background: #f8f5fb;
            padding: 20px;
            border-radius: 12px;
            margin: 20px 0;
            font-family: 'Courier New', monospace;
            font-size: 24px;
            font-weight: bold;
            color: #7b2cbf;
            letter-spacing: 3px;
            text-align: center;
            border: 2px dashed #9d4edd;
        }
        
        .instructions {
            background: #fff9ff;
            padding: 20px;
            border-radius: 12px;
            margin-top: 30px;
            border: 1px solid #e8d5ff;
            font-size: 14px;
        }
        
        .instructions h4 {
            color: #7b2cbf;
            margin-bottom: 15px;
            font-size: 16px;
        }
        
        .instructions ul {
            padding-left: 20px;
        }
        
        .instructions li {
            margin-bottom: 8px;
        }
        
        .expiry-notice {
            background: linear-gradient(135deg, #fff9ff 0%, #ffe6ff 100%);
            padding: 15px;
            border-radius: 10px;
            text-align: center;
            margin: 20px 0;
            border: 1px solid #ffccff;
            color: #cc00cc;
            font-weight: 500;
        }
        
        .email-footer {
            background: #f8f5fb;
            padding: 30px;
            text-align: center;
            color: #666;
            border-top: 1px solid #e8d5ff;
            font-size: 14px;
        }
        
        .footer-logo {
            font-size: 24px;
            color: #7b2cbf;
            margin-bottom: 10px;
        }
        
        .contact-info {
            font-size: 13px;
            color: #888;
            margin-top: 15px;
        }
        
        .contact-info a {
            color: #7b2cbf;
            text-decoration: none;
        }
        
        .unsubscribe {
            font-size: 12px;
            color: #999;
            margin-top: 20px;
        }
        
        @media (max-width: 600px) {
            .email-body {
                padding: 30px 20px;
            }
            
            .verification-btn {
                padding: 15px 35px;
                font-size: 16px;
            }
            
            .verification-code {
                font-size: 20px;
                padding: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="email-header">
            <div class="header-icon">
                <i class="fas fa-graduation-cap"></i>
            </div>
            <h1 class="header-title">Verifikasi Email</h1>
            <p class="header-subtitle">LMS FKIP Universitas Trunojoyo Madura</p>
        </div>
        
        <!-- Body -->
        <div class="email-body">
            <p class="greeting">Halo <strong>{{ $user->name }}</strong>!</p>
            
            <p>Terima kasih telah mendaftar di <strong>LMS FKIP Universitas Trunojoyo Madura</strong>. 
               Untuk mengaktifkan akun Anda, silakan verifikasi alamat email Anda.</p>
            
            <!-- User Information -->
            <div class="user-info">
                <div class="info-row">
                    <span class="info-label">Nama:</span>
                    <span>{{ $user->name }}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">NIM:</span>
                    <span>{{ $user->nim }}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Email:</span>
                    <span>{{ $user->email }}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Prodi:</span>
                    <span>{{ $user->prodi() ?? '-' }}</span>
                </div>
            </div>
            
            <!-- Expiry Notice -->
            <div class="expiry-notice">
                <i class="fas fa-clock"></i>
                Link verifikasi ini berlaku selama <strong>24 jam</strong>
            </div>
            
            <!-- Verification Button -->
            <div class="verification-section">
                <p>Klik tombol di bawah ini untuk verifikasi:</p>
                <a href="{{ $verificationUrl }}" class="verification-btn">
                    <i class="fas fa-check-circle me-2"></i>
                    Verifikasi Email Sekarang
                </a>
            </div>
            
            <!-- OR Code Display -->
            <div style="text-align: center; margin: 25px 0;">
                <p style="color: #666; margin-bottom: 10px;">Atau gunakan kode verifikasi berikut:</p>
                <div class="verification-code">
                    {{ $verificationCode }}
                </div>
                <p style="font-size: 13px; color: #888; margin-top: 10px;">
                    Masukkan kode ini di halaman verifikasi
                </p>
            </div>
            
            <!-- Manual Instructions -->
            <div class="instructions">
                <h4><i class="fas fa-info-circle me-2"></i>Petunjuk Verifikasi:</h4>
                <ul>
                    <li>Klik tombol "Verifikasi Email Sekarang" di atas</li>
                    <li>Atau salin dan tempel link berikut di browser:<br>
                        <small style="color: #7b2cbf; word-break: break-all;">
                            {{ $verificationUrl }}
                        </small>
                    </li>
                    <li>Jika tombol tidak berfungsi, gunakan kode verifikasi</li>
                    <li>Setelah verifikasi, Anda bisa login ke sistem</li>
                </ul>
            </div>
            
            <!-- Troubleshooting -->
            <div style="margin-top: 25px; padding: 15px; background: #f0f0f0; border-radius: 10px; font-size: 13px;">
                <p style="color: #666; margin: 0;">
                    <strong><i class="fas fa-question-circle me-2"></i>Butuh bantuan?</strong><br>
                    Jika Anda tidak mendaftar atau mengalami masalah, abaikan email ini atau hubungi support.
                </p>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="email-footer">
            <div class="footer-logo">
                <i class="fas fa-graduation-cap"></i>
            </div>
            <p>
                <strong>LMS FKIP Universitas Trunojoyo Madura</strong><br>
                Platform Pembelajaran Digital Terintegrasi
            </p>
            <p class="contact-info">
                <i class="fas fa-envelope me-1"></i> lmsfkip@gmail.com<br>
                <i class="fas fa-phone me-1"></i> 081807847829<br>
                <i class="fas fa-map-marker-alt me-1"></i> Jl. Raya Telang, Kamal, Bangkalan, Madura
            </p>
            <p class="unsubscribe">
                Email ini dikirim secara otomatis. Mohon tidak membalas email ini.
            </p>
        </div>
    </div>
    
    <!-- Font Awesome (for email clients that support it) -->
    <script src="https://kit.fontawesome.com/a076d05399.js" crossorigin="anonymous"></script>
</body>
</html>