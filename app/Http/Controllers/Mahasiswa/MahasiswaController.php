<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\Dosen;
use App\Models\Materi;
use App\Models\Presensi;
use Illuminate\Support\Facades\Storage;
use App\Events\ChatMessageSent;
use App\Models\ChatMessage;
use App\Models\KelasMahasiswa;
use App\Models\User;
use App\Models\Tugas;
use App\Models\Kelas;
use App\Models\SimpanTugas; // ✅ TAMBAHKAN MODEL BARU
use Carbon\Carbon;

class MahasiswaController extends Controller
{
    // Tambahkan di MahasiswaController.php
// Di MahasiswaController.php
public function dashboard()
{
    $user = Auth::user();
    
    // Ambil kelas mahasiswa untuk mendapatkan angkatan
    $kelasMahasiswa = $user->kelasMahasiswa;
    $angkatan = $kelasMahasiswa ? $kelasMahasiswa->angkatan : '2021';
    
    // Hitung semester otomatis berdasarkan angkatan
    $semesterInfo = $this->hitungSemesterOtomatis($angkatan);
    
    // Ambil semua kelas yang diambil mahasiswa
    $kelas = Kelas::where('id_kelas_mahasiswa', $user->id_kelas_mahasiswa)
        ->with('dosen')
        ->get();
    
    // Hitung statistik
    $totalMataKuliah = $kelas->count();
    
    // Hitung total materi dari semua kelas
    $totalMateri = Materi::whereIn('id_kelas', $kelas->pluck('id_kelas'))->count();
    
    // Hitung total presensi mahasiswa
    $totalPresensi = Presensi::where('user_id', $user->id)->count();
    
    // Hitung total tugas yang sudah dikerjakan
    $totalTugasDikerjakan = SimpanTugas::where('id_mahasiswa', $user->id)
        ->whereNotNull('waktu_pengumpulan')
        ->count();
    
    // Ambil semua tugas dari kelas mahasiswa
    $totalTugas = Tugas::whereIn('id_kelas', $kelas->pluck('id_kelas'))->count();
    
    // Hitung jumlah dosen yang mengampu
    $dosenIds = $kelas->pluck('id_dosen')->unique();
    $totalDosen = Dosen::whereIn('id_dosen', $dosenIds)->count();
    
    // Hitung progress keseluruhan
    $totalProgress = $totalTugas > 0 ? round(($totalTugasDikerjakan / $totalTugas) * 100) : 0;
    
    // Siapkan data user untuk dikirim ke view
    $userData = [
        'name' => $user->name,
        'prodi' => $kelasMahasiswa ? $kelasMahasiswa->program_studi : 'FKIP',
        'nim' => $user->nim,
        'angkatan' => $angkatan,
        'semester_number' => $semesterInfo['number'],
        'semester_type' => $semesterInfo['type'],
        'semester_full' => $semesterInfo['full_label'],
        'kelas_mahasiswa' => $kelasMahasiswa ? $kelasMahasiswa->kelas : '-',
        'foto' => $user->foto
    ];
    
    // Kirim data ke view
    return view('mahasiswa.dashboard', [
        'user' => $userData,
        'stats' => [
            'totalMataKuliah' => $totalMataKuliah,
            'totalMateri' => $totalMateri,
            'totalPresensi' => $totalPresensi,
            'totalTugas' => $totalTugas,
            'totalTugasDikerjakan' => $totalTugasDikerjakan,
            'totalDosen' => $totalDosen,
            'totalProgress' => $totalProgress
        ]
    ]);
}

// Fungsi hitung semester otomatis
private function hitungSemesterOtomatis($angkatan)
{
    $now = now();
    $currentYear = $now->year;
    $currentMonth = $now->month;
    $currentDate = $now->day;
    
    // Validasi input angkatan
    if (!$angkatan || $angkatan < 2000 || $angkatan > $currentYear) {
        $angkatan = '2021'; // Fallback
    }
    
    $tahunMasuk = (int) $angkatan;
    
    // Menentukan semester ganjil/genap berdasarkan bulan
    // Agustus(8)-Januari(1): Semester Ganjil
    // Februari(2)-Juli(7): Semester Genap
    $isSemesterGanjil = ($currentMonth >= 8 || $currentMonth <= 1);
    
    // Menghitung semester yang sudah ditempuh
    $semester = 0;
    
    if ($currentYear === $tahunMasuk) {
        // Mahasiswa baru tahun ini
        $semester = $isSemesterGanjil ? 1 : 2;
    } else {
        $tahunBerjalan = $currentYear - $tahunMasuk;
        
        if ($isSemesterGanjil) {
            // Semester ganjil (Agustus-Jan)
            $semester = ($tahunBerjalan * 2) + 1;
        } else {
            // Semester genap (Feb-Jul)
            $semester = $tahunBerjalan * 2;
        }
    }
    
    // Validasi semester maksimal (biasanya 8 semester untuk S1)
    $semester = min($semester, 8);
    
    // Jika tanggal masih di awal semester (Agustus-September), tetap di semester sebelumnya untuk genap
    if ($currentMonth === 8 && $currentDate < 15) {
        $semester = max(1, $semester - 1);
    }
    
    return [
        'number' => (string) $semester,
        'type' => $isSemesterGanjil ? 'Ganjil' : 'Genap',
        'full_label' => "Semester $semester (" . ($isSemesterGanjil ? 'Ganjil' : 'Genap') . ")"
    ];
}
    public function edit()
    {
        $user = User::with('kelasMahasiswa')->findOrFail(auth()->id());
        $kelasMahasiswa = KelasMahasiswa::all();

        return view('mahasiswa.profile', compact('user', 'kelasMahasiswa'));
    }

