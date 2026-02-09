<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class AdminTugasController extends Controller
{
    public function index()
    {
        $tugas = DB::table('tugas')
            ->leftJoin('dosen', 'tugas.id_dosen', '=', 'dosen.id_dosen')
            ->leftJoin('kelas', 'tugas.id_kelas', '=', 'kelas.id_kelas')
            ->select(
                'tugas.*',
                'dosen.nama as dosen_name',
                'kelas.nama_kelas',
                'kelas.kode_mata_kuliah',
                'kelas.nama_mata_kuliah'
            )
            ->orderBy('tugas.deadline', 'desc')
            ->when(request('dosen_id'), function($query) {
                return $query->where('tugas.id_dosen', request('dosen_id'));
            })
            ->get()
            ->map(function($t) {
                // Safer JSON decode
                $soalArray = isset($t->soal) ? (json_decode($t->soal, true) ?: []) : [];
                
                // Calculate score from questions if total_skor is 0 or missing
                $totalSkor = isset($t->total_skor) ? floatval($t->total_skor) : 0;
                
                if ($totalSkor <= 0 && !empty($soalArray)) {
                    $totalSkor = array_reduce($soalArray, function($carry, $item) {
                        return $carry + (isset($item['skor']) ? floatval($item['skor']) : 0);
                    }, 0);
                }

                return [
                    'id_tugas' => $t->id_tugas,
                    'nama_soal' => $t->nama_soal,
                    'tipe_soal' => $t->tipe_soal,
                    'kode_matkul' => $t->kode_matkul ?? '-',
                    'kode_mata_kuliah' => $t->kode_mata_kuliah ?? '-', 
                    'nama_mata_kuliah' => $t->nama_mata_kuliah ?? '-',
                    'nama_kelas' => $t->nama_kelas ?? 'Kelas Dihapus',
                    'dosen_name' => $t->dosen_name ?? '-',
                    'deadline' => $t->deadline,
                    'status' => $t->status,
                    'jumlah_soal' => count($soalArray),
                    'total_skor' => $totalSkor,
                    'soal' => $soalArray, 
                    'created_at' => $t->created_at,
                    'updated_at' => $t->updated_at,
                ];
            });
        
        $totalTugas = $tugas->count();
        $tugasAktif = $tugas->where('status', 'aktif')->count();
        $tugasTidakAktif = $tugas->where('status', 'tidak_aktif')->count();
        $averageScore = $tugas->avg('total_skor');
            
        return response()->json([
            'success' => true,
            'data' => $tugas,
            'statistics' => [
                'total' => $totalTugas,
                'aktif' => $tugasAktif,
                'tidak_aktif' => $tugasTidakAktif,
                'average_score' => round($averageScore, 2)
            ]
        ]);
    }

    public function show($id)
    {
        $tugas = DB::table('tugas')
            ->leftJoin('dosen', 'tugas.id_dosen', '=', 'dosen.id_dosen')
            ->leftJoin('kelas', 'tugas.id_kelas', '=', 'kelas.id_kelas')
            ->select(
                'tugas.*',
                'dosen.nama as dosen_name',
                'kelas.nama_kelas',
                'kelas.kode_mata_kuliah',
                'kelas.nama_mata_kuliah'
            )
            ->where('tugas.id_tugas', $id)
            ->first();

        if (!$tugas) {
            return response()->json([
                'success' => false,
                'message' => 'Tugas not found'
            ], 404);
        }

        $tugas->soal = isset($tugas->soal) ? (json_decode($tugas->soal, true) ?: []) : [];
        $tugas->jumlah_soal = count($tugas->soal);
        
        // Recalculate total score if needed
        $calculatedScore = array_reduce($tugas->soal, function($carry, $item) {
            return $carry + (isset($item['skor']) ? floatval($item['skor']) : 0);
        }, 0);
        
        $tugas->total_skor = isset($tugas->total_skor) && floatval($tugas->total_skor) > 0 
            ? $tugas->total_skor 
            : $calculatedScore;

        return response()->json([
            'success' => true,
            'data' => $tugas
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama_soal' => 'required|string|max:255',
            'id_kelas' => 'required|exists:kelas,id_kelas',
            'status' => 'required|in:aktif,tidak_aktif',
            'deadline' => 'nullable|date',
            'soals' => 'required|array',
            'soals.*.soal' => 'required|string',
            'soals.*.tipe_soal' => 'required|in:pilihan_ganda,essay',
            'soals.*.skor' => 'required|numeric|min:0',
        ]);

        $kelas = DB::table('kelas')->where('id_kelas', $request->id_kelas)->first();
        if (!$kelas) {
            return response()->json(['success' => false, 'message' => 'Kelas not found'], 404);
        }

        $tipe_soal = 'pilihan_ganda';
        if (!empty($request->soals)) {
            $tipe_soal = $request->soals[0]['tipe_soal'];
        }

        // Calculate total score
        $totalSkor = array_sum(array_column($request->soals, 'skor'));

        $insertData = [
            'nama_soal' => $request->nama_soal,
            'tipe_soal' => $tipe_soal, 
            'soal' => json_encode($request->soals), 
            // Removed 'skor_per_soal' in case column doesn't exist
            'total_skor' => $totalSkor,
            'opsi_jawaban' => null, 
            'jawaban_benar' => null,
            'id_kelas' => $request->id_kelas,
            'id_dosen' => $kelas->id_dosen, // Assuming nullable if not set
            'kode_matkul' => $kelas->kode_mata_kuliah, 
            'deadline' => $request->deadline,
            'status' => $request->status,
            'created_at' => now(),
            'updated_at' => now(),
        ];

        $id = DB::table('tugas')->insertGetId($insertData);

        return response()->json([
            'success' => true,
            'message' => 'Tugas created successfully',
            'id' => $id
        ]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'nama_soal' => 'required|string|max:255',
            'id_kelas' => 'required|exists:kelas,id_kelas',
            'status' => 'required|in:aktif,tidak_aktif',
            'deadline' => 'nullable|date',
            'soals' => 'nullable|array',
        ]);

        $updateData = [
            'nama_soal' => $request->nama_soal,
            'status' => $request->status,
            'deadline' => $request->deadline,
            'id_kelas' => $request->id_kelas,
            'updated_at' => now(),
        ];

        $kelas = DB::table('kelas')->where('id_kelas', $request->id_kelas)->first();
        if ($kelas) {
            $updateData['id_dosen'] = $kelas->id_dosen;
            $updateData['kode_matkul'] = $kelas->kode_mata_kuliah;
        }

        if ($request->has('soals')) {
            $updateData['soal'] = json_encode($request->soals);
            // Removed 'skor_per_soal'
            $updateData['total_skor'] = array_sum(array_column($request->soals, 'skor'));
            
            if (!empty($request->soals)) {
                $updateData['tipe_soal'] = $request->soals[0]['tipe_soal'];
            }
        }

        DB::table('tugas')->where('id_tugas', $id)->update($updateData);

        return response()->json([
            'success' => true,
            'message' => 'Tugas updated successfully'
        ]);
    }

    public function destroy($id)
    {
        DB::table('tugas')->where('id_tugas', $id)->delete();
        return response()->json([
            'success' => true,
            'message' => 'Assignment deleted'
        ]);
    }
}
