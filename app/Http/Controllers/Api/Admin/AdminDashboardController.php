<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    public function index()
    {
        $stats = [
            'total_admins' => DB::table('admin')->count(),
            'total_users' => DB::table('users')->count(),
            'total_dosen' => DB::table('dosen')->count(),
            'total_mahasiswa' => DB::table('users')->count(),
            'total_kelas' => DB::table('kelas')->count(),
            'total_materi' => DB::table('materi')->count(),
            'total_tugas' => DB::table('tugas')->count(),
            'total_presensi' => DB::table('presensis')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }
}