    public function update(Request $request)
    {
        $user = auth()->user();

        $request->validate([
            'name' => 'required|string',
            'email' => 'required|email',
            'nim' => 'required',
            'id_kelas_mahasiswa' => 'required|exists:kelas_mahasiswa,id',
            'foto' => 'nullable|image|max:2048',
        ]);

        $data = [
            'name' => $request->name,
            'email' => $request->email,
            'nim' => $request->nim,
            'id_kelas_mahasiswa' => $request->id_kelas_mahasiswa,
        ];

        if ($request->password) {
            $data['password'] = Hash::make($request->password);
        }

        if ($request->hasFile('foto')) {
            if ($user->foto) {
                Storage::disk('public')->delete($user->foto);
            }
            $data['foto'] = $request->file('foto')->store('foto-profil', 'public');
        }

        $user->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Profil berhasil diperbarui'
        ]);
    }

    public function mataKuliah()
{
    $user = Auth::user();

    $kelas = \App\Models\Kelas::with('dosen')
        ->where('id_kelas_mahasiswa', $user->id_kelas_mahasiswa)
        ->get()
        ->map(function ($k) {
            // Ambil foto dosen
            $fotoDosen = '/images/default-avatar.png';
            
            if ($k->dosen && !empty($k->dosen->gambar)) {
                // Format path foto dosen dengan benar
                $gambarPath = $k->dosen->gambar;
                
                // Jika sudah full URL atau path lengkap
                if (str_starts_with($gambarPath, 'http') || 
                    str_starts_with($gambarPath, '/storage/') || 
                    str_starts_with($gambarPath, '/')) {
                    $fotoDosen = $gambarPath;
                } else {
                    $fotoDosen = '/storage/' . $gambarPath;
                }
                
                // Verifikasi file ada
                if (!str_starts_with($fotoDosen, 'http')) {
                    $cleanPath = str_replace('/storage/', '', $gambarPath);
                    if (!Storage::disk('public')->exists($cleanPath)) {
                        $fotoDosen = '/images/default-avatar.png';
                    }
                }
            }
            
            return [
                'id_kelas' => $k->id_kelas,
                'kode_mata_kuliah' => $k->kode_mata_kuliah,
                'nama_mata_kuliah' => $k->nama_mata_kuliah,
                'nama_kelas' => $k->nama_kelas,
                'angkatan' => $k->angkatan,
                'prodi' => $k->prodi,
                'program_studi' => $k->prodi, // alias untuk kompatibilitas
                'dosen' => $k->dosen ? [
                    'id_dosen' => $k->dosen->id_dosen,
                    'nama' => $k->dosen->nama,
                    'nip' => $k->dosen->nip,
                    'email' => $k->dosen->email,
                    'foto' => $fotoDosen, // Tambahkan foto dosen
                    'foto_raw' => $k->dosen->gambar,
                    'prodi' => $k->dosen->prodi,
                ] : null
            ];
        });

    return view('mahasiswa.matakuliah', [
        'kelas' => $kelas
    ]);
}

  public function materi($idKelas)
{
    $kelas = \App\Models\Kelas::with('dosen')
        ->where('id_kelas', $idKelas)
        ->firstOrFail();

    $materi = \App\Models\Materi::with('dosen')
        ->where('id_kelas', $idKelas)
        ->whereNotNull('file_materi')
        ->orderBy('pertemuan', 'asc')
        ->orderBy('uploaded_at', 'desc')
        ->get();

    // Ambil daftar pertemuan unik untuk filter
    $pertemuanList = \App\Models\Materi::where('id_kelas', $idKelas)
        ->whereNotNull('file_materi')
        ->whereNotNull('pertemuan')
        ->distinct()
        ->pluck('pertemuan')
        ->sort()
        ->values();

    return view('mahasiswa.materi', [
        'materi'         => $materi,
        'kelas'          => $kelas,
        'idKelas'        => $idKelas,
        'pertemuanList'  => $pertemuanList
    ]);
}

    public function tugas($idKelas)
{
    $user = Auth::user();

    $kelas = Kelas::where('id_kelas', $idKelas)
        ->where('id_kelas_mahasiswa', $user->id_kelas_mahasiswa)
        ->firstOrFail();

    $tugas = Tugas::where('id_kelas', $idKelas)
        ->where('status', 'aktif')
        ->latest()
        ->get();

    // Ambil semua tugas yang sudah dikerjakan oleh mahasiswa ini
    $tugasDikerjakan = SimpanTugas::where('id_mahasiswa', $user->id)
        ->whereIn('id_tugas', $tugas->pluck('id_tugas'))
        ->get()
        ->keyBy('id_tugas')
        ->map(function($item) {
            return [
                'waktu_pengumpulan' => $item->waktu_pengumpulan,
                'nilai' => $item->nilai,
                'status' => $item->status,
                'catatan_dosen' => $item->catatan_dosen,
            ];
        });

    return view('mahasiswa.tugas', [
        'tugas' => $tugas,
        'kelas' => $kelas,
        'user'  => $user,
        'tugasDikerjakan' => $tugasDikerjakan
    ]);
}

    public function mulaiUjian(Request $request)
    {
        $request->validate([
            'id_tugas' => 'required|exists:tugas,id_tugas'
        ]);

        return response()->json([
            'redirect' => route('mahasiswa.ujian', $request->id_tugas)
        ]);
    }

    public function ujian($idTugas)
{
    $tugas = Tugas::where('id_tugas', $idTugas)
        ->where('status', 'aktif')
        ->firstOrFail();

    // PAKSA jadi array
    $soals = [];

    if ($tugas->soal) {
        $decoded = json_decode($tugas->soal, true);
        $soals = is_array($decoded) ? array_values($decoded) : [];
    }
    
    // 🔥 TAMBAHAN: Ambil skor per soal
    $skorPerSoal = [];
    if (!empty($tugas->skor_per_soal)) {
        if (is_array($tugas->skor_per_soal)) {
            $skorPerSoal = $tugas->skor_per_soal;
        } elseif (is_string($tugas->skor_per_soal)) {
            $decoded = json_decode($tugas->skor_per_soal, true);
            $skorPerSoal = json_last_error() === JSON_ERROR_NONE ? $decoded : [];
        }
    }
    
    // Gabungkan soal dengan skor untuk dikirim ke view
    $soalWithSkor = [];
    foreach ($soals as $index => $soal) {
        $soalWithSkor[] = array_merge($soal, [
            'skor' => $skorPerSoal[$index] ?? 0
        ]);
    }

    // Cek apakah sudah pernah mengerjakan
    $mahasiswaId = Auth::id();
    $simpanTugas = SimpanTugas::where('id_tugas', $idTugas)
        ->where('id_mahasiswa', $mahasiswaId)
        ->first();

    // Jika sudah pernah mengerjakan dan sudah submit
    if ($simpanTugas && $simpanTugas->waktu_pengumpulan) {
        return redirect()->route('mahasiswa.tugas', $tugas->id_kelas)
            ->with('error', 'Anda sudah mengumpulkan tugas ini');
    }

    return view('mahasiswa.ujian', [
        'tugas' => $tugas,
        'soals' => $soalWithSkor, // 🔥 Sekarang sudah ada skor
    ]);
}

    /* ================= SIMPAN JAWABAN UJIAN ================= */
