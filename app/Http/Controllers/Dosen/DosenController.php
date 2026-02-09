<?php

namespace App\Http\Controllers\Dosen;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use App\Models\Materi;
use App\Models\Presensi;
use App\Models\User;
use App\Models\Kelas;
use Illuminate\Http\Request;
use App\Models\Tugas;
use App\Models\KelasMahasiswa;
use App\Models\SimpanTugas;
use App\Models\DosenKelasAkses;
use App\Models\Dosen;
use Illuminate\Support\Facades\Storage; // 🔥 TAMBAHKAN INI
use Illuminate\Support\Facades\Hash;
use App\Notifications\TugasBaruNotification;
class DosenController extends Controller
{


public function index()
{
    $dosenId = Auth::guard('dosen')->id();
    $dosen = Auth::guard('dosen')->user();
    
    \Log::info('🔄 Dashboard - Dosen ID:', ['dosen_id' => $dosenId]);
    
    // ========== KELAS DOSEN SENDIRI ==========
    // 1. Kelas yang dimiliki dosen sendiri
    $kelasSaya = Kelas::where('id_dosen', $dosenId)->get();
    
    // Kode matkul dari kelas sendiri
    $kodeMatkulSaya = $kelasSaya
        ->whereNotNull('kode_mata_kuliah')
        ->pluck('kode_mata_kuliah')
        ->unique()
        ->map(function($kode) {
            return trim($kode);
        })
        ->values();
    
    // ========== KELAS BERBAGI AKSES ==========
    // 2. Kelas yang diakses dari dosen lain
    $kelasAkses = DosenKelasAkses::with(['kelas', 'dosenPemilik'])
        ->where('dosen_diberi_akses_id', $dosenId)
        ->where('status', 'approved')
        ->get()
        ->map(function($akses) {
            return [
                'akses' => $akses,
                'kelas' => $akses->kelas,
                'dari_dosen' => $akses->dosenPemilik->nama,
                'hak_akses' => [
                    'materi' => $akses->akses_materi,
                    'tugas' => $akses->akses_tugas,
                    'presensi' => $akses->akses_presensi,
                    'nilai' => $akses->akses_nilai,
                ]
            ];
        });
    
    // Gabungkan semua kode matkul (milik sendiri + akses)
    $allKodeMatkul = $kodeMatkulSaya->merge(
        $kelasAkses->pluck('kelas.kode_mata_kuliah')
            ->filter()
            ->unique()
            ->map(fn($kode) => trim($kode))
    );
    
    // ========== HITUNG STATISTIK ==========
    
    // A. Statistik Kelas Sendiri
    $jumlahKelasSaya = $kelasSaya->count();
    $jumlahMateriSaya = Materi::where('id_dosen', $dosenId)->count();
    $jumlahTugasSaya = Tugas::where('id_dosen', $dosenId)->count();
    
    // B. Statistik dari Kelas Berbagi Akses
    $jumlahKelasAkses = $kelasAkses->count();
    
    // Hitung materi dari kelas akses
    $jumlahMateriAkses = 0;
    $jumlahTugasAkses = 0;
    
    foreach ($kelasAkses as $akses) {
        if ($akses['akses']->akses_materi) {
            $jumlahMateriAkses += Materi::where('id_kelas', $akses['kelas']->id_kelas)->count();
        }
        if ($akses['akses']->akses_tugas) {
            $jumlahTugasAkses += Tugas::where('id_kelas', $akses['kelas']->id_kelas)->count();
        }
    }
    
    // C. Gabungkan total
    $jumlahKelasTotal = $jumlahKelasSaya + $jumlahKelasAkses;
    $jumlahMateriTotal = $jumlahMateriSaya + $jumlahMateriAkses;
    $jumlahTugasTotal = $jumlahTugasSaya + $jumlahTugasAkses;
    
    // D. Hitung presensi dari semua kode matkul
    $jumlahPresensiTotal = 0;
    if ($allKodeMatkul->count() > 0) {
        $jumlahPresensiTotal = Presensi::whereIn('kode_matkul', $allKodeMatkul)->count();
    }
    
    // E. Hitung status tugas
    $tugasBelumDinilai = 0;
    $tugasSudahDinilai = 0;
    
    // Tugas dari kelas sendiri
    $semuaTugas = Tugas::where('id_dosen', $dosenId)->get();
    foreach ($semuaTugas as $tugas) {
        $dikumpulkan = $tugas->simpanTugas()->count();
        $dinilai = $tugas->simpanTugas()->where('status', 'dinilai')->count();
        $tugasSudahDinilai += $dinilai;
        $tugasBelumDinilai += ($dikumpulkan - $dinilai);
    }
    
    // Tugas dari kelas akses (jika punya akses nilai)
    foreach ($kelasAkses as $akses) {
        if ($akses['akses']->akses_nilai) {
            $tugasAkses = Tugas::where('id_kelas', $akses['kelas']->id_kelas)->get();
            foreach ($tugasAkses as $tugas) {
                $dikumpulkan = $tugas->simpanTugas()->count();
                $dinilai = $tugas->simpanTugas()->where('status', 'dinilai')->count();
                $tugasSudahDinilai += $dinilai;
                $tugasBelumDinilai += ($dikumpulkan - $dinilai);
            }
        }
    }
    
    \Log::info('🎯 FINAL Dashboard Stats:', [
        'dosen_id' => $dosenId,
        'kelas_saya' => $jumlahKelasSaya,
        'kelas_akses' => $jumlahKelasAkses,
        'kelas_total' => $jumlahKelasTotal,
        'materi_total' => $jumlahMateriTotal,
        'tugas_total' => $jumlahTugasTotal,
        'presensi_total' => $jumlahPresensiTotal,
        'tugas_belum_dinilai' => $tugasBelumDinilai,
        'tugas_sudah_dinilai' => $tugasSudahDinilai,
    ]);
    
    return view('dosen.dashboard', [
        'jumlahMateri' => $jumlahMateriTotal,
        'jumlahKelas' => $jumlahKelasTotal,
        'jumlahPresensi' => $jumlahPresensiTotal,
        'jumlahTugas' => $jumlahTugasTotal,
        'tugasBelumDinilai' => $tugasBelumDinilai,
        'tugasSudahDinilai' => $tugasSudahDinilai,
        
        // Data tambahan untuk React
        'kelasSaya' => $kelasSaya,
        'kelasAkses' => $kelasAkses,
        'dosen' => $dosen,
    ]);
}
// Tambahkan method ini sebelum atau sesudah method updateProfile
public function profile()
{
    $dosen = Auth::guard('dosen')->user();
    
    // Buat array untuk debug
    $debugInfo = [
        'raw_gambar' => $dosen->gambar,
        'storage_path' => storage_path('app/public'),
        'public_path' => public_path(),
        'gambar_exists' => null
    ];
    
    // Cek apakah file foto ada di storage
    $fotoUrl = '/images/default-avatar.png';
    $hasValidFoto = false;
    
    if (!empty($dosen->gambar)) {
        try {
            // Bersihkan path
            $gambarPath = str_replace('/storage/', '', $dosen->gambar);
            
            // Cek apakah file ada
            if (Storage::disk('public')->exists($gambarPath)) {
                $fotoUrl = '/storage/' . $gambarPath;
                $hasValidFoto = true;
                $debugInfo['gambar_exists'] = true;
                $debugInfo['gambar_path'] = $gambarPath;
            } else {
                $debugInfo['gambar_exists'] = false;
                
                // Coba format lain
                if (str_starts_with($dosen->gambar, 'http')) {
                    $fotoUrl = $dosen->gambar;
                    $hasValidFoto = true;
                } elseif (file_exists(public_path($dosen->gambar))) {
                    $fotoUrl = $dosen->gambar;
                    $hasValidFoto = true;
                }
            }
        } catch (\Exception $e) {
            $debugInfo['error'] = $e->getMessage();
        }
    }
    
    // Log untuk debugging
    \Log::info('Profile photo check:', $debugInfo);
    
    // Siapkan data untuk view
    $userData = [
        'id_dosen' => $dosen->id_dosen,
        'nama_dosen' => $dosen->nama,
        'nama' => $dosen->nama,
        'nip' => $dosen->nip,
        'prodi' => $dosen->prodi,
        'email' => $dosen->email,
        'matkul' => $dosen->matkul,
        
        // Data foto
        'foto' => $fotoUrl,
        'foto_raw' => $dosen->gambar,
        'foto_url' => $fotoUrl,
        'has_foto' => $hasValidFoto,
        'foto_path' => $dosen->gambar,
        
        // Metadata
        'updated_at' => $dosen->updated_at ?? now(),
        'created_at' => $dosen->created_at ?? now(),
    ];
    
    // Tambahkan data ke dataset untuk React
    $additionalData = [
        'user' => $userData,
        'csrf_token' => csrf_token(),
        'base_url' => url('/'),
        'storage_url' => asset('storage'),
        'default_avatar' => asset('/images/default-avatar.png'),
        'debug' => $debugInfo, // Hapus ini di production
    ];
    
    return view('dosen.profile', [
        'dosen' => $dosen,
        'user' => (object) $userData,
        'additional_data' => $additionalData
    ]);
}

// Di DosenController.php - method updateProfile():
public function updateProfile(Request $request)
{
    try {
        $dosen = Auth::guard('dosen')->user();
        
        $request->validate([
            'nama_dosen' => 'required|string|max:100',
            'nip' => 'required|string|max:20',
            'prodi' => 'required|string|max:50',
            'foto' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);
        
        // 🔥 SESUAIKAN DENGAN KOLOM DATABASE YANG SEBENARNYA
        $dosen->nama = $request->nama_dosen;  // Simpan ke 'nama', bukan 'nama_dosen'
        $dosen->nip = $request->nip;
        $dosen->prodi = $request->prodi;
        
        // Handle upload foto (kolom 'gambar' di database)
        if ($request->hasFile('foto')) {
            // Hapus foto lama jika ada
            if ($dosen->gambar) {
                $oldFotoPath = str_replace('/storage/', '', $dosen->gambar);
                if (Storage::disk('public')->exists($oldFotoPath)) {
                    Storage::disk('public')->delete($oldFotoPath);
                }
            }
            
            // Simpan foto baru
            $fotoPath = $request->file('foto')->store('dosen/foto', 'public');
            $dosen->gambar = '/storage/' . $fotoPath;  // Simpan ke 'gambar'
        } elseif ($request->has('remove_foto') && $request->remove_foto == 'true') {
            // Jika foto dihapus
            if ($dosen->gambar) {
                $oldFotoPath = str_replace('/storage/', '', $dosen->gambar);
                if (Storage::disk('public')->exists($oldFotoPath)) {
                    Storage::disk('public')->delete($oldFotoPath);
                }
            }
            $dosen->gambar = null;
        }
        
        // Simpan perubahan
        $saved = $dosen->save();
        
        if (!$saved) {
            throw new \Exception('Gagal menyimpan perubahan ke database');
        }
        
        \Log::info('✅ Profile UPDATED SUCCESSFULLY:', [
            'dosen_id' => $dosen->id_dosen,
            'nama' => $dosen->nama,      // Kolom di database
            'nama_dosen' => $request->nama_dosen, // Input dari form
            'nip' => $dosen->nip,
            'prodi' => $dosen->prodi,
            'gambar' => $dosen->gambar,  // Kolom di database
            'foto' => $request->hasFile('foto') ? 'uploaded' : 'no change'
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Profil berhasil diperbarui!',
            'data' => [
                'nama_dosen' => $dosen->nama,  // Kembalikan sebagai nama_dosen untuk frontend
                'nip' => $dosen->nip,
                'prodi' => $dosen->prodi,
                'foto' => $dosen->gambar,      // Kembalikan sebagai foto untuk frontend
            ]
        ]);
        
    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => 'Validasi gagal',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        \Log::error('❌ Update profile error: ' . $e->getMessage(), [
            'trace' => $e->getTraceAsString(),
            'request_data' => $request->all()
        ]);
        
        return response()->json([
            'success' => false,
            'message' => 'Gagal memperbarui profil: ' . $e->getMessage()
        ], 500);
    }
}

public function changePassword(Request $request)
{
    try {
        $request->validate([
            'current_password' => 'required',
            'new_password' => 'required|min:6|confirmed',
        ]);
        
        $dosen = Auth::guard('dosen')->user();
        
        // Cek password lama
        if (!Hash::check($request->current_password, $dosen->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Password saat ini salah!'
            ], 422);
        }
        
        // Update password baru
        $dosen->update([
            'password' => Hash::make($request->new_password)
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Password berhasil diubah!'
        ]);
        
    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => 'Validasi gagal',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Gagal mengubah password: ' . $e->getMessage()
        ], 500);
    }
}

