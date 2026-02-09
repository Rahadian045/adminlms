<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tugas extends Model
{
    protected $table = 'tugas';
    protected $primaryKey = 'id_tugas';
    
    protected $fillable = [
        'kode_matkul',
        'id_kelas',
        'id_dosen',
        'nama_soal',
        'tipe_soal',
        'soal',
        'opsi_jawaban',
        'jawaban_benar',
        'deadline',
        'status',
        'skor_per_soal', // 🔥 TAMBAHAN
        'total_skor',    // 🔥 TAMBAHAN
    ];

    protected $casts = [
        'opsi_jawaban' => 'array',
        'skor_per_soal' => 'array', // 🔥 TAMBAHAN
        'deadline' => 'datetime',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($tugas) {
            // Pastikan kode_matkul tidak null
            if (empty($tugas->kode_matkul)) {
                $kelas = Kelas::find($tugas->id_kelas);
                if ($kelas) {
                    $tugas->kode_matkul = $kelas->kode_mata_kuliah;
                }
            }

            // Set default status jika tidak ada
            if (empty($tugas->status)) {
                $tugas->status = 'aktif';
            }

            // Set tipe_soal otomatis berdasarkan jumlah soal
            if (!empty($tugas->soal)) {
                $soalData = is_string($tugas->soal) ? json_decode($tugas->soal, true) : $tugas->soal;
                if (is_array($soalData)) {
                    $tugas->tipe_soal = count($soalData) > 1 ? 'multi' : 'single';
                    
                    // 🔥 SET DEFAULT SKOR PER SOAL JIKA KOSONG
                    if (empty($tugas->skor_per_soal)) {
                        $jumlahSoal = count($soalData);
                        if ($jumlahSoal > 0) {
                            $defaultSkor = 100 / $jumlahSoal;
                            $skorArray = [];
                            
                            for ($i = 0; $i < $jumlahSoal; $i++) {
                                $skorArray[$i] = round($defaultSkor, 2);
                            }
                            
                            $tugas->skor_per_soal = $skorArray;
                            $tugas->total_skor = 100;
                        }
                    }
                }
            }
        });

        static::updating(function ($tugas) {
            // 🔥 UPDATE TOTAL SKOR JIKA SOAL BERUBAH
            if ($tugas->isDirty('soal')) {
                $soalData = is_string($tugas->soal) ? json_decode($tugas->soal, true) : $tugas->soal;
                if (is_array($soalData)) {
                    $jumlahSoal = count($soalData);
                    
                    // Jika skor_per_soal belum ada atau jumlahnya berbeda
                    if (empty($tugas->skor_per_soal) || count($tugas->skor_per_soal) !== $jumlahSoal) {
                        $defaultSkor = $tugas->total_skor / $jumlahSoal;
                        $skorArray = [];
                        
                        for ($i = 0; $i < $jumlahSoal; $i++) {
                            // Coba pertahankan skor lama jika ada
                            $skorLama = $tugas->skor_per_soal[$i] ?? $defaultSkor;
                            $skorArray[$i] = round($skorLama, 2);
                        }
                        
                        // Sesuaikan total agar sama dengan total_skor
                        $totalSkorArray = array_sum($skorArray);
                        if ($totalSkorArray != $tugas->total_skor) {
                            $faktor = $tugas->total_skor / $totalSkorArray;
                            foreach ($skorArray as $i => $skor) {
                                $skorArray[$i] = round($skor * $faktor, 2);
                            }
                        }
                        
                        $tugas->skor_per_soal = $skorArray;
                    }
                }
            }
        });
    }

    /* RELASI */
    public function dosen()
    {
        return $this->belongsTo(Dosen::class, 'id_dosen', 'id_dosen');
    }

    public function kelas()
    {
        return $this->belongsTo(Kelas::class, 'id_kelas', 'id_kelas');
    }

    public function simpanTugas()
    {
        return $this->hasMany(SimpanTugas::class, 'id_tugas', 'id_tugas');
    }

    public function mahasiswaYangSudahMengerjakan()
    {
        return $this->belongsToMany(
            User::class,
            'simpan_tugas',
            'id_tugas',
            'id_mahasiswa'
        )->withPivot(['nilai', 'status', 'waktu_pengumpulan']);
    }

    public function jumlahPengumpulan()
    {
        return $this->simpanTugas()->whereNotNull('waktu_pengumpulan')->count();
    }

    public function sudahDinilaiCount()
    {
        return $this->simpanTugas()->where('status', 'dinilai')->count();
    }

    // 🔥 METHOD BARU: Hitung skor otomatis
    public function hitungNilaiOtomatis($jawabanMahasiswa)
    {
        try {
            $soalArray = is_array($this->soal) ? $this->soal : json_decode($this->soal, true);
            $skorArray = $this->skor_per_soal ?? [];
            
            if (!is_array($soalArray) || !is_array($skorArray)) {
                return 0;
            }

            $totalNilai = 0;
            
            foreach ($soalArray as $index => $soal) {
                $skorSoal = $skorArray[$index] ?? 0;
                
                if ($soal['tipe_soal'] === 'pilihan_ganda') {
                    $jawabanBenar = $soal['jawaban_benar'] ?? null;
                    $jawabanMahasiswaSoal = $jawabanMahasiswa[$index] ?? null;
                    
                    if ($jawabanMahasiswaSoal === $jawabanBenar) {
                        $totalNilai += $skorSoal;
                    }
                } else {
                    // Untuk essay, default dapat 0 atau bisa disesuaikan
                    // Nilai essay harus dinilai manual
                }
            }
            
            return round($totalNilai, 2);
            
        } catch (\Exception $e) {
            // Log::error('Error hitungNilaiOtomatis: ' . $e->getMessage());
            return 0;
        }
    }

    // 🔥 METHOD BARU: Format skor untuk tampilan
    public function formatSkorUntukTampilan()
    {
        try {
            $soalArray = is_array($this->soal) ? $this->soal : json_decode($this->soal, true);
            $skorArray = $this->skor_per_soal ?? [];
            
            if (!is_array($soalArray) || !is_array($skorArray)) {
                return [];
            }

            $result = [];
            foreach ($soalArray as $index => $soal) {
                $result[] = [
                    'index' => $index,
                    'soal' => $soal['soal'] ?? '',
                    'tipe_soal' => $soal['tipe_soal'] ?? '',
                    'skor' => $skorArray[$index] ?? 0,
                ];
            }
            
            return $result;
        } catch (\Exception $e) {
            return [];
        }
    }



    // app/Models/Tugas.php