/* ================= SIMPAN JAWABAN UJIAN ================= */
public function simpanUjian(Request $request)
{
    $request->validate([
        'id_tugas' => 'required|exists:tugas,id_tugas',
        'jawaban' => 'required|array',
    ]);

    $user = Auth::user();
    $tugas = Tugas::findOrFail($request->id_tugas);

    // Cek deadline
    if ($tugas->deadline && Carbon::now()->gt($tugas->deadline)) {
        return response()->json([
            'success' => false,
            'message' => 'Waktu pengerjaan sudah habis'
        ], 400);
    }

    // Cek apakah sudah pernah mengerjakan
    $simpanTugas = SimpanTugas::firstOrNew([
        'id_tugas' => $request->id_tugas,
        'id_mahasiswa' => $user->id,
    ]);

    // Update atau buat data baru
    $simpanTugas->id_kelas = $tugas->id_kelas;
    $simpanTugas->jawaban = $request->jawaban;
    
    // 🔥 TAMBAHAN: Hitung nilai otomatis untuk pilihan ganda
    $hasilPenilaian = $this->hitungNilaiOtomatis($tugas, $request->jawaban);
    $simpanTugas->nilai_sementara = $hasilPenilaian['total_nilai'];
    $simpanTugas->detail_nilai = $hasilPenilaian['detail_nilai'];
    
    // Jika essay, simpan ke jawaban_essay juga
    $isEssay = isset($request->jawaban[0]) && is_string($request->jawaban[0]);
    if ($isEssay) {
        $simpanTugas->jawaban_essay = implode("\n\n", $request->jawaban);
    }
    
    // Tambah log aktivitas
    $log = $simpanTugas->log_aktivitas ?? [];
    $log[] = [
        'waktu' => now()->toDateTimeString(),
        'aksi' => 'auto_save',
        'jumlah_jawaban' => count($request->jawaban),
        'nilai_sementara' => $hasilPenilaian['total_nilai']
    ];
    $simpanTugas->log_aktivitas = $log;
    
    // Tambah jumlah percobaan jika sudah ada sebelumnya
    if ($simpanTugas->exists) {
        $simpanTugas->jumlah_percobaan += 1;
    }

    $simpanTugas->save();

    return response()->json([
        'success' => true,
        'message' => 'Jawaban berhasil disimpan',
        'data' => [
            'id_simpan_tugas' => $simpanTugas->id_simpan_tugas,
            'jumlah_jawaban' => count($request->jawaban),
            'nilai_sementara' => $hasilPenilaian['total_nilai']
        ]
    ]);
}