public function mahasiswa()
{
    $dosen = Auth::guard('dosen')->user();

    // 1. Ambil kelas dosen + relasi kelas_mahasiswa
    $kelasList = Kelas::with('kelasMahasiswa')
        ->where('id_dosen', $dosen->id_dosen)
        ->get();

    // 2. Ambil semua id_kelas_mahasiswa dari kelas dosen
    $kelasMahasiswaIds = $kelasList
        ->pluck('id_kelas_mahasiswa')
        ->filter()
        ->unique()
        ->values();

    // 3. Ambil mahasiswa berdasarkan id_kelas_mahasiswa
    $mahasiswa = User::with('kelasMahasiswa')
        ->whereIn('id_kelas_mahasiswa', $kelasMahasiswaIds)
        ->get();

    return view('dosen.mahasiswa', [
        'user' => $dosen,
        'kelasList' => $kelasList,
        'mahasiswa' => $mahasiswa,
        'idKelasAktif' => null
    ]);
}


public function kelas()
{
    $dosen = Auth::guard('dosen')->user();

    // Kelas yang sudah dipakai dosen
    $kelasAktif = Kelas::where('id_dosen', $dosen->id_dosen)
        ->orderBy('angkatan')
        ->get();

    // Master kelas (sesuai prodi dosen)
    $masterKelas = KelasMahasiswa::where('program_studi', $dosen->prodi)
        ->orderBy('angkatan')
        ->orderBy('kelas')
        ->get();

    return view('dosen.kelas', [
        'kelas' => $kelasAktif,
        'masterKelas' => $masterKelas,
        'user' => $dosen
    ]);
}


public function storeKelas(Request $request)
{
    $dosen = Auth::guard('dosen')->user();

    // 1️⃣ Ambil huruf kelas (A/B/C)
    $kelasHuruf = trim(str_replace($request->prodi, '', $request->kelas));
    // contoh: "PAUD A" → "A"

    // 2️⃣ Cari master kelas_mahasiswa
    $kelasMahasiswa = KelasMahasiswa::where('program_studi', $request->prodi)
        ->where('angkatan', $request->angkatan)
        ->where('kelas', $kelasHuruf)
        ->first();

    if (!$kelasMahasiswa) {
        return response()->json([
            'message' => 'Master kelas mahasiswa tidak ditemukan'
        ], 422);
    }

    // 3️⃣ Simpan kelas dosen + relasi
    Kelas::create([
        'nama_kelas' => $request->kelas,
        'prodi' => $request->prodi,
        'angkatan' => $request->angkatan,
        'id_dosen' => $dosen->id_dosen,
        'id_kelas_mahasiswa' => $kelasMahasiswa->id, // 🔥 INI
         'kode_mata_kuliah' => $request->kode_mata_kuliah,    // 🔥 TAMBAHAN
        'nama_mata_kuliah' => $request->nama_mata_kuliah,    // 🔥 TAMBAHAN
    ]);

    return response()->json(['status' => 'success']);
}


public function updateKelas(Request $request, $id)
{
    // Cari kelas yang akan diupdate
    $kelas = Kelas::find($id);
    
    if (!$kelas) {
        return response()->json([
            'message' => 'Kelas tidak ditemukan'
        ], 404);
    }

    // Cari huruf kelas dari nama kelas lengkap
    $kelasHuruf = trim(str_replace($kelas->prodi, '', $request->kelas));
    
    // Cari master kelas untuk mendapatkan id_kelas_mahasiswa
    $kelasMahasiswa = KelasMahasiswa::where('program_studi', $kelas->prodi)
        ->where('angkatan', $request->angkatan)
        ->where('kelas', $kelasHuruf)
        ->first();

    if (!$kelasMahasiswa) {
        return response()->json([
            'message' => 'Master kelas mahasiswa tidak ditemukan'
        ], 422);
    }

    $kelas->update([
        'nama_kelas' => $request->kelas,
        'angkatan' => $request->angkatan,
        'kode_mata_kuliah' => $request->kode_mata_kuliah,
        'nama_mata_kuliah' => $request->nama_mata_kuliah,
        'id_kelas_mahasiswa' => $kelasMahasiswa->id,
    ]);

    return response()->json(['status' => 'updated']);
}

public function deleteKelas($id)
{
    Kelas::where('id_kelas', $id)->delete();
    return response()->json(['status' => 'deleted']);
}
public function presensi()
{
    $dosen = Auth::guard('dosen')->user();

    // Ambil semua kode matkul dari kelas dosen
    $kodeMatkulList = Kelas::where('id_dosen', $dosen->id_dosen)
        ->whereNotNull('kode_mata_kuliah')
        ->pluck('kode_mata_kuliah')
        ->unique()
        ->values();

    // Ambil presensi dengan relasi user dan kelas mahasiswa
    $presensi = Presensi::with(['user.kelasMahasiswa'])
        ->when($kodeMatkulList->count() > 0, function($query) use ($kodeMatkulList) {
            return $query->whereIn('kode_matkul', $kodeMatkulList);
        })
        ->orderByDesc('tanggal')
        ->orderByDesc('jam')
        ->get();

    // Ambil daftar prodi unik untuk filter
    $prodiList = KelasMahasiswa::select('program_studi')
        ->distinct()
        ->orderBy('program_studi')
        ->pluck('program_studi');

    // Ambil daftar angkatan unik untuk filter
    $angkatanList = KelasMahasiswa::select('angkatan')
        ->distinct()
        ->orderBy('angkatan', 'desc')
        ->pluck('angkatan');

    return view('dosen.presensi', [
        'presensi' => $presensi,
        'kodeMatkul' => $kodeMatkulList->implode(', '),
        'prodiList' => $prodiList,
        'angkatanList' => $angkatanList,
    ]);
}
// tugas
   public function tugas()
{
    $dosen = auth('dosen')->user();
    
    if (!$dosen) {
        return redirect()->route('dosen.login');
    }

    // Ambil tugas dengan data yang sudah diformat
    $tugas = Tugas::with('kelas')
        ->where('id_dosen', $dosen->id_dosen)
        ->latest()
        ->get()
        ->map(function ($t) {
            // Decode soal JSON dengan aman
            try {
                // Jika sudah array, langsung pakai
                if (is_array($t->soal)) {
                    $soalArray = $t->soal;
                } 
                // Jika string, decode
                elseif (is_string($t->soal) && !empty($t->soal)) {
                    $decoded = json_decode($t->soal, true);
                    if (json_last_error() === JSON_ERROR_NONE) {
                        $soalArray = $decoded;
                    } else {
                        $soalArray = [];
                    }
                } else {
                    $soalArray = [];
                }
            } catch (\Exception $e) {
                $soalArray = [];
            }

            // Parse skor per soal - 🔥 PERBAIKAN DI SINI
            $skorArray = [];
            $totalSkor = 0;
            
            if (!empty($t->skor_per_soal)) {
                try {
                    if (is_array($t->skor_per_soal)) {
                        $skorArray = $t->skor_per_soal;
                    } elseif (is_string($t->skor_per_soal)) {
                        $decoded = json_decode($t->skor_per_soal, true);
                        $skorArray = json_last_error() === JSON_ERROR_NONE ? $decoded : [];
                    }
                    
                    // Hitung total dari array skor
                    $totalSkor = array_sum($skorArray);
                } catch (\Exception $e) {
                    $skorArray = [];
                }
            }
            
            // Jika totalSkor masih 0, gunakan total_skor dari database
            if ($totalSkor <= 0 && $t->total_skor > 0) {
                $totalSkor = $t->total_skor;
                
                // Buat array skor default berdasarkan total_skor
                if (count($soalArray) > 0 && $totalSkor > 0) {
                    $defaultSkor = $totalSkor / count($soalArray);
                    for ($i = 0; $i < count($soalArray); $i++) {
                        $skorArray[$i] = round($defaultSkor, 2);
                    }
                }
            }
            
            // Jika masih 0, buat default 100
            if ($totalSkor <= 0) {
                $totalSkor = 100;
                
                if (count($soalArray) > 0) {
                    $defaultSkor = 100 / count($soalArray);
                    for ($i = 0; $i < count($soalArray); $i++) {
                        $skorArray[$i] = round($defaultSkor, 2);
                    }
                }
            }

            // Gabungkan soal dengan skor
            $soalWithSkor = [];
            foreach ($soalArray as $index => $soal) {
                $soalWithSkor[] = array_merge($soal, [
                    'skor' => $skorArray[$index] ?? 0
                ]);
            }

            // Format data untuk React
            return [
                'id_tugas' => $t->id_tugas,
                'nama_soal' => $t->nama_soal,
                'id_kelas' => $t->id_kelas,
                'kode_matkul' => $t->kode_matkul,
                'tipe_soal' => $t->tipe_soal,
                'soal' => $soalWithSkor,
                'skor_per_soal' => $skorArray, // 🔥 Pastikan ini ada
                'total_skor' => $totalSkor, // 🔥 Pastikan ini bernilai
                'deadline' => $t->deadline,
                'status' => $t->status,
                'created_at' => $t->created_at,
                'updated_at' => $t->updated_at,
                'kelas' => $t->kelas ? [
                    'id_kelas' => $t->kelas->id_kelas,
                    'nama_kelas' => $t->kelas->nama_kelas,
                    'angkatan' => $t->kelas->angkatan,
                    'kode_mata_kuliah' => $t->kelas->kode_mata_kuliah,
                    'nama_mata_kuliah' => $t->kelas->nama_mata_kuliah,
                ] : null,
            ];
        });

    $kelasList = Kelas::where('id_dosen', $dosen->id_dosen)->get();

    return view('dosen.tugas', [
        'tugas' => $tugas,
        'kelasList' => $kelasList
    ]);
}

    // FORM CREATE
    public function createTugas()
    {
        return view('dosen.tugas-create', [
            'kelas' => Kelas::where('id_dosen', auth('dosen')->id())->get()
        ]);
    }

    /* ================= ACTION ================= */

 // Di file: App\Http\Controllers\Dosen\DosenController.php

// 🔥 IMPOR NOTIFIKASI DI ATAS


