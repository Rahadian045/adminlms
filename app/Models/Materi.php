<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Materi extends Model
{
    use HasFactory;

    protected $table = 'materi';
    protected $primaryKey = 'id_materi';

    protected $fillable = [
        'judul_materi',
        'file_materi',
        'video_materi',
        'id_kelas',
        'deskripsi_materi',  // 🔹 Ditambahkan
        'pertemuan',      
        // 'kode_matkul',
        'id_dosen',
        'uploaded_at',
    ];

    public $timestamps = false;

    /* ================= RELASI ================= */

    // 🔹 Relasi ke DOSEN
    public function dosen()
    {
        return $this->belongsTo(
            Dosen::class,
            'id_dosen',
            'id_dosen'
        );
    }

    // 🔹 Relasi ke KELAS
    public function kelas()
    {
        return $this->belongsTo(
            Kelas::class,
            'id_kelas',
            'id_kelas'
        );
    }
    // Tambahkan di Model Materi
/**
 * Scope untuk filter berdasarkan pertemuan
 */
public function scopeByPertemuan($query, $pertemuan)
{
    if ($pertemuan) {
        return $query->where('pertemuan', $pertemuan);
    }
    return $query;
}

/**
 * Format pertemuan dengan leading zero
 */
public function getPertemuanFormattedAttribute()
{
    if ($this->pertemuan) {
        return sprintf('Pertemuan %02d', $this->pertemuan);
    }
    return 'Tidak ada pertemuan';
}

/**
 * Get next pertemuan number for a class
 */
public static function getNextPertemuan($id_kelas, $id_dosen)
{
    $last = self::where('id_kelas', $id_kelas)
        ->where('id_dosen', $id_dosen)
        ->max('pertemuan');
    
    return $last ? $last + 1 : 1;
}
}