/* ================= SUBMIT FINAL UJIAN - SESUAI DATABASE ================= */
public function submitUjian(Request $request)
{
    try {
        $request->validate([
            'id_tugas' => 'required|exists:tugas,id_tugas',
            'jawaban' => 'required|array',
        ]);

        $user = Auth::user();
        $tugas = Tugas::findOrFail($request->id_tugas);

        // Cek deadline
        $isLate = $tugas->deadline && Carbon::now()->gt($tugas->deadline);
        
        // Tentukan status SESUAI ENUM DI DATABASE
        $status = $isLate ? 'terlambat' : 'belum_dinilai';
        
        // Hitung nilai otomatis hanya untuk pilihan ganda
        $hasilPenilaian = $this->hitungNilaiOtomatis($tugas, $request->jawaban);
        
        // Jika ada soal essay, tetap status belum_dinilai
        if ($hasilPenilaian['hanya_essay']) {
            $nilaiFinal = null; // Essay belum dinilai
        } else {
            $nilaiFinal = $hasilPenilaian['total_nilai'];
            // Jika semua soal PG dan sudah dapat nilai, bisa ubah ke dinilai
            if ($hasilPenilaian['total_nilai'] > 0 && $hasilPenilaian['jumlah_soal_dinilai'] > 0) {
                $status = 'dinilai';
            }
        }

        // Gunakan updateOrCreate untuk menghindari duplicate
        $simpanTugas = SimpanTugas::updateOrCreate(
            [
                'id_tugas' => $request->id_tugas,
                'id_mahasiswa' => $user->id,
            ],
            [
                'id_kelas' => $tugas->id_kelas,
                'jawaban' => $request->jawaban,
                'waktu_pengumpulan' => now(),
                'nilai' => $nilaiFinal,
                'status' => $status,
                'catatan_dosen' => $nilaiFinal === null ? 'Menunggu penilaian dosen' : 'Dinilai otomatis',
                'updated_at' => now(),
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Tugas berhasil dikumpulkan',
            'redirect' => route('mahasiswa.tugas', $tugas->id_kelas),
            'data' => [
                'id_simpan_tugas' => $simpanTugas->id_simpan_tugas,
                'status' => $simpanTugas->status,
                'status_display' => $this->getStatusDisplay($simpanTugas->status),
                'waktu_pengumpulan' => $simpanTugas->waktu_pengumpulan,
                'terlambat' => $isLate,
                'nilai_otomatis' => $hasilPenilaian['total_nilai'],
                'jumlah_soal_dinilai' => $hasilPenilaian['jumlah_soal_dinilai'],
                'hanya_essay' => $hasilPenilaian['hanya_essay']
            ]
        ]);

    } catch (\Exception $e) {
        \Log::error('Error submit ujian: ' . $e->getMessage());
        
        return response()->json([
            'success' => false,
            'message' => 'Gagal mengumpulkan tugas: ' . $e->getMessage()
        ], 500);
    }
}