// Tambahkan method untuk cek tipe soal
public function isAllMultipleChoice()
{
    try {
        $soalArray = is_array($this->soal) ? $this->soal : json_decode($this->soal, true);
        
        if (!is_array($soalArray) || empty($soalArray)) {
            return false;
        }
        
        foreach ($soalArray as $soal) {
            if ($soal['tipe_soal'] !== 'pilihan_ganda') {
                return false;
            }
        }
        
        return true;
    } catch (\Exception $e) {
        return false;
    }
}

// Method untuk mendapatkan detail jenis soal
public function getJenisSoalDetails()
{
    try {
        $soalArray = is_array($this->soal) ? $this->soal : json_decode($this->soal, true);
        
        if (!is_array($soalArray)) {
            return [
                'pilihan_ganda' => 0,
                'essay' => 0,
                'total' => 0
            ];
        }
        
        $details = [
            'pilihan_ganda' => 0,
            'essay' => 0,
            'total' => count($soalArray)
        ];
        
        foreach ($soalArray as $soal) {
            if ($soal['tipe_soal'] === 'pilihan_ganda') {
                $details['pilihan_ganda']++;
            } elseif ($soal['tipe_soal'] === 'essay') {
                $details['essay']++;
            }
        }
        
        return $details;
    } catch (\Exception $e) {
        return [
            'pilihan_ganda' => 0,
            'essay' => 0,
            'total' => 0
        ];
    }
}
}