public function storeTugas(Request $request)
{
    try {
        $request->validate([
            'nama_soal' => 'required|string|max:255',
            'id_kelas' => 'required|exists:kelas,id_kelas',
            'deadline' => 'required|date',
            'status' => 'required|in:aktif,tidak_aktif',
            'soals' => 'required|array|min:1',
            'soals.*.tipe_soal' => 'required|in:pilihan_ganda,essay',
            'soals.*.soal' => 'required|string',
            'soals.*.jawaban_benar' => 'required_if:soals.*.tipe_soal,pilihan_ganda',
        ]);

        // Ambil kelas
        $kelas = Kelas::findOrFail($request->id_kelas);
        
        // Validasi status
        $status = in_array($request->status, ['aktif', 'tidak_aktif']) 
                 ? $request->status 
                 : 'aktif';

        // Validasi soal
        $validatedSoals = [];
        foreach ($request->soals as $index => $soal) {
            $validatedSoal = [
                'tipe_soal' => $soal['tipe_soal'],
                'soal' => $soal['soal'],
            ];

            if ($soal['tipe_soal'] === 'pilihan_ganda') {
                // Validasi opsi jawaban
                if (!isset($soal['opsi_jawaban']) || !is_array($soal['opsi_jawaban'])) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Opsi jawaban tidak valid untuk soal ' . ($index + 1)
                    ], 422);
                }

                // Validasi minimal 2 opsi
                if (count($soal['opsi_jawaban']) < 2) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Minimal harus ada 2 opsi jawaban untuk soal ' . ($index + 1)
                    ], 422);
                }

                // Validasi jawaban benar ada dalam opsi
                $jawabanBenar = $soal['jawaban_benar'] ?? null;
                $opsiKeys = array_keys($soal['opsi_jawaban']);
                
                if (!$jawabanBenar || !in_array($jawabanBenar, $opsiKeys)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Jawaban benar tidak valid untuk soal ' . ($index + 1)
                    ], 422);
                }

                $validatedSoal['jawaban_benar'] = $jawabanBenar;
                $validatedSoal['opsi_jawaban'] = $soal['opsi_jawaban'];
            }

            $validatedSoals[] = $validatedSoal;
        }

        // Tentukan tipe soal
        $isMultiSoal = count($validatedSoals) > 1;
        $tipeSoal = $isMultiSoal ? 'multi' : 'single';

        // Simpan tugas
        $tugas = Tugas::create([
            'kode_matkul' => $kelas->kode_mata_kuliah,
            'id_dosen' => $kelas->id_dosen,
            'id_kelas' => $request->id_kelas,
            'nama_soal' => $request->nama_soal,
            'tipe_soal' => $tipeSoal,
            'soal' => json_encode($validatedSoals, JSON_UNESCAPED_UNICODE),
            'deadline' => $request->deadline,
            'status' => $status,
        ]);

        // ==================== 🔥 TAMBAHKAN NOTIFIKASI DI SINI ====================
        
        // 1. Data untuk notifikasi
        $tugasData = [
            'id_tugas' => $tugas->id_tugas,
            'nama_soal' => $tugas->nama_soal,
            'deadline' => $tugas->deadline,
            'tipe_soal' => $tugas->tipe_soal,
            'total_soal' => count($validatedSoals),
        ];
        
        $kelasData = [
            'id_kelas' => $kelas->id_kelas,
            'nama_kelas' => $kelas->nama_kelas,
            'nama_mata_kuliah' => $kelas->nama_mata_kuliah,
            'kode_mata_kuliah' => $kelas->kode_mata_kuliah,
        ];
        
        // 2. Ambil semua mahasiswa di kelas ini
        $mahasiswaList = User::where('id_kelas_mahasiswa', $kelas->id_kelas_mahasiswa)
            ->orWhereHas('kelasMahasiswa', function($query) use ($kelas) {
                $query->where('kelas', 'LIKE', '%' . $kelas->nama_kelas . '%');
            })
            ->get();
        
        \Log::info('📢 Notifikasi Tugas Baru:', [
            'tugas_id' => $tugas->id_tugas,
            'kelas_id' => $kelas->id_kelas,
            'mahasiswa_count' => $mahasiswaList->count(),
            'tugas_data' => $tugasData,
            'kelas_data' => $kelasData,
        ]);
        
        // 3. Kirim notifikasi ke setiap mahasiswa
        foreach ($mahasiswaList as $mahasiswa) {
            try {
                $notification = new TugasBaruNotification($tugasData, $kelasData);
                $mahasiswa->notify($notification);
                
                \Log::info('✅ Notifikasi dikirim ke:', [
                    'mahasiswa_id' => $mahasiswa->id,
                    'mahasiswa_name' => $mahasiswa->name,
                    'notification_type' => 'TugasBaruNotification'
                ]);
            } catch (\Exception $e) {
                \Log::error('❌ Gagal mengirim notifikasi:', [
                    'mahasiswa_id' => $mahasiswa->id,
                    'error' => $e->getMessage()
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Tugas berhasil dibuat dan notifikasi dikirim',
            'data' => $tugas,
            'notification_sent' => $mahasiswaList->count(),
        ]);

    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => 'Validasi gagal',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        \Log::error('Error creating tugas: ' . $e->getMessage(), [
            'trace' => $e->getTraceAsString(),
            'request' => $request->all()
        ]);
        
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan server: ' . $e->getMessage()
        ], 500);
    }
}

public function editTugas($id)
{
    $dosen = auth('dosen')->user();
    
    // Ambil tugas yang akan diedit
    $tugas = Tugas::with('kelas')
        ->where('id_tugas', $id)
        ->where('id_dosen', $dosen->id_dosen)
        ->firstOrFail();
    
    // Format data soal
    try {
        if (is_array($tugas->soal)) {
            $soalArray = $tugas->soal;
        } elseif (is_string($tugas->soal) && !empty($tugas->soal)) {
            $decoded = json_decode($tugas->soal, true);
            $soalArray = json_last_error() === JSON_ERROR_NONE ? $decoded : [];
        } else {
            $soalArray = [];
        }
    } catch (\Exception $e) {
        $soalArray = [];
    }
    
    // Format skor per soal
    $skorArray = [];
    $totalSkor = 0;
    
    if (!empty($tugas->skor_per_soal)) {
        try {
            if (is_array($tugas->skor_per_soal)) {
                $skorArray = $tugas->skor_per_soal;
            } elseif (is_string($tugas->skor_per_soal)) {
                $decoded = json_decode($tugas->skor_per_soal, true);
                $skorArray = json_last_error() === JSON_ERROR_NONE ? $decoded : [];
            }
            
            $totalSkor = array_sum($skorArray);
        } catch (\Exception $e) {
            $skorArray = [];
        }
    }
    
    // Jika total skor 0, gunakan total_skor dari database
    if ($totalSkor <= 0 && $tugas->total_skor > 0) {
        $totalSkor = $tugas->total_skor;
    }
    
    // Gabungkan soal dengan skor
    $soalWithSkor = [];
    foreach ($soalArray as $index => $soal) {
        $soalWithSkor[] = array_merge($soal, [
            'skor' => $skorArray[$index] ?? 0
        ]);
    }
    
    // Format data untuk dikirim ke view
    $tugasData = [
        'id_tugas' => $tugas->id_tugas,
        'nama_soal' => $tugas->nama_soal,
        'id_kelas' => $tugas->id_kelas,
        'kode_matkul' => $tugas->kode_matkul,
        'tipe_soal' => $tugas->tipe_soal,
        'soal' => $soalWithSkor,
        'total_skor' => $totalSkor > 0 ? $totalSkor : 100,
        'skor_per_soal' => $skorArray,
        'deadline' => $tugas->deadline,
        'status' => $tugas->status,
        'created_at' => $tugas->created_at,
        'updated_at' => $tugas->updated_at,
        'kelas' => $tugas->kelas ? [
            'id_kelas' => $tugas->kelas->id_kelas,
            'nama_kelas' => $tugas->kelas->nama_kelas,
            'angkatan' => $tugas->kelas->angkatan,
            'kode_mata_kuliah' => $tugas->kelas->kode_mata_kuliah,
            'nama_mata_kuliah' => $tugas->kelas->nama_mata_kuliah,
        ] : null,
    ];
    
    // Ambil daftar kelas untuk dropdown
    $kelas = Kelas::where('id_dosen', $dosen->id_dosen)->get();
    
    return view('dosen.tugas-edit', [
        'tugas' => $tugasData,
        'kelas' => $kelas
    ]);
}

public function deleteTugas($id)
{
    try {
        $tugas = Tugas::where('id_tugas', $id)
            ->where('id_dosen', auth('dosen')->user()->id_dosen)
            ->firstOrFail();
        
        // Cek apakah sudah ada pengumpulan
        $jumlahPengumpulan = $tugas->simpanTugas()->count();
        
        if ($jumlahPengumpulan > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak dapat menghapus tugas yang sudah ada pengumpulan',
                'data' => [
                    'nama_tugas' => $tugas->nama_soal,
                    'total_skor' => $tugas->total_skor ?? 0,
                    'jumlah_pengumpulan' => $jumlahPengumpulan
                ]
            ], 422);
        }
        
        // 🔥 TAMBAHAN: Simpan informasi skor sebelum dihapus (untuk logging)
        $infoTugas = [
            'id_tugas' => $tugas->id_tugas,
            'nama_soal' => $tugas->nama_soal,
            'total_skor' => $tugas->total_skor ?? 0,
            'jumlah_soal' => is_array($tugas->soal) ? count($tugas->soal) : 0,
            'created_at' => $tugas->created_at
        ];
        
        $tugas->delete();
        
        // 🔥 TAMBAHAN: Log penghapusan dengan informasi skor
        \Log::info('Tugas dihapus:', $infoTugas);
        
        return response()->json([
            'success' => true,
            'message' => 'Tugas berhasil dihapus',
            'data' => [
                'nama_tugas' => $infoTugas['nama_soal'],
                'total_skor' => $infoTugas['total_skor'],
                'jumlah_soal' => $infoTugas['jumlah_soal']
            ]
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error deleting tugas: ' . $e->getMessage(), [
            'tugas_id' => $id,
            'user_id' => auth('dosen')->user()->id_dosen ?? null
        ]);
        
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan saat menghapus tugas: ' . $e->getMessage()
        ], 500);
    }
}

