<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SimpanTugas extends Model
{
    protected $table = 'simpan_tugas';
    protected $primaryKey = 'id_simpan_tugas';

    protected $fillable = [
        'id_tugas',
        'id_mahasiswa',
        'id_kelas',
        'jawaban',
        'jawaban_essay',
        'file_tugas',
        'nilai',
        'status',
        'catatan_dosen',
        'waktu_pengumpulan',
        'jumlah_percobaan',
        'log_aktivitas',
    ];

    protected $casts = [
        'jawaban' => 'array',
        'log_aktivitas' => 'array',
        'waktu_pengumpulan' => 'datetime',
        'nilai' => 'decimal:2',
    ];

    /* ================= RELASI ================= */

    // 🔹 SimpanTugas → Tugas
    public function tugas()
    {
        return $this->belongsTo(
            Tugas::class,
            'id_tugas',
            'id_tugas'
        );
    }

    // 🔹 SimpanTugas → User (Mahasiswa)
    public function mahasiswa()
    {
        return $this->belongsTo(
            User::class,
            'id_mahasiswa',
            'id'
        );
    }

    // 🔹 SimpanTugas → Kelas
    public function kelas()
    {
        return $this->belongsTo(
            Kelas::class,
            'id_kelas',
            'id_kelas'
        );
    }

    /* ================= SCOPE ================= */

    /**
     * Scope untuk tugas yang sudah dikumpulkan
     */
    public function scopeSudahDikumpulkan($query)
    {
        return $query->whereNotNull('waktu_pengumpulan');
    }

    /**
     * Scope untuk tugas yang sudah dinilai
     */
    public function scopeSudahDinilai($query)
    {
        return $query->where('status', 'dinilai');
    }

    /**
     * Scope untuk tugas yang belum dinilai
     */
    public function scopeBelumDinilai($query)
    {
        return $query->where('status', 'belum_dinilai');
    }

    /**
     * Scope untuk tugas yang terlambat
     */
    public function scopeTerlambat($query)
    {
        return $query->where('status', 'terlambat');
    }

    /**
     * Scope untuk tugas mahasiswa tertentu
     */
    public function scopeByMahasiswa($query, $id_mahasiswa)
    {
        return $query->where('id_mahasiswa', $id_mahasiswa);
    }

    /**
     * Scope untuk tugas kelas tertentu
     */
    public function scopeByKelas($query, $id_kelas)
    {
        return $query->where('id_kelas', $id_kelas);
    }

    /**
     * Scope untuk tugas dengan deadline mendatang
     */
    public function scopeDeadlineMendatang($query, $days = 7)
    {
        return $query->whereHas('tugas', function($q) use ($days) {
            $q->whereBetween('deadline', [now(), now()->addDays($days)]);
        });
    }

    /* ================= METHOD ================= */

    /**
     * Cek apakah tugas sudah dikumpulkan
     */
    public function sudahDikumpulkan()
    {
        return !is_null($this->waktu_pengumpulan);
    }

    /**
     * Cek apakah tugas sudah dinilai
     */
    public function sudahDinilai()
    {
        return $this->status === 'dinilai' && !is_null($this->nilai);
    }

    /**
     * Cek apakah tugas terlambat
     */
    public function isTerlambat()
    {
        if (!$this->tugas || !$this->waktu_pengumpulan) {
            return false;
        }
        
        return $this->waktu_pengumpulan > $this->tugas->deadline;
    }

    /**
     * Update status berdasarkan deadline
     */
    public function updateStatus()
    {
        if ($this->isTerlambat()) {
            $this->status = 'terlambat';
        } elseif ($this->nilai) {
            $this->status = 'dinilai';
        } else {
            $this->status = 'belum_dinilai';
        }
        
        $this->save();
    }

    /**
     * Format jawaban untuk ditampilkan
     */
    public function formatJawaban()
    {
        if ($this->tugas->tipe_soal === 'essay') {
            return $this->jawaban_essay;
        }
        
        if ($this->jawaban) {
            // Untuk pilihan ganda, format array jawaban
            $jawabanArray = $this->jawaban;
            if (is_array($jawabanArray)) {
                return implode(', ', $jawabanArray);
            }
            return $this->jawaban;
        }
        
        return '-';
    }

    /**
     * Hitung nilai dengan penalti keterlambatan
     */
    public function hitungNilaiDenganPenalti()
    {
        if (!$this->nilai) {
            return 0;
        }
        
        $nilai = (float) $this->nilai;
        
        // Jika terlambat, kurangi 10%
        if ($this->status === 'terlambat') {
            $nilai = max(0, $nilai * 0.9);
        }
        
        return round($nilai, 2);
    }

    /**
     * Tambah log aktivitas
     */
    public function tambahLog($aksi, $data = null)
    {
        $log = $this->log_aktivitas ?? [];
        $log[] = [
            'waktu' => now()->toDateTimeString(),
            'aksi' => $aksi,
            'data' => $data,
        ];
        
        $this->log_aktivitas = $log;
        $this->save();
    }

    /**
     * Get total tugas yang sudah dikumpulkan mahasiswa di suatu kelas
     */
    public static function totalDikumpulkanByMahasiswa($id_mahasiswa, $id_kelas = null)
    {
        $query = self::where('id_mahasiswa', $id_mahasiswa)
            ->whereNotNull('waktu_pengumpulan');
            
        if ($id_kelas) {
            $query->where('id_kelas', $id_kelas);
        }
        
        return $query->count();
    }

    /**
     * Get rata-rata nilai mahasiswa di suatu kelas
     */
    public static function rataRataNilaiByMahasiswa($id_mahasiswa, $id_kelas = null)
    {
        $query = self::where('id_mahasiswa', $id_mahasiswa)
            ->whereNotNull('nilai');
            
        if ($id_kelas) {
            $query->where('id_kelas', $id_kelas);
        }
        
        return $query->avg('nilai');
    }


    // Tambahkan method ini di model SimpanTugas
/**
 * Get status display attribute
 */
public function getStatusDisplayAttribute()
{
    $statusMap = [
        'belum_dinilai' => 'Belum Dinilai',
        'dinilai' => 'Sudah Dinilai',
        'terlambat' => 'Terlambat',
    ];
    
    return $statusMap[$this->status] ?? $this->status;
}

/**
 * Scope untuk tugas yang sudah dikumpulkan (waktu_pengumpulan tidak null)
 */

}