<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class TugasBaruNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $tugas;
    protected $kelas;

    public function __construct($tugas, $kelas)
    {
        $this->tugas = $tugas;
        $this->kelas = $kelas;
    }

    public function via($notifiable)
    {
        return ['database', 'broadcast'];
    }

    // File: App\Notifications\TugasBaruNotification.php

public function toDatabase($notifiable)
{
    return [
        'type' => 'tugas_baru',
        'title' => '📘 Tugas Baru',
        'message' => "Tugas baru: {$this->tugas['nama_soal']} di kelas {$this->kelas['nama_kelas']}",
        'data' => [
            'id_tugas' => $this->tugas['id_tugas'],
            'judul_tugas' => $this->tugas['nama_soal'],
            'kelas' => $this->kelas['nama_kelas'],
            'deadline' => $this->tugas['deadline'],
            'mata_kuliah' => $this->kelas['nama_mata_kuliah'] ?? '',
            'kode_matkul' => $this->kelas['kode_mata_kuliah'] ?? '',
            'tipe_soal' => $this->tugas['tipe_soal'] ?? 'multi',
            'total_soal' => $this->tugas['total_soal'] ?? 1,
            // 🔥 PERBAIKAN INI SAJA: Sesuaikan dengan route yang ada
            'url' => "/mahasiswa/tugas/{$this->kelas['id_kelas']}",
            // atau jika ada route khusus: 'url' => "/mahasiswa/ujian/{$this->tugas['id_tugas']}",
            'dosen' => auth('dosen')->user()->nama ?? 'Dosen'
        ],
        'icon' => 'fas fa-tasks',
        'color' => 'warning',
        'created_at' => now()->toISOString(),
    ];
}

    public function toBroadcast($notifiable)
    {
        $data = $this->toDatabase($notifiable);
        
        return new \Illuminate\Notifications\Messages\BroadcastMessage([
            'id' => $this->id,
            'type' => 'tugas_baru',
            'data' => $data,
            'read_at' => null,
            'created_at' => now()->toISOString(),
        ]);
    }
}