public function updateTugas(Request $request, $id)
{
    try {
        $request->validate([
            'nama_soal' => 'required|string|max:255',
            'id_kelas' => 'required|exists:kelas,id_kelas',
            'deadline' => 'required|date',
            'status' => 'required|in:aktif,tidak_aktif',
            'soals' => 'required|array|min:1',
            'soals.*.tipe_soal' => 'required|in:pilihan_ganda,essay',
            'soals.*.soal' => 'required|string',
            'soals.*.skor' => 'required|numeric|min:0|max:100', // 🔥 TAMBAHAN
            'soals.*.jawaban_benar' => 'required_if:soals.*.tipe_soal,pilihan_ganda',
        ]);

        $tugas = Tugas::where('id_tugas', $id)
            ->where('id_dosen', auth('dosen')->user()->id_dosen)
            ->firstOrFail();

        if ($tugas->id_kelas != $request->id_kelas) {
            $kelas = Kelas::where('id_kelas', $request->id_kelas)
                ->where('id_dosen', auth('dosen')->user()->id_dosen)
                ->first();
            
            if ($kelas) {
                $tugas->kode_matkul = $kelas->kode_mata_kuliah;
            }
        }

        $validatedSoals = [];
        $skorPerSoal = [];
        $totalSkor = 0;

        foreach ($request->soals as $index => $soal) {
            $validatedSoal = [
                'tipe_soal' => $soal['tipe_soal'],
                'soal' => $soal['soal'],
                'skor' => $soal['skor'] ?? 0, // 🔥 TAMBAHAN
            ];

            if ($soal['tipe_soal'] === 'pilihan_ganda') {
                if (!isset($soal['opsi_jawaban']) || !is_array($soal['opsi_jawaban'])) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Opsi jawaban tidak valid untuk soal ' . ($index + 1)
                    ], 422);
                }

                if (count($soal['opsi_jawaban']) < 2) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Minimal harus ada 2 opsi jawaban untuk soal ' . ($index + 1)
                    ], 422);
                }

                $jawabanBenar = $soal['jawaban_benar'] ?? null;
                $opsiKeys = array_keys($soal['opsi_jawaban']);
                
                if (!$jawabanBenar || !in_array($jawabanBenar, $opsiKeys)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Jawaban benar tidak valid untuk soal ' . ($index + 1)
                    ], 422);
                }

                $validatedSoal['jawaban_benar'] = $jawabanBenar;
                $validatedSoal['opsi_jawaban'] = $soal['opsi_jawaban'];
            }

            $validatedSoals[] = $validatedSoal;
            $skorPerSoal[$index] = $soal['skor'] ?? 0;
            $totalSkor += $soal['skor'] ?? 0;
        }

        $isMultiSoal = count($validatedSoals) > 1;
        $tipeSoal = $isMultiSoal ? 'multi' : 'single';

        // Update tugas dengan skor
        $tugas->update([
            'nama_soal' => $request->nama_soal,
            'id_kelas' => $request->id_kelas,
            'tipe_soal' => $tipeSoal,
            'soal' => json_encode($validatedSoals, JSON_UNESCAPED_UNICODE),
            'skor_per_soal' => $skorPerSoal, // 🔥 TAMBAHAN
            'total_skor' => $totalSkor, // 🔥 TAMBAHAN
            'deadline' => $request->deadline,
            'status' => $request->status,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Tugas berhasil diperbarui',
            'data' => $tugas
        ]);

    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => 'Validasi gagal',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        \Log::error('Error updating tugas: ' . $e->getMessage(), [
            'trace' => $e->getTraceAsString(),
            'request' => $request->all(),
            'tugas_id' => $id
        ]);
        
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan server: ' . $e->getMessage()
        ], 500);
    }
}

 public function materi()
    {
        $materi = Materi::with('kelas')
            ->where('id_dosen', auth('dosen')->id())
            ->latest('uploaded_at')
            ->get();

        return view('dosen.materi', [
            'materi' => $materi,
            'kelas' => Kelas::where('id_dosen', auth('dosen')->id())->get()
        ]);
    }

    public function createMateri()
    {
        return view('dosen.materi-create', [
            'kelas' => Kelas::where('id_dosen', auth('dosen')->id())->get()
        ]);
    }

   public function storeMateri(Request $request)
{
    $request->validate([
        'judul_materi' => 'required|string',
        'deskripsi_materi' => 'nullable|string',
        'pertemuan' => 'nullable|integer|min:1|max:99', // 🔹 Tambahkan
        'id_kelas' => 'required',
        'file_materi' => 'nullable|file|mimes:pdf,ppt,pptx,doc,docx|max:20480',
        'video_materi' => 'nullable|file|mimes:mp4,webm,mov,avi|max:102400',
    ]);

    $file = null;
    $video = null;

    if ($request->hasFile('file_materi')) {
        $file = $request->file('file_materi')
            ->store('materi/file', 'public');
    }

    if ($request->hasFile('video_materi')) {
        $video = $request->file('video_materi')
            ->store('materi/video', 'public');
    }

    // 🔹 Dapatkan nomor pertemuan otomatis jika tidak diisi
    $pertemuan = $request->pertemuan;
    if (!$pertemuan) {
        $lastPertemuan = Materi::where('id_kelas', $request->id_kelas)
            ->where('id_dosen', auth('dosen')->id())
            ->max('pertemuan');
        $pertemuan = $lastPertemuan ? $lastPertemuan + 1 : 1;
    }

    Materi::create([
        'judul_materi' => $request->judul_materi,
        'deskripsi_materi' => $request->deskripsi_materi,
        'pertemuan' => $pertemuan, // 🔹 Tambahkan
        'file_materi' => $file,
        'video_materi' => $video,
        'id_kelas' => $request->id_kelas,
        'kode_matkul' => Kelas::find($request->id_kelas)->kode_mata_kuliah ?? null,
        'id_dosen' => auth('dosen')->id(),
        'uploaded_at' => now(),
    ]);

    return redirect('/dosen/materi')
        ->with('success', 'Materi berhasil ditambahkan');
}

    public function editMateri($id)
    {
        $materi = Materi::with('kelas')
            ->where('id_materi', $id)
            ->where('id_dosen', auth('dosen')->id())
            ->firstOrFail();

        return view('dosen.materi-edit', [
            'materi' => $materi,
            'kelas' => Kelas::where('id_dosen', auth('dosen')->id())->get()
        ]);
    }

   public function updateMateri(Request $request, $id)
{
    try {
        $materi = Materi::where('id_materi', $id)
            ->where('id_dosen', auth('dosen')->id())
            ->firstOrFail();

        $request->validate([
            'judul_materi' => 'required|string|max:255',
            'deskripsi_materi' => 'nullable|string',
            'pertemuan' => 'nullable|integer|min:1|max:99',
            'id_kelas' => 'required|exists:kelas,id_kelas',
            'file_materi' => 'nullable|file|mimes:pdf,ppt,pptx,doc,docx|max:20480',
            'video_materi' => 'nullable|file|mimes:mp4,webm,mov,avi|max:102400',
        ]);

        $data = [
            'judul_materi' => $request->judul_materi,
            'deskripsi_materi' => $request->deskripsi_materi,
            'pertemuan' => $request->pertemuan,
            'id_kelas' => $request->id_kelas,
        ];

        // Update kode_matkul jika kelas berubah
        if ($materi->id_kelas != $request->id_kelas) {
            $kelas = Kelas::find($request->id_kelas);
            if ($kelas) {
                $data['kode_matkul'] = $kelas->kode_mata_kuliah;
            }
        }

        // Handle file upload
        if ($request->hasFile('file_materi')) {
            // Hapus file lama jika ada
            if ($materi->file_materi) {
                Storage::disk('public')->delete($materi->file_materi);
            }
            
            $data['file_materi'] = $request->file('file_materi')->store('materi/file', 'public');
            $data['video_materi'] = null; // Hapus video jika upload file
        }

        if ($request->hasFile('video_materi')) {
            // Hapus video lama jika ada
            if ($materi->video_materi) {
                Storage::disk('public')->delete($materi->video_materi);
            }
            
            $data['video_materi'] = $request->file('video_materi')->store('materi/video', 'public');
            $data['file_materi'] = null; // Hapus file jika upload video
        }

        $materi->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Materi berhasil diperbarui'
        ], 200);

    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => 'Validasi gagal',
            'errors' => $e->errors()
        ], 422);
        
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => $e->getMessage()
        ], 500);
    }
}

    public function deleteMateri($id)
    {
        try {
            $materi = Materi::where('id_materi', $id)
                ->where('id_dosen', auth('dosen')->id())
                ->firstOrFail();

            // Hapus file dari storage
            if ($materi->file_materi) {
                \Storage::disk('public')->delete($materi->file_materi);
            }
            
            if ($materi->video_materi) {
                \Storage::disk('public')->delete($materi->video_materi);
            }

            $materi->delete();

            return response()->json([
                'success' => true,
                'message' => 'Materi berhasil dihapus'
            ]);

        } catch (\Exception $e) {
            \Log::error('Error deleting materi: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus materi: ' . $e->getMessage()
            ], 500);
        }
    }

// Method REKAP PENILAIAN - Fokus pada tabel simpan_tugas

public function rekapPenilaian()
{
    $dosenId = Auth::guard('dosen')->id();
    $dosen = Auth::guard('dosen')->user();
    
    // ==================== AMBIL DATA DARI SIMPAN_TUGAS ====================
    
    // 1. Ambil semua pengumpulan tugas dari dosen ini
    $pengumpulanList = SimpanTugas::with([
        'tugas' => function($query) use ($dosenId) {
            $query->where('id_dosen', $dosenId);
        },
        'tugas.kelas',
        'mahasiswa.kelasMahasiswa'
    ])
    ->whereHas('tugas', function($query) use ($dosenId) {
        $query->where('id_dosen', $dosenId);
    })
    ->whereNotNull('waktu_pengumpulan') // Hanya yang sudah dikumpulkan
    ->orderBy('waktu_pengumpulan', 'desc')
    ->get()
    ->map(function($simpan) {
        $tugas = $simpan->tugas;
        $mahasiswa = $simpan->mahasiswa;
        
        // Format soal dari tugas
        $soalArray = [];
        try {
            if (is_array($tugas->soal)) {
                $soalArray = $tugas->soal;
            } elseif (is_string($tugas->soal) && !empty($tugas->soal)) {
                $soalArray = json_decode($tugas->soal, true) ?? [];
            }
        } catch (\Exception $e) {
            $soalArray = [];
        }
        
        // Format jawaban dari simpan_tugas
        $jawabanArray = [];
        try {
            if (is_array($simpan->jawaban)) {
                $jawabanArray = $simpan->jawaban;
            } elseif (is_string($simpan->jawaban) && !empty($simpan->jawaban)) {
                $jawabanArray = json_decode($simpan->jawaban, true) ?? [];
            }
        } catch (\Exception $e) {
            $jawabanArray = [];
        }
        
        // Hitung nilai otomatis untuk soal PG
        $skorPerSoal = $tugas->skor_per_soal ?? [];
        $totalSkor = $tugas->total_skor ?? 100;
        
        $detailPerSoal = [];
        $nilaiOtomatis = 0;
        $jumlahSoalPG = 0;
        $jumlahSoalEssay = 0;
        
        foreach ($soalArray as $index => $soal) {
            $jawabanMahasiswa = $jawabanArray[$index] ?? null;
            $skorSoal = $skorPerSoal[$index] ?? 0;
            
            $detail = [
                'nomor' => $index + 1,
                'soal' => $soal['soal'] ?? '',
                'tipe' => $soal['tipe_soal'] ?? '',
                'jawaban_mahasiswa' => $jawabanMahasiswa,
                'skor_maksimal' => $skorSoal,
                'status' => 'belum'
            ];
            
            if ($soal['tipe_soal'] === 'pilihan_ganda') {
                $jumlahSoalPG++;
                $detail['opsi'] = $soal['opsi_jawaban'] ?? [];
                $detail['jawaban_benar'] = $soal['jawaban_benar'] ?? null;
                
                // Cocokan jawaban dengan kunci
                if ($jawabanMahasiswa === $detail['jawaban_benar']) {
                    $nilaiOtomatis += $skorSoal;
                    $detail['skor_didapat'] = $skorSoal;
                    $detail['status'] = 'benar';
                } else {
                    $detail['skor_didapat'] = 0;
                    $detail['status'] = 'salah';
                }
            } else {
                $jumlahSoalEssay++;
                $detail['status'] = 'essay';
                $detail['skor_didapat'] = null; // Essay harus dinilai manual
            }
            
            $detailPerSoal[] = $detail;
        }
        
        // Cek apakah semua soal PG (bisa dinilai otomatis)
        $semuaPG = ($jumlahSoalPG > 0 && $jumlahSoalEssay === 0);
        
        return [
            'id_simpan_tugas' => $simpan->id_simpan_tugas,
            'id_tugas' => $tugas->id_tugas,
            'id_mahasiswa' => $mahasiswa->id,
            'mahasiswa' => [
                'id_mahasiswa' => $mahasiswa->id,
                'nama' => $mahasiswa->name ?? 'Tanpa Nama',
                'nim' => $mahasiswa->nim ?? '-',
                'kelas' => $mahasiswa->kelasMahasiswa->kelas ?? '-',
                'prodi' => $mahasiswa->kelasMahasiswa->program_studi ?? '-',
                'angkatan' => $mahasiswa->kelasMahasiswa->angkatan ?? '-',
            ],
            'tugas' => [
                'id_tugas' => $tugas->id_tugas,
                'nama_soal' => $tugas->nama_soal,
                'deadline' => $tugas->deadline,
                'total_skor' => $totalSkor,
                'kelas_nama' => $tugas->kelas->nama_kelas ?? '-',
                'jenis_soal' => [
                    'pilihan_ganda' => $jumlahSoalPG,
                    'essay' => $jumlahSoalEssay,
                    'total' => count($soalArray)
                ],
                'semua_pg' => $semuaPG
            ],
            'pengumpulan' => [
                'nilai' => $simpan->nilai,
                'nilai_otomatis' => $semuaPG ? $nilaiOtomatis : null, // Hanya untuk PG
                'status' => $simpan->status,
                'keterangan' => $simpan->keterangan,
                'waktu_pengumpulan' => $simpan->waktu_pengumpulan,
                'file_tugas' => $simpan->file_tugas,
            ],
            'detail_per_soal' => $detailPerSoal,
            'dapat_dinilai_otomatis' => $semuaPG && $simpan->status !== 'dinilai',
            'total_nilai_otomatis' => $nilaiOtomatis, // Simpan di sini juga
        ];
    });
    
    // ==================== KELOMPOKKAN PER MAHASISWA ====================
    
    $mahasiswaData = collect();
    
    // Kelompokkan berdasarkan mahasiswa
    $pengumpulanByMahasiswa = $pengumpulanList->groupBy('mahasiswa.id_mahasiswa');
    
    foreach ($pengumpulanByMahasiswa as $mahasiswaId => $pengumpulanMahasiswa) {
        $mahasiswaFirst = $pengumpulanMahasiswa->first();
        
        // Hitung rata-rata nilai
        $totalNilai = 0;
        $jumlahDinilai = 0;
        $detailTugas = [];
        
        foreach ($pengumpulanMahasiswa as $pengumpulan) {
            // Gunakan nilai yang benar
            $nilai = $pengumpulan['pengumpulan']['nilai'] ?? 0;
            
            // Jika belum ada nilai tetapi ada soal PG, gunakan nilai otomatis
            if (($nilai === null || $nilai === 0) && $pengumpulan['tugas']['semua_pg']) {
                $nilai = $pengumpulan['total_nilai_otomatis'] ?? 0;
            }
            
            $detailTugas[] = [
                'id_tugas' => $pengumpulan['id_tugas'],
                'judul' => $pengumpulan['tugas']['nama_soal'],
                'nilai' => $nilai,
                'status' => $pengumpulan['pengumpulan']['status'],
                'dapat_otomatis' => $pengumpulan['dapat_dinilai_otomatis'],
                'jenis_soal' => $pengumpulan['tugas']['jenis_soal'],
                'deadline' => $pengumpulan['tugas']['deadline'],
                'kelas_nama' => $pengumpulan['tugas']['kelas_nama'],
                'total_nilai_otomatis' => $pengumpulan['total_nilai_otomatis'] // Tambahkan ini
            ];
            
            if ($pengumpulan['pengumpulan']['status'] === 'dinilai' && $nilai !== null) {
                $totalNilai += $nilai;
                $jumlahDinilai++;
            }
        }
        
        $rataRata = $jumlahDinilai > 0 ? round($totalNilai / $jumlahDinilai, 2) : 0;
        
        // PERBAIKAN DI SINI: Ubah logika status
        $status = $rataRata >= 70 ? 'Lulus' : ($rataRata >= 50 ? 'Remedial' : 'Tidak Lulus');
        
        $mahasiswaData->push([
            'mahasiswa' => $mahasiswaFirst['mahasiswa'],
            'kelas_id' => 0,
            'kelas_nama' => $mahasiswaFirst['mahasiswa']['kelas'],
            'rata_rata' => $rataRata,
            'total_tugas_dinilai' => $jumlahDinilai,
            'total_tugas' => $pengumpulanMahasiswa->count(),
            'detail_tugas' => $detailTugas,
            'status' => $status,
            'status_lowercase' => strtolower($status), // TAMBAHKAN INI untuk filter
            'warna_status' => $status === 'Lulus' ? 'success' : ($status === 'Remedial' ? 'warning' : 'danger')
        ]);
    }
    
    // ==================== STATISTIK ====================
    
    $totalMahasiswa = $mahasiswaData->count();
    
    // Hitung total tugas unik
    $tugasList = Tugas::where('id_dosen', $dosenId)
        ->with('kelas')
        ->orderBy('created_at', 'desc')
        ->get()
        ->map(function($tugas) {
            return [
                'id_tugas' => $tugas->id_tugas,
                'nama_soal' => $tugas->nama_soal,
                'kelas' => $tugas->kelas ? $tugas->kelas->nama_kelas : '-',
                'deadline' => $tugas->deadline
            ];
        });
    
    $totalTugas = $tugasList->count();
    
    // Rata-rata nilai kelas
    $rataNilaiKelas = $mahasiswaData->where('rata_rata', '>', 0)->avg('rata_rata') ?? 0;
    $rataNilaiKelas = round($rataNilaiKelas, 2);
    
    // Statistik status
    $statistik = [
        'lulus' => $mahasiswaData->where('status', 'Lulus')->count(),
        'remedial' => $mahasiswaData->where('status', 'Remedial')->count(),
        'tidak_lulus' => $mahasiswaData->where('status', 'Tidak Lulus')->count(),
    ];
    
    // Ambil daftar kelas untuk filter
    $kelasList = Kelas::where('id_dosen', $dosenId)
        ->orderBy('nama_kelas')
        ->get()
        ->map(function($kelas) {
            return [
                'id_kelas' => $kelas->id_kelas,
                'nama_kelas' => $kelas->nama_kelas,
                'angkatan' => $kelas->angkatan,
            ];
        });
    
    // Data untuk view
    $statistikData = [
        'totalMahasiswa' => $totalMahasiswa,
        'totalTugas' => $totalTugas,
        'rataNilai' => $rataNilaiKelas,
        'statistik' => $statistik
    ];
    
    // Urutkan berdasarkan nilai tertinggi
    $mahasiswaData = $mahasiswaData->sortByDesc('rata_rata')->values();
    
    // ==================== DEBUG: Untuk testing ====================
    if (request()->has('debug')) {
        return response()->json([
            'debug' => true,
            'total_mahasiswa' => $mahasiswaData->count(),
            'sample_mahasiswa' => $mahasiswaData->first(),
            'statistik' => $statistik,
            'pengumpulan_count' => $pengumpulanList->count(),
            'tugas_count' => $tugasList->count()
        ]);
    }
    
    return view('dosen.rekap-penilaian', [
        'kelasList' => $kelasList,
        'tugasList' => $tugasList,
        'nilaiMahasiswa' => $mahasiswaData,
        'statistikData' => $statistikData,
        'user' => $dosen
    ]);
}




