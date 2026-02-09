<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DosenKelasAkses extends Model
{
    use HasFactory;

    protected $table = 'dosen_kelas_akses';
    
    protected $fillable = [
        'kelas_id',
        'dosen_pemilik_id',
        'dosen_diberi_akses_id',
        'akses_materi',
        'akses_tugas',
        'akses_presensi',
        'akses_nilai',
        'bisa_edit',
        'status',
        'disetujui_pada',
        'catatan',
        'berlaku_dari',
        'berlaku_sampai',
    ];

    protected $casts = [
        'akses_materi' => 'boolean',
        'akses_tugas' => 'boolean',
        'akses_presensi' => 'boolean',
        'akses_nilai' => 'boolean',
        'bisa_edit' => 'boolean',
        'disetujui_pada' => 'datetime',
        'berlaku_dari' => 'datetime',
        'berlaku_sampai' => 'datetime',
    ];

    // Relasi
    public function kelas()
    {
        return $this->belongsTo(Kelas::class, 'kelas_id', 'id_kelas');
    }

    public function dosenPemilik()
    {
        return $this->belongsTo(Dosen::class, 'dosen_pemilik_id', 'id_dosen');
    }

    public function dosenDiberiAkses()
    {
        return $this->belongsTo(Dosen::class, 'dosen_diberi_akses_id', 'id_dosen');
    }
    
    // Scope
    public function scopeAktif($query)
    {
        return $query->where('status', 'approved')
            ->where(function($q) {
                $q->whereNull('berlaku_sampai')
                  ->orWhere('berlaku_sampai', '>', now());
            });
    }
}