/* ================= FUNGSI GET STATUS DISPLAY ================= */
private function getStatusDisplay($status)
{
    $statusMap = [
        'belum_dinilai' => 'Belum Dinilai',
        'dinilai' => 'Sudah Dinilai', 
        'terlambat' => 'Terlambat',
    ];
    
    return $statusMap[$status] ?? $status;
}

/* ================= FUNGSI HITUNG NILAI OTOMATIS ================= */
private function hitungNilaiOtomatis($tugas, $jawabanMahasiswa)
{
    try {
        // Decode soal dari tugas
        $soalArray = [];
        if (is_array($tugas->soal)) {
            $soalArray = $tugas->soal;
        } elseif (is_string($tugas->soal) && !empty($tugas->soal)) {
            $decoded = json_decode($tugas->soal, true);
            $soalArray = json_last_error() === JSON_ERROR_NONE ? $decoded : [];
        }
        
        // Ambil skor per soal
        $skorArray = [];
        if (!empty($tugas->skor_per_soal)) {
            if (is_array($tugas->skor_per_soal)) {
                $skorArray = $tugas->skor_per_soal;
            } elseif (is_string($tugas->skor_per_soal)) {
                $decoded = json_decode($tugas->skor_per_soal, true);
                $skorArray = json_last_error() === JSON_ERROR_NONE ? $decoded : [];
            }
        }
        
        $totalNilai = 0;
        $detailNilai = [];
        $jumlahSoalDinilai = 0;
        $hanyaEssay = true;
        
        foreach ($soalArray as $index => $soal) {
            $jawabanMahasiswaSoal = $jawabanMahasiswa[$index] ?? null;
            $skorSoal = $skorArray[$index] ?? 0;
            
            $detail = [
                'soal_index' => $index,
                'tipe_soal' => $soal['tipe_soal'] ?? 'pilihan_ganda',
                'skor_maksimal' => $skorSoal,
                'jawaban_mahasiswa' => $jawabanMahasiswaSoal,
                'benar' => false,
                'skor_didapat' => 0
            ];
            
            if (($soal['tipe_soal'] ?? '') === 'pilihan_ganda') {
                $hanyaEssay = false;
                $jawabanBenar = $soal['jawaban_benar'] ?? null;
                
                if ($jawabanMahasiswaSoal === $jawabanBenar) {
                    $totalNilai += $skorSoal;
                    $detail['benar'] = true;
                    $detail['skor_didapat'] = $skorSoal;
                    $detail['jawaban_benar'] = $jawabanBenar;
                    $jumlahSoalDinilai++;
                } else {
                    $detail['jawaban_benar'] = $jawabanBenar;
                    $detail['skor_didapat'] = 0;
                }
            } else {
                // Essay tidak dinilai otomatis
                $detail['catatan'] = 'Menunggu penilaian dosen';
                $detail['skor_didapat'] = null;
            }
            
            $detailNilai[] = $detail;
        }
        
        return [
            'total_nilai' => round($totalNilai, 2),
            'detail_nilai' => $detailNilai,
            'jumlah_soal_dinilai' => $jumlahSoalDinilai,
            'hanya_essay' => $hanyaEssay
        ];
        
    } catch (\Exception $e) {
        \Log::error('Error hitung nilai otomatis: ' . $e->getMessage());
        return [
            'total_nilai' => 0,
            'detail_nilai' => [],
            'jumlah_soal_dinilai' => 0,
            'hanya_essay' => false
        ];
    }
}

    /* ================= KELUAR UJIAN ================= */
    public function keluarUjian(Request $request)
    {
        $request->validate([
            'id_tugas' => 'nullable|exists:tugas,id_tugas',
            'jawaban' => 'nullable|array',
        ]);

        // Jika ada jawaban yang dikirim, simpan terlebih dahulu
        if ($request->has('jawaban') && $request->has('id_tugas')) {
            $user = Auth::user();
            $tugas = Tugas::find($request->id_tugas);
            
            if ($tugas) {
                SimpanTugas::updateOrCreate(
                    [
                        'id_tugas' => $request->id_tugas,
                        'id_mahasiswa' => $user->id,
                    ],
                    [
                        'id_kelas' => $tugas->id_kelas,
                        'jawaban' => $request->jawaban,
                    ]
                );
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Berhasil keluar dari ujian'
        ]);
    }

    public function presensi($idKelas)
    {
        $user = Auth::user();

        $kelas = Kelas::with('dosen')
            ->where('id_kelas', $idKelas)
            ->where('id_kelas_mahasiswa', $user->id_kelas_mahasiswa)
            ->firstOrFail();

        return view('mahasiswa.presensi', [
            'kelas'          => $kelas,
            'idKelas'        => $kelas->id_kelas,
            'kodeMatkul'     => $kelas->kode_mata_kuliah,
            'namaMatkul'     => $kelas->nama_mata_kuliah,
        ]);
    }

    public function submitPresensi(Request $request)
    {
        $user = Auth::user();
        $now  = Carbon::now();

        /* ================= BATAS JAM PRESENSI ================= */
        $now = Carbon::now('Asia/Jakarta');
        $startTime = Carbon::createFromTime(7, 0, 0, 'Asia/Jakarta');
        $endTime   = Carbon::createFromTime(17, 0, 0, 'Asia/Jakarta');

        if (!$now->between($startTime, $endTime)) {
            return response()->json([
                'message' => 'Presensi hanya dibuka pukul 07.00 – 17.00 WIB'
            ], 403);
        }

        /* ================= VALIDASI REQUEST ================= */
        $request->validate([
            'id_kelas'    => 'required|integer',
            'kode_matkul' => 'required|string',
            'tanggal'     => 'required|date',
            'jam'         => 'required|string',
            'foto'        => 'nullable|string',

            'desa'        => 'nullable|string',
            'kecamatan'   => 'nullable|string',
            'kabupaten'   => 'nullable|string',
            'jarak_km'    => 'nullable|numeric',

            'face_status' => 'nullable|string',
            'face_score'  => 'nullable|numeric',
            'face_motion' => 'nullable|string',
        ]);

        /* ================= VALIDASI KELAS ================= */
        $valid = Kelas::where('id_kelas', $request->id_kelas)
            ->where('kode_mata_kuliah', $request->kode_matkul)
            ->exists();

        if (!$valid) {
            return response()->json([
                'message' => 'Presensi tidak valid untuk kelas ini'
            ], 403);
        }

        /* ================= CEK SUDAH PRESENSI HARI INI ================= */
        $alreadyPresensi = Presensi::where('user_id', $user->id)
            ->whereDate('tanggal', $now->toDateString())
            ->where('kode_matkul', $request->kode_matkul)
            ->exists();

        if ($alreadyPresensi) {
            return response()->json([
                'message' => 'Anda sudah melakukan presensi hari ini'
            ], 409);
        }

        /* ================= SIMPAN FOTO ================= */
        $fotoPath = null;

        if ($request->foto) {
            $base64 = preg_replace('/^data:image\/\w+;base64,/', '', $request->foto);
            $image  = base64_decode($base64);

            $fileName = 'presensi_' . time() . '_' . $user->id . '.png';
            $path = 'presensi/' . $fileName;

            Storage::disk('public')->put($path, $image);
            $fotoPath = $path;
        }

        /* ================= SIMPAN PRESENSI ================= */
        Presensi::create([
            'user_id'     => $user->id,
            'kode_matkul' => $request->kode_matkul,

            'desa'        => $request->desa,
            'kecamatan'   => $request->kecamatan,
            'kabupaten'   => $request->kabupaten,
            'jarak_km'    => $request->jarak_km,

            'jam'         => $now->format('H:i:s'),
            'tanggal'     => $now->toDateString(),

            'face_status' => $request->face_status,
            'face_score'  => $request->face_score,
            'face_motion' => $request->face_motion,

            'foto'        => $fotoPath,
            'status'      => 'hadir',
        ]);

        return response()->json([
            'message' => 'Presensi berhasil disimpan'
        ]);
    }

 public function chat($kodeMatkul)
{
    $user = Auth::user();
    
    // Cek apakah kodeMatkul valid untuk user ini
    $isValidMatkul = Kelas::where('id_kelas_mahasiswa', $user->id_kelas_mahasiswa)
        ->where('kode_mata_kuliah', $kodeMatkul)
        ->exists();

    if (!$isValidMatkul) {
        // Jika kode matkul tidak valid, arahkan ke matkul pertama
        $firstMatkul = Kelas::where('id_kelas_mahasiswa', $user->id_kelas_mahasiswa)
            ->first();
            
        if ($firstMatkul) {
            return redirect()->route('mahasiswa.chat', $firstMatkul->kode_mata_kuliah);
        } else {
            abort(404, 'Tidak ada mata kuliah yang tersedia');
        }
    }

    // Ambil info mata kuliah
    $matkulInfo = Kelas::where('kode_mata_kuliah', $kodeMatkul)
        ->where('id_kelas_mahasiswa', $user->id_kelas_mahasiswa)
        ->first();

    return view('mahasiswa.chat', [
        'kodeMatkul' => $kodeMatkul,
        'matkulInfo' => $matkulInfo
    ]);
}

    public function getMessages($kodeMatkul)
    {
        return ChatMessage::with('user:id,name,foto')
            ->where('kode_matkul', $kodeMatkul)
            ->orderBy('created_at')
            ->get();
    }

    public function send(Request $request)
    {
        $request->validate([
            'kode_matkul' => 'required',
            'message'     => 'required|string'
        ]);

        $chat = ChatMessage::create([
            'kode_matkul' => $request->kode_matkul,
            'user_id'     => Auth::id(),
            'message'     => $request->message,
        ]);

        broadcast(new ChatMessageSent($chat))->toOthers();

        return response()->json(
            $chat->load('user:id,name,foto')
        );
    }

    public function pembelajaran($idKelas)
{
    $kelas = \App\Models\Kelas::with('dosen')
        ->where('id_kelas', $idKelas)
        ->firstOrFail();

    $videos = \App\Models\Materi::with('dosen')
        ->where('id_kelas', $idKelas)
        ->whereNotNull('video_materi')
        ->orderBy('pertemuan', 'asc')
        ->orderBy('uploaded_at', 'desc')
        ->get();

    // Ambil daftar pertemuan unik untuk video
    $pertemuanList = \App\Models\Materi::where('id_kelas', $idKelas)
        ->whereNotNull('video_materi')
        ->whereNotNull('pertemuan')
        ->distinct()
        ->pluck('pertemuan')
        ->sort()
        ->values();

    return view('mahasiswa.pembelajaran', [
        'kelas'          => $kelas,
        'videos'         => $videos,
        'idKelas'        => $idKelas,
        'pertemuanList'  => $pertemuanList
    ]);
}
}