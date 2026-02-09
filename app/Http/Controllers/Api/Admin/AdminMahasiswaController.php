<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminMahasiswaController extends Controller
{
    public function index()
    {
        $mahasiswa = User::whereNotNull('nim')
            ->with('kelasMahasiswa')
            ->orderBy('created_at', 'desc')
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $mahasiswa
        ]);
    }

    public function listKelasMahasiswa()
    {
        $kelas = \App\Models\KelasMahasiswa::orderBy('angkatan', 'desc')
            ->orderBy('program_studi')
            ->orderBy('kelas')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $kelas
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'nim' => 'required|string|unique:users,nim',
            'password' => 'required|min:6',
            'id_kelas_mahasiswa' => 'nullable|exists:kelas_mahasiswa,id',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'nim' => $request->nim,
            'id_kelas_mahasiswa' => $request->id_kelas_mahasiswa,
            'password' => Hash::make($request->password),
            'foto' => 'default_mahasiswa.png',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Mahasiswa created',
            'id' => $user->id
        ]);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $id,
            'nim' => 'required|string|unique:users,nim,' . $id,
        ]);

        $user->name = $request->name;
        $user->email = $request->email;
        $user->nim = $request->nim;
        
        if ($request->has('id_kelas_mahasiswa')) {
            $user->id_kelas_mahasiswa = $request->id_kelas_mahasiswa;
        }

        if ($request->has('password') && !empty($request->password)) {
            $user->password = Hash::make($request->password);
        }

        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Mahasiswa updated'
        ]);
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'Mahasiswa deleted'
        ]);
    }
}
