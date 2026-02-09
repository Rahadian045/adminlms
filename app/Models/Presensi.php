<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Presensi extends Model
{
    use HasFactory;

    protected $table = 'presensis';

    protected $fillable = [
        'user_id',
        'kode_matkul',
        'desa',
        'kecamatan',
        'kabupaten',
        'jarak_km',
        'jam',
        'tanggal',
        'face_status',
        'face_score',
        'face_motion',
        'status',
        'foto'
    ];


    public function user()
{
    return $this->belongsTo(User::class, 'user_id');
}

public function dosen()
{
    return $this->belongsTo(
        Dosen::class,
        'kode_matkul',
        'kodematkul'
    );
}
}
