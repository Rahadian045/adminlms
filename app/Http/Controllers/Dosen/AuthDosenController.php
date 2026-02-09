<?php

namespace App\Http\Controllers\Dosen;

use App\Http\Controllers\Controller;
use App\Models\Dosen;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthDosenController extends Controller
{
   

   public function login(Request $request)
{
    $request->validate([
        'nip' => 'required',
        'password' => 'required'
    ]);

    $dosen = Dosen::where('nip', $request->nip)->first();

    if (!$dosen) {
        return response()->json([
            'message' => 'NIP tidak terdaftar'
        ], 401);
    }

    if (!Hash::check($request->password, $dosen->password)) {
        return response()->json([
            'message' => 'Password salah'
        ], 401);
    }

    // 🔁 LOGIN KE GUARD DOSEN
    Auth::guard('dosen')->login($dosen);

    return response()->json([
        'message'  => 'Login berhasil',
        'redirect' => route('dosen.dashboard')
    ]);
}



  // AuthDosenController.php
public function logout(Request $request)
{
    Auth::guard('dosen')->logout();
    
    $request->session()->invalidate();
    $request->session()->regenerateToken();

    // Untuk API request (dari React)
    if ($request->expectsJson() || $request->is('api/*') || $request->ajax()) {
        return response()->json([
            'message' => 'Logout berhasil',
            'redirect' => route('dosen.login') // Gunakan named route
        ]);
    }

    // Untuk regular request - redirect ke login dosen page
    return redirect()->route('dosen.login');
}
}