public function getJawabanMahasiswa($idTugas, $idMahasiswa)
{
    try {
        $dosenId = Auth::guard('dosen')->id();
        
        // Validasi tugas milik dosen
        $tugas = Tugas::where('id_tugas', $idTugas)
            ->where('id_dosen', $dosenId)
            ->firstOrFail();
            
        // Ambil data simpan tugas
        $simpanTugas = SimpanTugas::with(['mahasiswa', 'tugas'])
            ->where('id_tugas', $idTugas)
            ->where('id_mahasiswa', $idMahasiswa)
            ->firstOrFail();
            
        // Format soal dari tugas
        $soalArray = [];
        try {
            if (is_array($tugas->soal)) {
                $soalArray = $tugas->soal;
            } elseif (is_string($tugas->soal) && !empty($tugas->soal)) {
                $soalArray = json_decode($tugas->soal, true) ?? [];
            }
        } catch (\Exception $e) {
            $soalArray = [];
        }
        
        // Format jawaban dari simpan_tugas
        $jawabanArray = [];
        try {
            if (is_array($simpanTugas->jawaban)) {
                $jawabanArray = $simpanTugas->jawaban;
            } elseif (is_string($simpanTugas->jawaban) && !empty($simpanTugas->jawaban)) {
                $jawabanArray = json_decode($simpanTugas->jawaban, true) ?? [];
            }
        } catch (\Exception $e) {
            $jawabanArray = [];
        }
        
        // Ambil skor per soal
        $skorPerSoal = $tugas->skor_per_soal ?? [];
        $detailPerSoal = [];
        
        foreach ($soalArray as $index => $soal) {
            $jawabanMahasiswa = $jawabanArray[$index] ?? null;
            $skorSoal = $skorPerSoal[$index] ?? 0;
            
            $detail = [
                'nomor' => $index + 1,
                'soal' => $soal['soal'] ?? '',
                'tipe' => $soal['tipe_soal'] ?? '',
                'jawaban_mahasiswa' => $jawabanMahasiswa,
                'skor_maksimal' => $skorSoal,
                'status' => 'belum'
            ];
            
            if ($soal['tipe_soal'] === 'pilihan_ganda') {
                $detail['opsi_jawaban'] = $soal['opsi_jawaban'] ?? [];
                $detail['jawaban_benar'] = $soal['jawaban_benar'] ?? null;
                
                if ($jawabanMahasiswa === $detail['jawaban_benar']) {
                    $detail['skor_didapat'] = $skorSoal;
                    $detail['status'] = 'benar';
                } else {
                    $detail['skor_didapat'] = 0;
                    $detail['status'] = 'salah';
                }
            } else {
                $detail['status'] = 'essay';
                $detail['skor_didapat'] = null;
                $detail['keterangan'] = null;
            }
            
            $detailPerSoal[] = $detail;
        }
        
        // Dalam getJawabanMahasiswa() method
return response()->json([
    'success' => true,
    'data' => [
        'id_tugas' => $tugas->id_tugas,
        'id_mahasiswa' => $simpanTugas->id_mahasiswa,
        'mahasiswa' => [
            'id_mahasiswa' => $simpanTugas->mahasiswa->id,
            'nama' => $simpanTugas->mahasiswa->name,
            'nim' => $simpanTugas->mahasiswa->nim,
            'kelas' => $simpanTugas->mahasiswa->kelasMahasiswa->kelas ?? '-',
        ],
        'tugas' => [
            'id_tugas' => $tugas->id_tugas,
            'nama_soal' => $tugas->nama_soal,
            'total_skor' => $tugas->total_skor ?? 100,
            'kelas_nama' => $tugas->kelas->nama_kelas ?? '-',
        ],
        'jawaban_per_soal' => $detailPerSoal,
        'nilai' => $simpanTugas->nilai,
        'status' => $simpanTugas->status,
        'status_display' => $simpanTugas->status === 'dinilai' ? 'Sudah Dinilai' : 
                          ($simpanTugas->status === 'terlambat' ? 'Terlambat' : 'Belum Dinilai'),
        'waktu_pengumpulan' => $simpanTugas->waktu_pengumpulan,
        'catatan_dosen' => $simpanTugas->catatan_dosen, // Kirim sebagai catatan_dosen
    ]
]);
        
    } catch (\Exception $e) {
        \Log::error('Error get jawaban: ' . $e->getMessage());
        
        return response()->json([
            'success' => false,
            'message' => 'Gagal memuat detail jawaban: ' . $e->getMessage()
        ], 500);
    }
}

// Method untuk menyimpan nilai essay
public function simpanNilaiEssay(Request $request, $idTugas, $idMahasiswa)
{
    try {
        $dosenId = Auth::guard('dosen')->id();
        
        // Validasi tugas milik dosen
        $tugas = Tugas::where('id_tugas', $idTugas)
            ->where('id_dosen', $dosenId)
            ->firstOrFail();
            
        // Ambil data simpan tugas
        $simpanTugas = SimpanTugas::where('id_tugas', $idTugas)
            ->where('id_mahasiswa', $idMahasiswa)
            ->firstOrFail();
        
        // Validasi input
        $request->validate([
            'skor_essay' => 'required|array',
            'skor_essay.*' => 'nullable|numeric|min:0',
            'keterangan_essay' => 'nullable|array',
            'keterangan_essay.*' => 'nullable|string|max:500',
        ]);
        
        $skorEssay = $request->skor_essay;
        $keteranganEssay = $request->keterangan_essay ?? [];
        
        // Format soal untuk menghitung
        $soalArray = [];
        try {
            if (is_array($tugas->soal)) {
                $soalArray = $tugas->soal;
            } elseif (is_string($tugas->soal) && !empty($tugas->soal)) {
                $soalArray = json_decode($tugas->soal, true) ?? [];
            }
        } catch (\Exception $e) {
            $soalArray = [];
        }
        
        // Format jawaban
        $jawabanArray = [];
        try {
            if (is_array($simpanTugas->jawaban)) {
                $jawabanArray = $simpanTugas->jawaban;
            } elseif (is_string($simpanTugas->jawaban) && !empty($simpanTugas->jawaban)) {
                $jawabanArray = json_decode($simpanTugas->jawaban, true) ?? [];
            }
        } catch (\Exception $e) {
            $jawabanArray = [];
        }
        
        // Ambil skor per soal
        $skorPerSoal = $tugas->skor_per_soal ?? [];
        $totalSkor = $tugas->total_skor ?? 100;
        
        // Hitung total nilai
        $totalNilai = 0;
        
        foreach ($soalArray as $index => $soal) {
            $skorSoal = $skorPerSoal[$index] ?? 0;
            
            if ($soal['tipe_soal'] === 'pilihan_ganda') {
                $jawabanMahasiswa = $jawabanArray[$index] ?? null;
                $jawabanBenar = $soal['jawaban_benar'] ?? null;
                
                if ($jawabanMahasiswa === $jawabanBenar) {
                    $totalNilai += $skorSoal;
                }
            } else {
                // Essay - ambil dari input
                $skorEssaySoal = $skorEssay[$index] ?? 0;
                if ($skorEssaySoal > $skorSoal) {
                    $skorEssaySoal = $skorSoal; // Batasi maksimal skor
                }
                $totalNilai += $skorEssaySoal;
            }
        }
        
        // Konversi ke skala 100
        $nilaiAkhir = ($totalNilai / $totalSkor) * 100;
        
        // Update simpan_tugas
        $simpanTugas->update([
            'skor_essay' => $skorEssay,
            'keterangan_essay' => $keteranganEssay,
            'nilai' => round($nilaiAkhir, 2),
            'status' => 'dinilai',
            'diperiksa_oleh' => $dosenId,
            'diperiksa_pada' => now(),
            'keterangan' => 'Dinilai manual oleh dosen'
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Nilai berhasil disimpan!',
            'data' => [
                'nilai' => round($nilaiAkhir, 2),
                'total_skor' => $totalNilai,
                'skor_essay' => $skorEssay,
                'keterangan_essay' => $keteranganEssay
            ]
        ]);
        
    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => 'Validasi gagal',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        \Log::error('Error simpan nilai essay: ' . $e->getMessage());
        
        return response()->json([
            'success' => false,
            'message' => 'Gagal menyimpan nilai: ' . $e->getMessage()
        ], 500);
    }
}




