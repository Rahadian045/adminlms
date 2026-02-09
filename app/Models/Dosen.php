<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Hash;

class Dosen extends Authenticatable
{
    use HasFactory;

    protected $table = 'dosen';
    protected $primaryKey = 'id_dosen';

    public $timestamps = false;

    protected $fillable = [
        'nama',
        'nip',
        'gambar',
        'prodi',
        'password'
    ];

    // Removed user relationship as it does not exist in the target schema

    protected $hidden = [
        'password'
    ];



       /**
     * 🔥 INI KUNCI UTAMA
     */
    protected $casts = [
        'soal' => 'array',
        'deadline' => 'datetime',
    ];
    /**
     * Otomatis hash password saat disimpan
     */
    public function setPasswordAttribute($value)
    {
        if ($value) {
            $this->attributes['password'] = Hash::make($value);
        }
    }

    
    public function materi()
{
    return $this->hasMany(
        Materi::class,
        'id_kodematkul',
        'kodematkul'
    );
}
public function kelas()
{
    return $this->hasMany(
        \App\Models\Kelas::class,
        'id_dosen',
        'id_dosen'
    );
}
public function tugas()
{
    return $this->hasMany(
        \App\Models\Tugas::class,
        'id_dosen',
        'id_dosen'
    );
}
// ini Tandom
// Di model Dosen.php, tambahkan relasi:

// Akses yang diberikan ke dosen lain
public function kelasYangDiberikanAkses()
{
    return $this->hasMany(
        DosenKelasAkses::class,
        'dosen_pemilik_id',
        'id_dosen'
    )->where('status', 'approved');
}

// Akses yang diterima dari dosen lain
public function kelasYangDiakses()
{
    return $this->hasMany(
        DosenKelasAkses::class,
        'dosen_diberi_akses_id',
        'id_dosen'
    )->where('status', 'approved');
}

// Semua permintaan akses (sebagai pemilik)
public function permintaanAksesMasuk()
{
    return $this->hasMany(
        DosenKelasAkses::class,
        'dosen_pemilik_id',
        'id_dosen'
    )->where('status', 'pending');
}

}
