<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Kelas extends Model
{
    protected $table = 'kelas';
    protected $primaryKey = 'id_kelas';

    protected $fillable = [
        'nama_kelas',
        'prodi',
        'angkatan',
        'id_dosen',
        'id_kelas_mahasiswa', // 🔥 TAMBAHAN
         'kode_mata_kuliah',   // 🔥 TAMBAHAN
        'nama_mata_kuliah',   // 🔥 TAMBAHAN
    ];

    public function dosen()
    {
        return $this->belongsTo(
            \App\Models\Dosen::class,
            'id_dosen',
            'id_dosen'
        );
    }

    // 🔥 RELASI BARU (BELUM DIPAKAI DI CONTROLLER)
 public function kelasMahasiswa()
{
    return $this->belongsTo(
        KelasMahasiswa::class,
        'id_kelas_mahasiswa',
        'id'
    );
}


    public function tugas()
    {
        return $this->hasMany(
            \App\Models\Tugas::class,
            'id_kelas',
            'id_kelas'
        );
    }
    //ini tandom
    // Di model Kelas.php, tambahkan:

// Relasi ke dosen pemilik
public function dosenPemilik()
{
    return $this->belongsTo(Dosen::class, 'id_dosen', 'id_dosen');
}

// Relasi ke dosen yang diberi akses
public function dosenAkses()
{
    return $this->hasMany(
        DosenKelasAkses::class,
        'kelas_id',
        'id_kelas'
    )->where('status', 'approved');
}

// Cek apakah dosen tertentu punya akses
public function punyaAkses($idDosen)
{
    if ($this->id_dosen == $idDosen) {
        return true; // Pemilik asli
    }
    
    return $this->dosenAkses()
        ->where('dosen_diberi_akses_id', $idDosen)
        ->where('status', 'approved')
        ->exists();
}

// Scope untuk kelas yang bisa diakses dosen
public function scopeBisaDiaksesOleh($query, $idDosen)
{
    return $query->where(function($q) use ($idDosen) {
        $q->where('id_dosen', $idDosen)
          ->orWhereHas('dosenAkses', function($subQuery) use ($idDosen) {
              $subQuery->where('dosen_diberi_akses_id', $idDosen)
                      ->where('status', 'approved');
          });
    });
}
}
