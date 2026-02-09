<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
// use App\Models\User; // Removed dependency
use App\Models\Dosen;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use App\Models\Kelas;
use App\Models\Materi;
use App\Models\Tugas;
use App\Models\Presensi;

class AdminDosenController extends Controller
{
    public function index()
    {
        // Fetch directly from Dosen table without joining Users
        $dosen = DB::table('dosen')
            ->leftJoin('kelas', 'dosen.id_dosen', '=', 'kelas.id_dosen')
            ->select(
                'dosen.id_dosen', 
                'dosen.nama', // Use nama from dosen table
                'dosen.nip', 
                'dosen.prodi',
                DB::raw('COUNT(kelas.id_kelas) as jumlah_kelas')
            )
            ->groupBy('dosen.id_dosen', 'dosen.nama', 'dosen.nip', 'dosen.prodi')
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $dosen
        ]);
    }

    public function show($id)
    {
        // Fetch Dosen directly
        $dosen = Dosen::where('id_dosen', $id)->firstOrFail();

        // Calculate Stats
        $totalClasses = Kelas::where('id_dosen', $id)->count();
        $uploadCount = Materi::where('id_dosen', $id)->count();
        $totalTugas = Tugas::where('id_dosen', $id)->count();
        
        // Count presensi linked via classes taught by this lecturer
        $totalPresensi = 0;
        try {
            // Find all classes taught by this lecturer
            // We assume that Presensi links to a class code. If Presensi has 'kode_matkul', we check if that matches any class code taught by this lecturer.
            // Dosen -> Kelas (has kode_mata_kuliah) -> Presensi (has kode_matkul)
            
            // Get all kode_mata_kuliah for this lecturer's classes
            // Assuming 'kode_mata_kuliah' is the column in Kelas table (Step 79 confirmed)
            // And assuming Presensi uses 'kode_matkul' (Step 117 confirmed)
            
            $kelasCodes = Kelas::where('id_dosen', $id)->pluck('kode_mata_kuliah')->filter()->toArray();
            
            if (!empty($kelasCodes)) {
                $totalPresensi = Presensi::whereIn('kode_matkul', $kelasCodes)->count();
            }
        } catch (\Exception $e) {
            $totalPresensi = 0;
        }

        // Mock Performance
        // In a real app, calculate average rating or task completion here
        $performanceScore = 4.8; 

        // Join Date
        // Since User created_at is not available, try Dosen created_at, or default to current year
        $joinDate = $dosen->created_at ? $dosen->created_at->format('Y') : date('Y');

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $dosen->id_dosen,
                'name' => $dosen->nama,
                'nip' => $dosen->nip,
                'prodi' => $dosen->prodi,
                'email' => '-', // Email not available in Dosen table
                'joinDate' => $joinDate,
                'password' => '', // Don't send password
                'stats' => [
                    'totalClasses' => $totalClasses,
                    'totalStudents' => 0, // Placeholder
                    'uploadCount' => $uploadCount,     
                    'totalTugas' => $totalTugas,       
                    'totalPresensi' => $totalPresensi, 
                    'performanceScore' => $performanceScore
                ]
            ]
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama' => 'required|string|max:255',
            'nip' => 'required|string|unique:dosen,nip',
            'password' => 'required|min:6',
            'prodi' => 'required|string',
        ]);

        return DB::transaction(function () use ($request) {
            // Create Dosen directly
            $dosen = new Dosen();
            $dosen->nama = $request->nama;
            $dosen->nip = $request->nip;
            $dosen->prodi = $request->prodi;
            $dosen->password = $request->password; // mutator handles hashing
            $dosen->save();
            
            // Note: user_id is NOT set because Dosen table doesn't have it in target schema

            return response()->json([
                'success' => true,
                'message' => 'Dosen created directly',
                'id' => $dosen->id_dosen
            ]);
        });
    }

    public function update(Request $request, $id)
    {
        $dosen = Dosen::findOrFail($id);

        $request->validate([
            'nama' => 'required|string|max:255',
            'nip' => 'required|string|unique:dosen,nip,' . $id . ',id_dosen',
            'prodi' => 'required|string',
        ]);

        return DB::transaction(function () use ($request, $dosen) {
            $dosen->nama = $request->nama;
            $dosen->nip = $request->nip;
            $dosen->prodi = $request->prodi;
            
            if ($request->has('password') && !empty($request->password)) {
                $dosen->password = $request->password; // mutator handles hashing
            }
            
            $dosen->save();

            return response()->json([
                'success' => true,
                'message' => 'Dosen updated'
            ]);
        });
    }

    public function destroy($id)
    {
        $dosen = Dosen::findOrFail($id);
        
        return DB::transaction(function () use ($dosen) {
            $dosen->delete();
            // No User to delete

            return response()->json([
                'success' => true,
                'message' => 'Dosen deleted'
            ]);
        });
    }
}
