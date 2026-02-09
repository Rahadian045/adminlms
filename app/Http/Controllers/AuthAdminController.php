<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Session;
use App\Models\Admin;

class AuthAdminController extends Controller
{
    /**
     * Show the login form for admin
     */
    public function showLoginForm()
    {
        return view('auth-admin.login');
    }

    /**
     * Handle admin login
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string'
        ]);

        // Coba autentikasi menggunakan guard 'admin'
        $credentials = $request->only('email', 'password');
        
        if (Auth::guard('admin')->attempt($credentials, $request->filled('remember'))) {
            $request->session()->regenerate();
            
            // Ambil data admin
            $admin = Auth::guard('admin')->user();
            
            // Session flash untuk React (jika menggunakan SweetAlert)
            Session::flash('flashAlert', [
                'type' => 'success',
                'title' => 'Login Berhasil',
                'message' => 'Selamat datang, Admin!'
            ]);

            return response()->json([
                'success' => true,
                'redirect' => route('admin.dashboard'),
                'user' => [
                    'id' => $admin->id_admin,
                    'email' => $admin->email,
                    'prodi' => $admin->prodi ?? null
                ]
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Email atau password salah. Pastikan Anda login sebagai admin.'
        ], 401);
    }

    /**
     * Handle admin logout
     */
    public function logout(Request $request)
    {
        Auth::guard('admin')->logout();
        
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        // Untuk request API (React)
        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'redirect' => route('admin.login')
            ]);
        }

        return redirect()->route('admin.login');
    }

    /**
     * Get authenticated admin data (for API)
     */
    public function me(Request $request)
    {
        $admin = Auth::guard('admin')->user();
        
        if (!$admin) {
            return response()->json([
                'error' => 'Unauthorized'
            ], 401);
        }

        return response()->json([
            'id' => $admin->id_admin,
            'email' => $admin->email,
            'prodi' => $admin->prodi ?? null,
            'foto' => $admin->foto ?? null
        ]);
    }
}