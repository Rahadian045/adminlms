<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminKelasMahasiswaController extends Controller
{
    public function index()
    {
        $kelasMahasiswa = DB::table('kelas_mahasiswa')
            ->leftJoin('users', 'kelas_mahasiswa.id_mahasiswa', '=', 'users.id')
            ->leftJoin('kelas', 'kelas_mahasiswa.id_kelas', '=', 'kelas.id_kelas')
            ->select(
                'kelas_mahasiswa.*',
                'users.name as mahasiswa_name',
                'users.nim',
                'kelas.nama_kelas',
                'kelas.kode_mata_kuliah'
            )
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $kelasMahasiswa
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'id_mahasiswa' => 'required|exists:users,id',
            'id_kelas' => 'required|exists:kelas,id_kelas',
        ]);

        $id = DB::table('kelas_mahasiswa')->insertGetId([
            'id_mahasiswa' => $request->id_mahasiswa,
            'id_kelas' => $request->id_kelas,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Student added to class',
            'id' => $id
        ]);
    }

    public function update(Request $request, $id)
    {
        DB::table('kelas_mahasiswa')->where('id_kelas_mahasiswa', $id)->update([
            'id_mahasiswa' => $request->id_mahasiswa,
            'id_kelas' => $request->id_kelas,
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Class membership updated'
        ]);
    }

    public function destroy($id)
    {
        DB::table('kelas_mahasiswa')->where('id_kelas_mahasiswa', $id)->delete();
        return response()->json([
            'success' => true,
            'message' => 'Student removed from class'
        ]);
    }
}
