<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminPresensiController extends Controller
{
    public function index()
    {
        $presensi = DB::table('presensi')
            ->leftJoin('users', 'presensi.id_mahasiswa', '=', 'users.id')
            ->leftJoin('kelas', 'presensi.id_kelas', '=', 'kelas.id_kelas')
            ->select(
                'presensi.*',
                'users.name as mahasiswa_name',
                'users.nim',
                'kelas.nama_kelas',
                'kelas.kode_mata_kuliah',
                'kelas.nama_mata_kuliah'
            )
            ->orderBy('presensi.tanggal', 'desc')
            ->when(request('dosen_id'), function($query) {
                return $query->where('kelas.id_dosen', request('dosen_id'));
            })
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $presensi
        ]);
    }

    public function statistik()
    {
        $stats = DB::select("
            SELECT 
                k.nama_kelas,
                k.kode_mata_kuliah,
                COUNT(DISTINCT p.id_mahasiswa) as total_mahasiswa,
                COUNT(p.id_presensi) as total_presensi,
                SUM(CASE WHEN p.status = 'hadir' THEN 1 ELSE 0 END) as total_hadir,
                SUM(CASE WHEN p.status = 'izin' THEN 1 ELSE 0 END) as total_izin,
                SUM(CASE WHEN p.status = 'sakit' THEN 1 ELSE 0 END) as total_sakit,
                SUM(CASE WHEN p.status = 'alpha' THEN 1 ELSE 0 END) as total_alpha
            FROM kelas k
            LEFT JOIN presensi p ON k.id_kelas = p.id_kelas
            GROUP BY k.id_kelas, k.nama_kelas, k.kode_mata_kuliah
        ");

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }
}