// Method untuk nilai otomatis PER PENGUMPULAN
public function nilaiOtomatis($idTugas)
{
    try {
        $dosen = Auth::guard('dosen')->user();
        
        $tugas = Tugas::where('id_tugas', $idTugas)
            ->where('id_dosen', $dosen->id_dosen)
            ->firstOrFail();
        
        // Format soal untuk cek jenis
        $soalArray = [];
        try {
            if (is_array($tugas->soal)) {
                $soalArray = $tugas->soal;
            } elseif (is_string($tugas->soal) && !empty($tugas->soal)) {
                $soalArray = json_decode($tugas->soal, true) ?? [];
            }
        } catch (\Exception $e) {
            $soalArray = [];
        }
        
        // Cek apakah semua soal pilihan ganda
        $semuaPG = collect($soalArray)->every(fn($s) => $s['tipe_soal'] === 'pilihan_ganda');
        
        if (!$semuaPG) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak dapat dinilai otomatis karena ada soal essay',
                'data' => [
                    'pilihan_ganda' => collect($soalArray)->where('tipe_soal', 'pilihan_ganda')->count(),
                    'essay' => collect($soalArray)->where('tipe_soal', 'essay')->count()
                ]
            ], 422);
        }
        
        // Ambil pengumpulan yang belum dinilai
        $pengumpulan = SimpanTugas::where('id_tugas', $idTugas)
            ->where('status', 'dikumpulkan')
            ->get();
        
        $dinilai = 0;
        $gagal = 0;
        
        foreach ($pengumpulan as $item) {
            try {
                // Gunakan jawaban dari simpan_tugas
                $jawabanArray = [];
                try {
                    if (is_array($item->jawaban)) {
                        $jawabanArray = $item->jawaban;
                    } elseif (is_string($item->jawaban) && !empty($item->jawaban)) {
                        $jawabanArray = json_decode($item->jawaban, true) ?? [];
                    }
                } catch (\Exception $e) {
                    $jawabanArray = [];
                }
                
                // Hitung nilai otomatis
                $skorPerSoal = $tugas->skor_per_soal ?? [];
                $totalSkor = $tugas->total_skor ?? 100;
                $nilai = 0;
                
                foreach ($soalArray as $index => $soal) {
                    if ($soal['tipe_soal'] === 'pilihan_ganda') {
                        $jawabanMahasiswa = $jawabanArray[$index] ?? null;
                        $jawabanBenar = $soal['jawaban_benar'] ?? null;
                        $skorSoal = $skorPerSoal[$index] ?? 0;
                        
                        if ($jawabanMahasiswa === $jawabanBenar) {
                            $nilai += $skorSoal;
                        }
                    }
                }
                
                // Konversi ke skala 100
                $nilaiAkhir = ($nilai / $totalSkor) * 100;
                
                // Update nilai
                $item->update([
                    'nilai' => round($nilaiAkhir, 2),
                    'status' => 'dinilai',
                    'diperiksa_oleh' => $dosen->id_dosen,
                    'diperiksa_pada' => now(),
                    'keterangan' => 'Dinilai otomatis berdasarkan kunci jawaban'
                ]);
                
                $dinilai++;
                
            } catch (\Exception $e) {
                \Log::error('Error auto-nilai: ' . $e->getMessage(), [
                    'simpan_tugas_id' => $item->id_simpan_tugas
                ]);
                $gagal++;
            }
        }
        
        return response()->json([
            'success' => true,
            'message' => "Berhasil menilai $dinilai pengumpulan, $gagal gagal",
            'data' => [
                'dinilai' => $dinilai,
                'gagal' => $gagal,
                'tipe_soal' => 'pilihan_ganda'
            ]
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error nilai otomatis: ' . $e->getMessage());
        
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan: ' . $e->getMessage()
        ], 500);
    }
}


// Controller - Method updateNilai
public function updateNilai(Request $request, $idTugas, $idMahasiswa)
{
    \DB::enableQueryLog(); // Aktifkan query log
    
    try {
        $dosenId = Auth::guard('dosen')->id();
        
        // 1. Validasi
        $request->validate([
            'nilai' => 'required|numeric|min:0|max:100',
            'catatan_dosen' => 'nullable|string|max:500',
        ]);
        
        \Log::info('📥 REQUEST DATA:', [
            'nilai' => $request->nilai,
            'catatan_dosen' => $request->catatan_dosen,
            'all' => $request->all()
        ]);
        
        // 2. Cari data
        $simpanTugas = SimpanTugas::where('id_tugas', $idTugas)
            ->where('id_mahasiswa', $idMahasiswa)
            ->first();
            
        if (!$simpanTugas) {
            \Log::error('❌ Data tidak ditemukan', [
                'tugas_id' => $idTugas,
                'mahasiswa_id' => $idMahasiswa
            ]);
            throw new \Exception('Data tidak ditemukan');
        }
        
        \Log::info('🔍 DATA SEBELUM UPDATE:', [
            'id_simpan_tugas' => $simpanTugas->id_simpan_tugas,
            'nilai_lama' => $simpanTugas->nilai,
            'catatan_lama' => $simpanTugas->catatan_dosen
        ]);
        
        // 3. Update
        $updateData = [
            'nilai' => round($request->nilai, 2),
            'catatan_dosen' => $request->catatan_dosen ?? 'Dinilai manual',
            'status' => 'dinilai',
            'updated_at' => now()
        ];
        
        \Log::info('💾 UPDATE DATA:', $updateData);
        
        // Update dengan cara yang berbeda
        $affectedRows = \DB::table('simpan_tugas')
            ->where('id_simpan_tugas', $simpanTugas->id_simpan_tugas)
            ->update($updateData);
            
        \Log::info('📈 ROWS AFFECTED:', ['affected' => $affectedRows]);
        
        // 4. Cek hasil update
        $updatedData = \DB::table('simpan_tugas')
            ->where('id_simpan_tugas', $simpanTugas->id_simpan_tugas)
            ->first();
            
        \Log::info('🔍 DATA SETELAH UPDATE:', [
            'nilai_baru' => $updatedData->nilai,
            'catatan_baru' => $updatedData->catatan_dosen
        ]);
        
        // 5. Log query yang dijalankan
        $queries = \DB::getQueryLog();
        \Log::info('📝 SQL QUERIES:', $queries);
        
        return response()->json([
            'success' => true,
            'message' => 'Update berhasil!',
            'data' => [
                'nilai' => $updatedData->nilai,
                'catatan_dosen' => $updatedData->catatan_dosen,
                'rows_affected' => $affectedRows,
                'debug' => [
                    'request_nilai' => $request->nilai,
                    'old_nilai' => $simpanTugas->nilai,
                    'new_nilai' => $updatedData->nilai
                ]
            ]
        ]);
        
    } catch (\Exception $e) {
        \Log::error('❌ ERROR UPDATE:', [
            'message' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ]);
        
        return response()->json([
            'success' => false,
            'message' => 'Error: ' . $e->getMessage()
        ], 500);
    }
}
// Method untuk nilai otomatis per mahasiswa (CREATE method ini)
public function nilaiOtomatisMahasiswa($idTugas, $idMahasiswa)
{
    try {
        $dosenId = Auth::guard('dosen')->id();
        
        $tugas = Tugas::where('id_tugas', $idTugas)
            ->where('id_dosen', $dosenId)
            ->firstOrFail();
            
        $simpanTugas = SimpanTugas::where('id_tugas', $idTugas)
            ->where('id_mahasiswa', $idMahasiswa)
            ->firstOrFail();
        
        // Format soal
        $soalArray = [];
        try {
            if (is_array($tugas->soal)) {
                $soalArray = $tugas->soal;
            } elseif (is_string($tugas->soal) && !empty($tugas->soal)) {
                $soalArray = json_decode($tugas->soal, true) ?? [];
            }
        } catch (\Exception $e) {
            $soalArray = [];
        }
        
        // Cek apakah semua soal PG
        $semuaPG = collect($soalArray)->every(fn($s) => ($s['tipe_soal'] ?? '') === 'pilihan_ganda');
        
        if (!$semuaPG) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak dapat dinilai otomatis karena ada soal essay',
                'data' => [
                    'pilihan_ganda' => collect($soalArray)->where('tipe_soal', 'pilihan_ganda')->count(),
                    'essay' => collect($soalArray)->where('tipe_soal', 'essay')->count()
                ]
            ], 422);
        }
        
        // Format jawaban
        $jawabanArray = [];
        try {
            if (is_array($simpanTugas->jawaban)) {
                $jawabanArray = $simpanTugas->jawaban;
            } elseif (is_string($simpanTugas->jawaban) && !empty($simpanTugas->jawaban)) {
                $jawabanArray = json_decode($simpanTugas->jawaban, true) ?? [];
            }
        } catch (\Exception $e) {
            $jawabanArray = [];
        }
        
        // Hitung nilai otomatis
        $skorPerSoal = $tugas->skor_per_soal ?? [];
        $totalSkor = $tugas->total_skor ?? 100;
        $nilai = 0;
        
        foreach ($soalArray as $index => $soal) {
            if (($soal['tipe_soal'] ?? '') === 'pilihan_ganda') {
                $jawabanMahasiswa = $jawabanArray[$index] ?? null;
                $jawabanBenar = $soal['jawaban_benar'] ?? null;
                $skorSoal = $skorPerSoal[$index] ?? 0;
                
                if ($jawabanMahasiswa === $jawabanBenar) {
                    $nilai += $skorSoal;
                }
            }
        }
        
        // Konversi ke skala 100
        $nilaiAkhir = ($nilai / $totalSkor) * 100;
        
        // Update nilai
        $simpanTugas->update([
            'nilai' => round($nilaiAkhir, 2),
            'status' => 'dinilai',
            'diperiksa_oleh' => $dosenId,
            'diperiksa_pada' => now(),
            'keterangan' => 'Dinilai otomatis berdasarkan kunci jawaban'
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Nilai otomatis berhasil diterapkan!',
            'data' => [
                'nilai' => round($nilaiAkhir, 2),
                'total_skor' => $nilai,
                'skor_maksimal' => $totalSkor
            ]
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error nilai otomatis mahasiswa: ' . $e->getMessage());
        
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan: ' . $e->getMessage()
        ], 500);
    }
}

// Tambahkan method ini di DosenController.php

// Tambahkan method ini di DosenController.php

/**
 * Method untuk menampilkan halaman edit nilai tugas
 */
