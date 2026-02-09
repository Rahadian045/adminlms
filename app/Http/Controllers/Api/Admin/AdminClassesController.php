<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminClassesController extends Controller
{
    public function index()
    {
        $classes = DB::table('kelas')
            ->leftJoin('dosen', 'kelas.id_dosen', '=', 'dosen.id_dosen')
            ->leftJoin('users', 'dosen.user_id', '=', 'users.id')
            ->select('kelas.*', 'users.name as dosen_name')
            ->when(request('dosen_id'), function($query) {
                return $query->where('kelas.id_dosen', request('dosen_id'));
            })
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $classes
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_kelas' => 'required|string|max:20',
            'kode_mata_kuliah' => 'required|string|max:50',
            'nama_mata_kuliah' => 'required|string|max:100',
        ]);

        $id = DB::table('kelas')->insertGetId([
            'nama_kelas' => $request->nama_kelas,
            'kode_mata_kuliah' => $request->kode_mata_kuliah,
            'nama_mata_kuliah' => $request->nama_mata_kuliah,
            'prodi' => $request->prodi,
            'angkatan' => $request->angkatan,
            'id_dosen' => $request->id_dosen,
            'id_kelas_mahasiswa' => $request->id_kelas_mahasiswa,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Class created',
            'id' => $id
        ]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'nama_kelas' => 'required|string|max:20',
            'kode_mata_kuliah' => 'required|string|max:50',
            'nama_mata_kuliah' => 'required|string|max:100',
        ]);

        DB::table('kelas')->where('id_kelas', $id)->update([
            'nama_kelas' => $request->nama_kelas,
            'kode_mata_kuliah' => $request->kode_mata_kuliah,
            'nama_mata_kuliah' => $request->nama_mata_kuliah,
            'prodi' => $request->prodi,
            'angkatan' => $request->angkatan,
            'id_dosen' => $request->id_dosen,
            'id_kelas_mahasiswa' => $request->id_kelas_mahasiswa,
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Class updated'
        ]);
    }

    public function destroy($id)
    {
        DB::table('kelas')->where('id_kelas', $id)->delete();
        return response()->json([
            'success' => true,
            'message' => 'Class deleted'
        ]);
    }
}
