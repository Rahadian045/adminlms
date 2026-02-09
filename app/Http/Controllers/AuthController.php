<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use App\Models\User;
use App\Models\KelasMahasiswa;
use App\Mail\VerificationEmail;

class AuthController extends Controller
{
    /**
     * =========================
     * LOGIN
     * =========================
     */
    public function login(Request $request)
    {
        Log::info('=== LOGIN ATTEMPT ===');
        Log::info('Email: ' . $request->email);
        
        $request->validate(
            [
                'email'    => 'required|email',
                'password' => 'required|min:6',
            ],
            [
                'email.required'    => 'Email wajib diisi',
                'email.email'       => 'Format email tidak valid',
                'password.required' => 'Password wajib diisi',
                'password.min'      => 'Password minimal 6 karakter',
            ]
        );

        // Cek apakah user ada
        $user = User::where('email', $request->email)->first();
        
        if ($user) {
            Log::info('User found: ' . $user->id);
            Log::info('Email verified: ' . ($user->isVerified() ? 'YES' : 'NO'));
            
            // Cek jika user belum verifikasi
            if (!$user->isVerified()) {
                Log::warning('User not verified: ' . $user->email);
                return response()->json([
                    'success' => false,
                    'message' => 'Email belum diverifikasi. Silakan cek email Anda untuk verifikasi.',
                    'needs_verification' => true,
                    'email' => $user->email,
                ], 422);
            }
        } else {
            Log::warning('User not found: ' . $request->email);
        }

        // Coba login
        if (Auth::attempt($request->only('email', 'password'))) {
            $request->session()->regenerate();
            Log::info('Login successful: ' . $request->email);
            
            return response()->json([
                'success'  => true,
                'message'  => 'Login berhasil',
                'redirect' => '/mahasiswa',
            ]);
        }

        Log::warning('Login failed: ' . $request->email);
        return response()->json([
            'success' => false,
            'message' => 'Email atau password salah',
        ], 422);
    }

    /**
     * =========================
     * REGISTER
     * =========================
     */
    public function showRegister()
    {
        return view('auth.register');
    }

    public function kelasMahasiswa()
    {
        $kelas = KelasMahasiswa::orderBy('program_studi')
            ->orderBy('angkatan')
            ->orderBy('kelas')
            ->get();
        
        Log::info('Kelas data fetched: ' . $kelas->count() . ' records');
        return response()->json($kelas);
    }