public function editNilaiTugas($idTugas, $idMahasiswa)
{
    try {
        $dosenId = Auth::guard('dosen')->id();
        
        // Validasi tugas milik dosen
        $tugas = Tugas::with(['kelas'])
            ->where('id_tugas', $idTugas)
            ->where('id_dosen', $dosenId)
            ->firstOrFail();
            
        // Ambil data simpan tugas
        $simpanTugas = SimpanTugas::with(['mahasiswa.kelasMahasiswa'])
            ->where('id_tugas', $idTugas)
            ->where('id_mahasiswa', $idMahasiswa)
            ->firstOrFail();
        
        // Format soal dari tugas
        $soalArray = [];
        try {
            if (is_array($tugas->soal)) {
                $soalArray = $tugas->soal;
            } elseif (is_string($tugas->soal) && !empty($tugas->soal)) {
                $soalArray = json_decode($tugas->soal, true) ?? [];
            }
        } catch (\Exception $e) {
            $soalArray = [];
        }
        
        // Format jawaban dari simpan_tugas
        $jawabanArray = [];
        try {
            if (is_array($simpanTugas->jawaban)) {
                $jawabanArray = $simpanTugas->jawaban;
            } elseif (is_string($simpanTugas->jawaban) && !empty($simpanTugas->jawaban)) {
                $jawabanArray = json_decode($simpanTugas->jawaban, true) ?? [];
            }
        } catch (\Exception $e) {
            $jawabanArray = [];
        }
        
        // Format essay answer jika ada
        $essayAnswer = $simpanTugas->jawaban_essay;
        if (is_string($essayAnswer) && !empty($essayAnswer)) {
            try {
                $essayAnswer = json_decode($essayAnswer, true);
            } catch (\Exception $e) {
                // Tetap sebagai string
            }
        }
        
        // Format skor essay jika ada
        $skorEssay = $simpanTugas->skor_essay ?? [];
        if (is_string($skorEssay) && !empty($skorEssay)) {
            try {
                $skorEssay = json_decode($skorEssay, true) ?? [];
            } catch (\Exception $e) {
                $skorEssay = [];
            }
        }
        
        // Format keterangan essay jika ada
        $keteranganEssay = $simpanTugas->keterangan_essay ?? [];
        if (is_string($keteranganEssay) && !empty($keteranganEssay)) {
            try {
                $keteranganEssay = json_decode($keteranganEssay, true) ?? [];
            } catch (\Exception $e) {
                $keteranganEssay = [];
            }
        }
        
        // Siapkan detail per soal
        $skorPerSoal = $tugas->skor_per_soal ?? [];
        $detailPerSoal = [];
        $totalSkorMaksimal = $tugas->total_skor ?? 100;
        
        foreach ($soalArray as $index => $soal) {
            $jawabanMahasiswa = $jawabanArray[$index] ?? null;
            $skorSoal = $skorPerSoal[$index] ?? 0;
            
            $detail = [
                'nomor' => $index + 1,
                'soal' => $soal['soal'] ?? '',
                'tipe' => $soal['tipe_soal'] ?? '',
                'jawaban_mahasiswa' => $jawabanMahasiswa,
                'skor_maksimal' => $skorSoal,
                'status' => 'belum',
                'skor_didapat' => 0,
                'keterangan' => ''
            ];
            
            if ($soal['tipe_soal'] === 'pilihan_ganda') {
                $detail['opsi_jawaban'] = $soal['opsi_jawaban'] ?? [];
                $detail['jawaban_benar'] = $soal['jawaban_benar'] ?? null;
                
                if ($jawabanMahasiswa === $detail['jawaban_benar']) {
                    $detail['skor_didapat'] = $skorSoal;
                    $detail['status'] = 'benar';
                } else {
                    $detail['skor_didapat'] = 0;
                    $detail['status'] = 'salah';
                }
            } else {
                // Soal essay
                $detail['status'] = 'essay';
                $detail['skor_didapat'] = $skorEssay[$index] ?? null;
                $detail['keterangan'] = $keteranganEssay[$index] ?? null;
            }
            
            $detailPerSoal[] = $detail;
        }
        
        // Hitung total skor yang didapat
        $totalSkorDidapat = 0;
        $soalEssay = collect($detailPerSoal)->where('tipe', 'essay')->count();
        
        foreach ($detailPerSoal as $soal) {
            $totalSkorDidapat += $soal['skor_didapat'] ?? 0;
        }
        
        // Konversi ke nilai 0-100 jika ada total skor maksimal
        $nilaiAkhir = $simpanTugas->nilai;
        if (!$nilaiAkhir && $totalSkorMaksimal > 0) {
            $nilaiAkhir = ($totalSkorDidapat / $totalSkorMaksimal) * 100;
        }
        
        // Tentukan status remedial
        $statusRemedial = $nilaiAkhir < 50 ? 'Remedial' : 'Lulus';
        
        return view('dosen.edit-nilai', [
            'tugas' => $tugas,
            'simpanTugas' => $simpanTugas,
            'mahasiswa' => $simpanTugas->mahasiswa,
            'detailSoal' => $detailPerSoal,
            'totalSkorMaksimal' => $totalSkorMaksimal,
            'totalSkorDidapat' => $totalSkorDidapat,
            'nilaiAkhir' => $nilaiAkhir,
            'statusRemedial' => $statusRemedial,
            'soalEssay' => $soalEssay,
            'essayAnswer' => $essayAnswer,
            'catatanDosen' => $simpanTugas->catatan_dosen,
            'keterangan' => $simpanTugas->keterangan,
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error loading edit nilai: ' . $e->getMessage());
        
        return redirect()->back()
            ->with('error', 'Gagal memuat halaman edit nilai: ' . $e->getMessage());
    }
}

/**
 * Method untuk menyimpan nilai yang diedit
 */
public function simpanNilaiTugas(Request $request, $idTugas, $idMahasiswa)
{
    try {
        $dosenId = Auth::guard('dosen')->id();
        
        // Validasi tugas milik dosen
        $tugas = Tugas::where('id_tugas', $idTugas)
            ->where('id_dosen', $dosenId)
            ->firstOrFail();
            
        // Ambil data simpan tugas
        $simpanTugas = SimpanTugas::where('id_tugas', $idTugas)
            ->where('id_mahasiswa', $idMahasiswa)
            ->firstOrFail();
        
        // Validasi input
        $request->validate([
            'nilai' => 'required|numeric|min:0|max:100',
            'catatan_dosen' => 'nullable|string|max:1000',
            'keterangan' => 'nullable|string|max:500',
            'skor_essay' => 'nullable|array',
            'skor_essay.*' => 'nullable|numeric|min:0',
            'keterangan_essay' => 'nullable|array',
            'keterangan_essay.*' => 'nullable|string|max:500',
            'status_remedial' => 'nullable|in:Remedial,Lulus,Tidak Lulus',
        ]);
        
        // Update data
        $dataUpdate = [
            'nilai' => round($request->nilai, 2),
            'catatan_dosen' => $request->catatan_dosen,
            'keterangan' => $request->keterangan,
            'status' => 'dinilai',
            'diperiksa_oleh' => $dosenId,
            'diperiksa_pada' => now(),
        ];
        
        // Simpan skor essay jika ada
        if ($request->has('skor_essay')) {
            $dataUpdate['skor_essay'] = json_encode($request->skor_essay);
        }
        
        // Simpan keterangan essay jika ada
        if ($request->has('keterangan_essay')) {
            $dataUpdate['keterangan_essay'] = json_encode($request->keterangan_essay);
        }
        
        // Update status remedial jika perlu
        if ($request->has('status_remedial')) {
            // Anda bisa menambahkan logika untuk menangani status remedial
            // Misalnya menambahkan field khusus untuk remedial
            $dataUpdate['keterangan'] = $dataUpdate['keterangan'] . 
                (empty($dataUpdate['keterangan']) ? '' : ' | ') . 
                'Status: ' . $request->status_remedial;
        }
        
        $simpanTugas->update($dataUpdate);
        
        // Log aktivitas
        $simpanTugas->tambahLog('nilai_diperbarui', [
            'nilai_lama' => $simpanTugas->getOriginal('nilai'),
            'nilai_baru' => $request->nilai,
            'catatan' => $request->catatan_dosen,
            'oleh_dosen' => $dosenId,
        ]);
        
        \Log::info('✅ Nilai tugas berhasil diperbarui:', [
            'dosen_id' => $dosenId,
            'tugas_id' => $idTugas,
            'mahasiswa_id' => $idMahasiswa,
            'nilai' => $request->nilai,
            'status_remedial' => $request->status_remedial ?? 'default',
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Nilai berhasil diperbarui!',
            'data' => [
                'nilai' => $request->nilai,
                'status' => 'dinilai',
                'catatan_dosen' => $request->catatan_dosen,
                'keterangan' => $request->keterangan,
            ]
        ]);
        
    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => 'Validasi gagal',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        \Log::error('❌ Error simpan nilai tugas: ' . $e->getMessage(), [
            'tugas_id' => $idTugas,
            'mahasiswa_id' => $idMahasiswa,
            'request' => $request->all()
        ]);
        
        return response()->json([
            'success' => false,
            'message' => 'Gagal menyimpan nilai: ' . $e->getMessage()
        ], 500);
    }
}

/**
 * Method untuk halaman penilaian cepat (quick grade)
 */
public function penilaianCepat($idTugas)
{
    try {
        $dosenId = Auth::guard('dosen')->id();
        
        // Ambil tugas
        $tugas = Tugas::with(['kelas'])
            ->where('id_tugas', $idTugas)
            ->where('id_dosen', $dosenId)
            ->firstOrFail();
        
        // Ambil semua pengumpulan untuk tugas ini
        $pengumpulan = SimpanTugas::with(['mahasiswa.kelasMahasiswa'])
            ->where('id_tugas', $idTugas)
            ->whereNotNull('waktu_pengumpulan')
            ->orderBy('waktu_pengumpulan', 'desc')
            ->get()
            ->map(function($item) use ($tugas) {
                $nilai = $item->nilai;
                $status = $item->status;
                
                // Jika belum dinilai, cek apakah bisa otomatis
                if (!$nilai || $status !== 'dinilai') {
                    $soalArray = [];
                    try {
                        if (is_array($tugas->soal)) {
                            $soalArray = $tugas->soal;
                        } elseif (is_string($tugas->soal)) {
                            $soalArray = json_decode($tugas->soal, true) ?? [];
                        }
                    } catch (\Exception $e) {
                        $soalArray = [];
                    }
                    
                    // Cek apakah semua soal PG
                    $semuaPG = collect($soalArray)->every(function($soal) {
                        return ($soal['tipe_soal'] ?? '') === 'pilihan_ganda';
                    });
                    
                    $item->dapat_dinilai_otomatis = $semuaPG;
                } else {
                    $item->dapat_dinilai_otomatis = false;
                }
                
                return $item;
            });
        
        return view('dosen.penilaian-cepat', [
            'tugas' => $tugas,
            'pengumpulan' => $pengumpulan,
            'totalBelumDinilai' => $pengumpulan->where('status', '!=', 'dinilai')->count(),
            'totalSudahDinilai' => $pengumpulan->where('status', 'dinilai')->count(),
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error loading penilaian cepat: ' . $e->getMessage());
        
        return redirect()->back()
            ->with('error', 'Gagal memuat halaman penilaian: ' . $e->getMessage());
    }
}

/**
 * Method untuk batch update nilai (multiple mahasiswa)
 */
public function batchUpdateNilai(Request $request, $idTugas)
{
    try {
        $dosenId = Auth::guard('dosen')->id();
        
        // Validasi tugas milik dosen
        $tugas = Tugas::where('id_tugas', $idTugas)
            ->where('id_dosen', $dosenId)
            ->firstOrFail();
        
        // Validasi input
        $request->validate([
            'nilai_mahasiswa' => 'required|array',
            'nilai_mahasiswa.*.id_mahasiswa' => 'required|exists:users,id',
            'nilai_mahasiswa.*.nilai' => 'required|numeric|min:0|max:100',
            'nilai_mahasiswa.*.catatan' => 'nullable|string|max:500',
        ]);
        
        $successCount = 0;
        $failedCount = 0;
        
        foreach ($request->nilai_mahasiswa as $data) {
            try {
                $simpanTugas = SimpanTugas::where('id_tugas', $idTugas)
                    ->where('id_mahasiswa', $data['id_mahasiswa'])
                    ->first();
                
                if ($simpanTugas) {
                    $simpanTugas->update([
                        'nilai' => round($data['nilai'], 2),
                        'catatan_dosen' => $data['catatan'] ?? null,
                        'status' => 'dinilai',
                        'diperiksa_oleh' => $dosenId,
                        'diperiksa_pada' => now(),
                    ]);
                    
                    $successCount++;
                } else {
                    $failedCount++;
                }
            } catch (\Exception $e) {
                $failedCount++;
                \Log::error('Error batch update nilai: ' . $e->getMessage(), [
                    'tugas_id' => $idTugas,
                    'mahasiswa_id' => $data['id_mahasiswa'] ?? null
                ]);
            }
        }
        
        return response()->json([
            'success' => true,
            'message' => "Berhasil memperbarui $successCount nilai, $failedCount gagal",
            'data' => [
                'success' => $successCount,
                'failed' => $failedCount,
                'total' => count($request->nilai_mahasiswa)
            ]
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error batch update: ' . $e->getMessage());
        
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan: ' . $e->getMessage()
        ], 500);
    }
}


// tandom
// Tambahkan method untuk page kelola akses
public function kelolaAksesPage()
{
    $dosen = Auth::guard('dosen')->user();
    
    // Kirim data dasar ke view
    $data = [
        'user' => $dosen,
        'page' => 'kelola-akses',
        
        // Data tambahan untuk Blade (jika perlu)
        'kelasSaya' => Kelas::where('id_dosen', $dosen->id_dosen)->count(),
        'totalAksesDiberikan' => DosenKelasAkses::where('dosen_pemilik_id', $dosen->id_dosen)->count(),
        'totalAksesDiterima' => DosenKelasAkses::where('dosen_diberi_akses_id', $dosen->id_dosen)
            ->where('status', 'approved')->count(),
    ];
    
    return view('dosen.kelola-akses', $data);
}

/**
 * API: Ambil data hak akses untuk React dengan filter prodi
 */
/**
 * API: Dosen lain untuk dropdown - HANYA prodi yang sama
 */
public function getDosenLain(Request $request)
{
    try {
        $dosen = Auth::guard('dosen')->user();
        $prodiDosen = $dosen->prodi;
        
        \Log::info('🔍 Mencari dosen lain untuk prodi:', [
            'dosen_id' => $dosen->id_dosen,
            'prodi_dosen' => $prodiDosen,
            'nama_dosen' => $dosen->nama
        ]);
        
        // HANYA tampilkan dosen dengan prodi yang sama
        $query = Dosen::where('id_dosen', '!=', $dosen->id_dosen)
            ->where('prodi', $prodiDosen);
            
        if ($request->has('search') && $request->search) {
            $searchTerm = $request->search;
            $query->where(function($q) use ($searchTerm) {
                $q->where('nama', 'like', '%' . $searchTerm . '%')
                  ->orWhere('nip', 'like', '%' . $searchTerm . '%');
            });
        }
        
        // HANYA kolom yang ada di database (matkul dihapus)
        $dosenLain = $query->orderBy('nama')
            ->get(['id_dosen', 'nama', 'nip', 'prodi']);
        
        \Log::info('📊 Hasil pencarian dosen lain:', [
            'total' => $dosenLain->count(),
            'prodi' => $prodiDosen,
            'dosen_list' => $dosenLain->pluck('nama')->toArray()
        ]);
        
        return response()->json([
            'success' => true,
            'dosen' => $dosenLain,
            'prodi' => $prodiDosen,
            'total' => $dosenLain->count()
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error getDosenLain: ' . $e->getMessage(), [
            'request' => $request->all()
        ]);
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan'
        ], 500);
    }
}

/**
 * API: Ambil data hak akses untuk React
 */
public function getAksesData(Request $request)
{
    try {
        $dosen = Auth::guard('dosen')->user();
        $prodiDosen = $dosen->prodi;
        
        // Kelas yang dimiliki
        $kelasSaya = Kelas::where('id_dosen', $dosen->id_dosen)
            ->where('prodi', $prodiDosen)
            ->get(['id_kelas', 'nama_kelas', 'kode_mata_kuliah', 'nama_mata_kuliah', 'angkatan', 'prodi']);
        
        // Akses yang diberikan
        $aksesDiberikan = DosenKelasAkses::with(['kelas', 'dosenDiberiAkses'])
            ->where('dosen_pemilik_id', $dosen->id_dosen)
            ->whereHas('kelas', function($query) use ($prodiDosen) {
                $query->where('prodi', $prodiDosen);
            })
            ->get()
            ->map(function($akses) {
                return [
                    'id' => $akses->id,
                    'kelas' => [
                        'id_kelas' => $akses->kelas->id_kelas,
                        'nama_kelas' => $akses->kelas->nama_kelas,
                        'prodi' => $akses->kelas->prodi,
                    ],
                    'dosen_diberi_akses' => [
                        'id_dosen' => $akses->dosenDiberiAkses->id_dosen,
                        'nama' => $akses->dosenDiberiAkses->nama,
                        'nip' => $akses->dosenDiberiAkses->nip,
                        'prodi' => $akses->dosenDiberiAkses->prodi,
                        // matkul dihapus
                    ],
                    'akses_materi' => $akses->akses_materi,
                    'akses_tugas' => $akses->akses_tugas,
                    'akses_presensi' => $akses->akses_presensi,
                    'akses_nilai' => $akses->akses_nilai,
                    'bisa_edit' => $akses->bisa_edit,
                    'status' => $akses->status,
                    'created_at' => $akses->created_at,
                    'berlaku_sampai' => $akses->berlaku_sampai,
                    'catatan' => $akses->catatan,
                ];
            });
            
        // Akses yang diterima
        $aksesDiterima = DosenKelasAkses::with(['kelas', 'dosenPemilik'])
            ->where('dosen_diberi_akses_id', $dosen->id_dosen)
            ->where('status', 'approved')
            ->whereHas('dosenPemilik', function($query) use ($prodiDosen) {
                $query->where('prodi', $prodiDosen);
            })
            ->get()
            ->map(function($akses) {
                return [
                    'id' => $akses->id,
                    'kelas' => [
                        'id_kelas' => $akses->kelas->id_kelas,
                        'nama_kelas' => $akses->kelas->nama_kelas,
                        'kode_mata_kuliah' => $akses->kelas->kode_mata_kuliah,
                        'nama_mata_kuliah' => $akses->kelas->nama_mata_kuliah,
                        'angkatan' => $akses->kelas->angkatan,
                        'prodi' => $akses->kelas->prodi,
                    ],
                    'dosen_pemilik' => [
                        'id_dosen' => $akses->dosenPemilik->id_dosen,
                        'nama' => $akses->dosenPemilik->nama,
                        'nip' => $akses->dosenPemilik->nip,
                        'prodi' => $akses->dosenPemilik->prodi,
                        // matkul dihapus
                    ],
                    'akses_materi' => $akses->akses_materi,
                    'akses_tugas' => $akses->akses_tugas,
                    'akses_presensi' => $akses->akses_presensi,
                    'akses_nilai' => $akses->akses_nilai,
                    'bisa_edit' => $akses->bisa_edit,
                    'created_at' => $akses->created_at,
                    'berlaku_sampai' => $akses->berlaku_sampai,
                    'catatan' => $akses->catatan,
                ];
            });
        
        return response()->json([
            'success' => true,
            'kelasSaya' => $kelasSaya,
            'aksesDiberikan' => $aksesDiberikan,
            'aksesDiterima' => $aksesDiterima,
            'prodi' => $prodiDosen,
            'total' => [
                'kelas' => $kelasSaya->count(),
                'diberikan' => $aksesDiberikan->count(),
                'diterima' => $aksesDiterima->count(),
            ]
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error getAksesData: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan server'
        ], 500);
    }
}


/**
 * API: Beri akses ke dosen lain
 */
public function storeAkses(Request $request)
{
    try {
        $dosen = Auth::guard('dosen')->user();
        
        $request->validate([
            'kelas_id' => 'required|exists:kelas,id_kelas',
            'dosen_diberi_akses_id' => 'required|exists:dosen,id_dosen',
            'akses_materi' => 'boolean',
            'akses_tugas' => 'boolean',
            'akses_presensi' => 'boolean',
            'akses_nilai' => 'boolean',
            'bisa_edit' => 'boolean',
            'catatan' => 'nullable|string',
            'berlaku_sampai' => 'nullable|date',
        ]);
        
        // Validasi: hanya pemilik kelas yang bisa beri akses
        $kelas = Kelas::findOrFail($request->kelas_id);
        if ($kelas->id_dosen != $dosen->id_dosen) {
            return response()->json([
                'success' => false,
                'message' => 'Anda bukan pemilik kelas ini'
            ], 403);
        }
        
        // Validasi: tidak bisa beri akses ke diri sendiri
        if ($request->dosen_diberi_akses_id == $dosen->id_dosen) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak bisa memberi akses ke diri sendiri'
            ], 422);
        }
        
        // Cek apakah sudah ada akses
        $existing = DosenKelasAkses::where('kelas_id', $request->kelas_id)
            ->where('dosen_diberi_akses_id', $request->dosen_diberi_akses_id)
            ->first();
            
        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'Akses sudah diberikan sebelumnya'
            ], 422);
        }
        
        // Buat akses
        $akses = DosenKelasAkses::create([
            'kelas_id' => $request->kelas_id,
            'dosen_pemilik_id' => $dosen->id_dosen,
            'dosen_diberi_akses_id' => $request->dosen_diberi_akses_id,
            'akses_materi' => $request->akses_materi ?? true,
            'akses_tugas' => $request->akses_tugas ?? true,
            'akses_presensi' => $request->akses_presensi ?? false,
            'akses_nilai' => $request->akses_nilai ?? false,
            'bisa_edit' => $request->bisa_edit ?? false,
            'status' => 'approved',
            'catatan' => $request->catatan,
            'berlaku_sampai' => $request->berlaku_sampai,
            'created_at' => now(),
        ]);
        
        \Log::info('✅ Akses diberikan:', [
            'pemilik' => $dosen->nama,
            'penerima' => Dosen::find($request->dosen_diberi_akses_id)->nama,
            'kelas' => $kelas->nama_kelas
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Akses berhasil diberikan',
            'data' => $akses
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error store akses: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan: ' . $e->getMessage()
        ], 500);
    }
}

