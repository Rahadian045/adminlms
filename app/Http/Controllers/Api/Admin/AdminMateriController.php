<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Models\Materi;
use App\Models\Kelas;

class AdminMateriController extends Controller
{
    public function index()
    {
        $materi = Materi::leftJoin('dosen', 'materi.id_dosen', '=', 'dosen.id_dosen')
            ->leftJoin('kelas', 'materi.id_kelas', '=', 'kelas.id_kelas')
            ->select(
                'materi.*',
                'dosen.nama as dosen_name',
                'kelas.nama_kelas',
                'kelas.kode_mata_kuliah',
                'kelas.nama_mata_kuliah'
            )
            ->orderBy('materi.uploaded_at', 'desc')
            ->when(request('dosen_id'), function($query) {
                return $query->where('materi.id_dosen', request('dosen_id'));
            })
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $materi
        ]);
    }

    public function show($id)
    {
        $materi = Materi::find($id);
        if (!$materi) {
            return response()->json(['success' => false, 'message' => 'Materi not found'], 404);
        }
        return response()->json(['success' => true, 'data' => $materi]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'judul_materi' => 'required|string|max:255',
            'deskripsi_materi' => 'nullable|string',
            'pertemuan' => 'nullable|integer|min:1|max:99',
            'id_kelas' => 'required|exists:kelas,id_kelas',
            'file_materi' => 'nullable|file|mimes:pdf,ppt,pptx,doc,docx|max:20480',
            'video_materi' => 'nullable|file|mimes:mp4,webm,mov,avi|max:102400',
        ]);

        $kelas = Kelas::find($request->id_kelas);
        if (!$kelas) {
            return response()->json(['success' => false, 'message' => 'Kelas not found'], 404);
        }

        $file = null;
        $video = null;

        if ($request->hasFile('file_materi')) {
            $file = $request->file('file_materi')->store('materi/file', 'public');
        }

        if ($request->hasFile('video_materi')) {
            $video = $request->file('video_materi')->store('materi/video', 'public');
        }

        // Auto pertemuan
        $pertemuan = $request->pertemuan;
        if (!$pertemuan) {
            $lastPertemuan = Materi::where('id_kelas', $request->id_kelas)
                ->where('id_dosen', $kelas->id_dosen)
                ->max('pertemuan');
            $pertemuan = $lastPertemuan ? $lastPertemuan + 1 : 1;
        }

        $materi = Materi::create([
            'judul_materi' => $request->judul_materi,
            'deskripsi_materi' => $request->deskripsi_materi,
            'pertemuan' => $pertemuan,
            'file_materi' => $file,
            'video_materi' => $video,
            'id_kelas' => $request->id_kelas,
            'kode_matkul' => $kelas->kode_mata_kuliah,
            'id_dosen' => $kelas->id_dosen, // Auto assign from class
            'uploaded_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Materi created successfully',
            'data' => $materi
        ]);
    }

    public function update(Request $request, $id)
    {
        $materi = Materi::find($id);
        if (!$materi) {
            return response()->json(['success' => false, 'message' => 'Materi not found'], 404);
        }

        $request->validate([
            'judul_materi' => 'required|string|max:255',
            'deskripsi_materi' => 'nullable|string',
            'pertemuan' => 'nullable|integer|min:1|max:99',
            'id_kelas' => 'required|exists:kelas,id_kelas',
            'file_materi' => 'nullable|file|mimes:pdf,ppt,pptx,doc,docx|max:20480',
            'video_materi' => 'nullable|file|mimes:mp4,webm,mov,avi|max:102400',
        ]);

        $kelas = Kelas::find($request->id_kelas);
        
        $data = [
            'judul_materi' => $request->judul_materi,
            'deskripsi_materi' => $request->deskripsi_materi,
            'pertemuan' => $request->pertemuan,
            'id_kelas' => $request->id_kelas,
            'id_dosen' => $kelas ? $kelas->id_dosen : $materi->id_dosen, // Update dosen if class changes
            'kode_matkul' => $kelas ? $kelas->kode_mata_kuliah : $materi->kode_matkul,
        ];

        // Handle file upload
        if ($request->hasFile('file_materi')) {
            if ($materi->file_materi) {
                Storage::disk('public')->delete($materi->file_materi);
            }
            $data['file_materi'] = $request->file('file_materi')->store('materi/file', 'public');
            $data['video_materi'] = null; // Clear video if file uploaded
        }

        if ($request->hasFile('video_materi')) {
            if ($materi->video_materi) {
                Storage::disk('public')->delete($materi->video_materi);
            }
            $data['video_materi'] = $request->file('video_materi')->store('materi/video', 'public');
            $data['file_materi'] = null; // Clear file if video uploaded
        }

        $materi->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Materi updated successfully'
        ]);
    }

    public function destroy($id)
    {
        $materi = Materi::find($id);
        if (!$materi) {
            return response()->json(['success' => false, 'message' => 'Materi not found'], 404);
        }

        if ($materi->file_materi) {
            Storage::disk('public')->delete($materi->file_materi);
        }
        
        if ($materi->video_materi) {
            Storage::disk('public')->delete($materi->video_materi);
        }

        $materi->delete();

        return response()->json([
            'success' => true,
            'message' => 'Materi deleted successfully'
        ]);
    }
}
