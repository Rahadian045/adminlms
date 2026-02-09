<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Support\Str;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'nim',
        'prodi',
        'kelas',
        'foto',
        'id_kelas_mahasiswa',
        'verification_token',
        'verification_token_expires_at',
        'email_verified_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'verification_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'verification_token_expires_at' => 'datetime',
        'password' => 'hashed',
    ];

    /* ================= VERIFIKASI METHOD ================= */
    
    public function isVerified(): bool
    {
        return !is_null($this->email_verified_at);
    }

    public function markAsVerified(): void
    {
        $this->forceFill([
            'email_verified_at' => $this->freshTimestamp(),
            'verification_token' => null,
            'verification_token_expires_at' => null,
        ])->save();
    }

    public function generateVerificationToken(): string
    {
        // Hapus token lama jika ada
        $this->forceFill([
            'verification_token' => null,
            'verification_token_expires_at' => null,
        ])->save();
        
        // Generate token baru
        $token = hash('sha256', $this->email . time() . Str::random(40));
        
        $this->forceFill([
            'verification_token' => $token,
            'verification_token_expires_at' => now()->addHours(24),
        ])->save();
        
        return $token;
    }

    public function verificationTokenIsValid(): bool
    {
        if (!$this->verification_token || !$this->verification_token_expires_at) {
            return false;
        }
        
        return $this->verification_token_expires_at->isFuture();
    }

    /* ================= RELASI ================= */

    public function kelasMahasiswa()
    {
        return $this->belongsTo(
            KelasMahasiswa::class,
            'id_kelas_mahasiswa',
            'id'
        );
    }

    public function simpanTugas()
    {
        return $this->hasMany(
            SimpanTugas::class,
            'id_mahasiswa',
            'id'
        );
    }

    public function tugasYangDikerjakan()
    {
        return $this->belongsToMany(
            Tugas::class,
            'simpan_tugas',
            'id_mahasiswa',
            'id_tugas'
        )->withPivot(['nilai', 'status', 'waktu_pengumpulan']);
    }

    public function tugasSudahDikumpulkan($id_kelas = null)
    {
        $query = $this->simpanTugas()
            ->whereNotNull('waktu_pengumpulan');
            
        if ($id_kelas) {
            $query->where('id_kelas', $id_kelas);
        }
        
        return $query->count();
    }

    public function prodi()
    {
        return $this->kelasMahasiswa ? $this->kelasMahasiswa->program_studi : null;
    }

    public function angkatan()
    {
        return $this->kelasMahasiswa ? $this->kelasMahasiswa->angkatan : null;
    }

    public function kelas()
    {
        return $this->kelasMahasiswa ? $this->kelasMahasiswa->kelas : null;
    }

    public function nilaiRataRata($id_kelas = null)
    {
        $query = $this->simpanTugas()
            ->whereNotNull('nilai');
            
        if ($id_kelas) {
            $query->where('id_kelas', $id_kelas);
        }
        
        return $query->avg('nilai');
    }

    public function receivesBroadcastNotificationsOn(): string
    {
        return 'users.' . $this->id;
    }
    // se,eter


    
}