/**
 * API: Update hak akses
 */
public function updateAkses(Request $request, $id)
{
    try {
        $dosen = Auth::guard('dosen')->user();
        
        $request->validate([
            'akses_materi' => 'boolean',
            'akses_tugas' => 'boolean',
            'akses_presensi' => 'boolean',
            'akses_nilai' => 'boolean',
            'catatan' => 'nullable|string',
        ]);
        
        $akses = DosenKelasAkses::findOrFail($id);
        
        // Validasi: hanya pemilik kelas yang bisa update
        if ($akses->dosen_pemilik_id != $dosen->id_dosen) {
            return response()->json([
                'success' => false,
                'message' => 'Anda bukan pemilik akses ini'
            ], 403);
        }
        
        $akses->update([
            'akses_materi' => $request->akses_materi ?? $akses->akses_materi,
            'akses_tugas' => $request->akses_tugas ?? $akses->akses_tugas,
            'akses_presensi' => $request->akses_presensi ?? $akses->akses_presensi,
            'akses_nilai' => $request->akses_nilai ?? $akses->akses_nilai,
            'catatan' => $request->catatan ?? $akses->catatan,
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Hak akses berhasil diperbarui',
            'data' => $akses
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error update akses: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan'
        ], 500);
    }
}

/**
 * API: Hapus akses
 */
public function deleteAkses($id)
{
    try {
        $dosen = Auth::guard('dosen')->user();
        
        $akses = DosenKelasAkses::findOrFail($id);
        
        // Validasi: hanya pemilik kelas yang bisa hapus
        if ($akses->dosen_pemilik_id != $dosen->id_dosen) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak berhak menghapus akses ini'
            ], 403);
        }
        
        $akses->delete();
        
        \Log::info('🗑️ Akses dihapus:', [
            'akses_id' => $id,
            'kelas' => $akses->kelas->nama_kelas,
            'dosen_penerima' => $akses->dosenDiberiAkses->nama
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Akses berhasil dihapus'
        ]);
        
    } catch (\Exception $e) {
        \Log::error('Error delete akses: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Terjadi kesalahan'
        ], 500);
    }
}




}