    public function register(Request $request)
    {
        Log::emergency('=== REGISTER HIT === Email: ' . $request->email);
        Log::info('=== REGISTER START ===');
        Log::info('Request IP: ' . $request->ip());
        Log::info('Request Data: ', $request->all());

        try {
            // Validasi
            $validator = $request->validate(
                [
                    'name'               => 'required|string|max:255',
                    'email'              => 'required|email|unique:users,email',
                    'nim'                => 'required|string|unique:users,nim',
                    'password'           => 'required|confirmed|min:6',
                    'id_kelas_mahasiswa' => 'required|exists:kelas_mahasiswa,id',
                ],
                [
                    'name.required'     => 'Nama lengkap wajib diisi',
                    'email.required'    => 'Email wajib diisi',
                    'email.email'       => 'Format email tidak valid',
                    'email.unique'      => 'Email sudah terdaftar',
                    'nim.required'      => 'NIM wajib diisi',
                    'nim.unique'        => 'NIM sudah terdaftar',
                    'password.required' => 'Password wajib diisi',
                    'password.min'      => 'Password minimal 6 karakter',
                    'password.confirmed' => 'Konfirmasi password tidak sama',
                    'id_kelas_mahasiswa.required' => 'Kelas wajib dipilih',
                    'id_kelas_mahasiswa.exists'   => 'Kelas tidak valid',
                ]
            );
            
            Log::info('Validation PASSED');

            // Cek kelas yang dipilih
            $kelas = KelasMahasiswa::find($request->id_kelas_mahasiswa);
            if (!$kelas) {
                Log::error('Kelas not found: ' . $request->id_kelas_mahasiswa);
                throw new \Exception('Kelas tidak ditemukan');
            }
            
            Log::info('Selected kelas: ' . $kelas->program_studi . ' - ' . $kelas->angkatan . ' - ' . $kelas->kelas);

            // Buat user tanpa email_verified_at (belum diverifikasi)
            $user = User::create([
                'name'               => $request->name,
                'email'              => $request->email,
                'nim'                => $request->nim,
                'id_kelas_mahasiswa' => $request->id_kelas_mahasiswa,
                'password'           => Hash::make($request->password),
                'email_verified_at'  => null, // BELUM VERIFIKASI
            ]);
            
            Log::info('User CREATED (unverified): ID=' . $user->id . ', Email=' . $user->email . ', NIM=' . $user->nim);

            // Generate verification token
            Log::info('Generating verification token...');
            $verificationToken = $user->generateVerificationToken();
            $verificationCode = strtoupper(Str::random(6));
            
            Log::info('Verification token: ' . $verificationToken);
            Log::info('Verification code: ' . $verificationCode);
            
            // Simpan kode verifikasi di session
            session(['verification_code_' . $user->id => $verificationCode]);
            session(['verification_email' => $user->email]);
            Log::info('Session saved: verification_code_' . $user->id);

            // Kirim email verifikasi
            $verificationUrl = url("/verify-email/{$verificationToken}/{$verificationCode}");
            Log::info('Verification URL: ' . $verificationUrl);
            
            try {
                Log::info('Attempting to send verification email to: ' . $user->email);
                
                // Test email configuration first
                Log::info('Mail config - Host: ' . config('mail.mailers.smtp.host'));
                Log::info('Mail config - Port: ' . config('mail.mailers.smtp.port'));
                Log::info('Mail config - Username: ' . config('mail.mailers.smtp.username'));
                
                Mail::to($user->email)->send(new VerificationEmail(
                    $user, 
                    $verificationUrl, 
                    $verificationCode
                ));
                
                Log::info('✅ Email verification SENT successfully');
                
            } catch (\Exception $emailError) {
                Log::error('❌ Email sending FAILED: ' . $emailError->getMessage());
                Log::error('Email error trace: ' . $emailError->getTraceAsString());
                
                // Fallback: create user but show manual verification message
                return response()->json([
                    'success' => true,
                    'message' => 'Registrasi berhasil! Namun email verifikasi gagal dikirim. Silakan hubungi admin untuk aktivasi manual.',
                    'redirect' => '/verify-code',
                    'email' => $user->email,
                    'debug' => [
                        'email_error' => $emailError->getMessage(),
                        'user_id' => $user->id,
                    ],
                ]);
            }

            Log::info('=== REGISTER COMPLETE WITH VERIFICATION ===');
            
            return response()->json([
                'success' => true,
                'message' => 'Registrasi berhasil! Silakan cek email Anda untuk verifikasi.',
                'redirect' => '/verify-code',
                'email' => $user->email,
                'debug' => [
                    'user_id' => $user->id,
                    'email_sent' => true,
                    'verification_url' => $verificationUrl,
                ],
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('❌ Validation FAILED');
            Log::error('Validation errors: ', $e->errors());
            
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $e->errors(),
            ], 422);
            
        } catch (\Exception $e) {
            Log::error('❌ Register ERROR: ' . $e->getMessage());
            Log::error('Register TRACE: ' . $e->getTraceAsString());
            
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan sistem: ' . $e->getMessage(),
                'debug' => [
                    'error' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                ],
            ], 500);
        }
    }

    /**
     * =========================
     * VERIFIKASI EMAIL (Link)
     * =========================
     */
    public function verify(Request $request, $token, $code = null)
    {
        Log::info('=== VERIFY EMAIL ATTEMPT ===');
        Log::info('Token: ' . $token);
        Log::info('Code: ' . ($code ?? 'NULL'));

        // Cari user berdasarkan token
        $user = User::where('verification_token', $token)->first();

        if (!$user) {
            Log::error('User not found for token: ' . $token);
            return redirect('/login')->with([
                'alert_type' => 'error',
                'alert_title' => 'Verifikasi Gagal',
                'alert_message' => 'Token verifikasi tidak valid atau sudah digunakan.',
            ]);
        }

        Log::info('User found: ' . $user->email);

        // Cek apakah token masih valid
        if (!$user->verificationTokenIsValid()) {
            Log::error('Token expired for user: ' . $user->email);
            return redirect('/login')->with([
                'alert_type' => 'error',
                'alert_title' => 'Token Kadaluarsa',
                'alert_message' => 'Token verifikasi telah kadaluarsa. Silakan minta kirim ulang.',
            ]);
        }

        // Verifikasi dengan kode (jika ada)
        if ($code) {
            $storedCode = session('verification_code_' . $user->id);
            Log::info('Stored code: ' . ($storedCode ?? 'NULL'));
            Log::info('Input code: ' . $code);
            
            if ($storedCode !== $code) {
                Log::error('Code mismatch for user: ' . $user->email);
                // Redirect ke halaman input kode manual
                session(['verification_email' => $user->email]);
                return redirect('/verify-code')->with([
                    'alert_type' => 'error',
                    'alert_title' => 'Kode Salah',
                    'alert_message' => 'Kode verifikasi tidak valid. Silakan masukkan kode manual.',
                ]);
            }
        }

        // Jika tidak ada code parameter, redirect ke halaman input code
        if (!$code) {
            session(['verification_email' => $user->email]);
            return redirect('/verify-code');
        }

        // Mark as verified
        $user->markAsVerified();
        Log::info('User marked as verified: ' . $user->email);
        
        // Hapus session code
        session()->forget('verification_code_' . $user->id);
        session()->forget('verification_email');
        
        // Auto login setelah verifikasi
        Auth::login($user);
        Log::info('User auto logged in: ' . $user->email);

        return redirect('/mahasiswa')->with([
            'alert_type' => 'success',
            'alert_title' => 'Verifikasi Berhasil!',
            'alert_message' => 'Akun Anda telah aktif. Selamat datang di LMS FKIP!',
        ]);
    }

    /**
     * =========================
     * MANUAL CODE VERIFICATION
     * =========================
     */
    public function verifyByCode(Request $request)
    {
        Log::info('=== MANUAL CODE VERIFICATION ===');
        Log::info('Email: ' . $request->email);
        Log::info('Code: ' . $request->full_code);
        
        $request->validate([
            'email' => 'required|email|exists:users,email',
            'full_code' => 'required|string|size:6',
        ]);
        
        $user = User::where('email', $request->email)->first();
        
        if (!$user) {
            Log::error('User not found for code verification: ' . $request->email);
            return response()->json([
                'success' => false,
                'message' => 'Email tidak ditemukan',
            ], 404);
        }
        
        // Cek kode dari session
        $storedCode = session('verification_code_' . $user->id);
        $inputCode = strtoupper($request->full_code);
        
        Log::info('Stored code: ' . ($storedCode ?? 'NULL'));
        Log::info('Input code: ' . $inputCode);
        
        if (!$storedCode || $storedCode !== $inputCode) {
            Log::error('Code mismatch for user: ' . $user->email);
            return response()->json([
                'success' => false,
                'message' => 'Kode verifikasi salah atau sudah kadaluarsa',
            ], 422);
        }
        
        // Cek apakah token masih valid
        if (!$user->verificationTokenIsValid()) {
            Log::error('Token expired for user: ' . $user->email);
            return response()->json([
                'success' => false,
                'message' => 'Kode verifikasi telah kadaluarsa',
            ], 422);
        }
        
        // Mark as verified
        $user->markAsVerified();
        Log::info('User marked as verified: ' . $user->email);
        
        // Hapus session code
        session()->forget('verification_code_' . $user->id);
        session()->forget('verification_email');
        
        // Auto login setelah verifikasi
        Auth::login($user);
        Log::info('User auto logged in: ' . $user->email);
        
        return response()->json([
            'success' => true,
            'message' => 'Verifikasi berhasil! Akun Anda sekarang aktif.',
            'redirect' => '/mahasiswa',
        ]);
    }

    /**
     * =========================
     * VERIFICATION NOTICE VIEW
     * =========================
     */
    public function showVerificationNotice(Request $request)
    {
        $email = $request->query('email', '');
        Log::info('Verification notice shown for: ' . $email);
        
        // Jika ada email di query, simpan di session
        if ($email) {
            session(['verification_email' => $email]);
        }
        
        return view('auth.verification-notice', compact('email'));
    }

    /**
     * =========================
     * VERIFICATION CODE FORM VIEW
     * =========================
     */
    public function showVerificationCodeForm(Request $request)
    {
        $email = $request->query('email', session('verification_email', ''));
        
        // Jika tidak ada email di session/query, redirect ke login
        if (!$email) {
            return redirect('/login')->with([
                'alert_type' => 'warning',
                'alert_title' => 'Akses Ditolak',
                'alert_message' => 'Silakan login atau register terlebih dahulu',
            ]);
        }
        
        Log::info('Verification code form shown for: ' . $email);
        
        // Simpan email di session jika dari query
        if ($request->query('email')) {
            session(['verification_email' => $email]);
        }
        
        return view('auth.verify-code', compact('email'));
    }

    /**
     * =========================
     * RESEND VERIFICATION
     * =========================
     */
    public function resendVerification(Request $request)
    {
        Log::emergency('=== RESEND HIT === Email: ' . $request->email);
        Log::info('=== RESEND VERIFICATION ===');
        Log::info('Email: ' . $request->email);
        
        $request->validate([
            'email' => 'required|email|exists:users,email',
        ]);

        $user = User::where('email', $request->email)->first();
        Log::info('User found: ' . ($user ? 'YES' : 'NO'));

        if ($user->isVerified()) {
            Log::warning('User already verified: ' . $user->email);
            return response()->json([
                'success' => false,
                'message' => 'Email sudah diverifikasi.',
            ], 422);
        }

        // Generate new token
        $verificationToken = $user->generateVerificationToken();
        $verificationCode = strtoupper(Str::random(6));
        
        Log::info('New token: ' . $verificationToken);
        Log::info('New code: ' . $verificationCode);
        
        // Simpan kode baru di session
        session(['verification_code_' . $user->id => $verificationCode]);
        session(['verification_email' => $user->email]);
        
        // Kirim email
        $verificationUrl = url("/verify-email/{$verificationToken}/{$verificationCode}");
        
        try {
            Mail::to($user->email)->send(new VerificationEmail(
                $user, 
                $verificationUrl, 
                $verificationCode
            ));
            Log::info('Resend email SENT');
            
        } catch (\Exception $e) {
            Log::error('Resend email FAILED: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengirim email: ' . $e->getMessage(),
            ], 500);
        }

        return response()->json([
            'success' => true,
            'message' => 'Email verifikasi telah dikirim ulang.',
            'debug' => [
                'user_id' => $user->id,
                'email' => $user->email,
            ],
        ]);
    }

    /**
     * =========================
     * LOGOUT
     * =========================
     */
    public function logout(Request $request)
    {
        Log::info('User logout: ' . Auth::user()->email);
        
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login')->with([
            'alert_type'    => 'success',
            'alert_title'   => 'Logout Berhasil',
            'alert_message' => 'Anda telah keluar dari sistem',
        ]);
    }

    /**
     * =========================
     * VERIFY FROM SESSION (For AJAX)
     * =========================
     */
    public function verifyFromSession(Request $request)
    {
        $email = session('verification_email');
        
        if (!$email) {
            return response()->json([
                'success' => false,
                'message' => 'Sesi verifikasi tidak ditemukan',
            ], 404);
        }
        
        $user = User::where('email', $email)->first();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User tidak ditemukan',
            ], 404);
        }
        
        return response()->json([
            'success' => true,
            'email' => $user->email,
            'name' => $user->name,
            'is_verified' => $user->isVerified(),
        ]);
    }
}