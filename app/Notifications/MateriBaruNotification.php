<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\DatabaseMessage;
use App\Models\Materi;
use App\Models\Kelas;
use Carbon\Carbon; // 🔥 TAMBAHKAN INI

class MateriBaruNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public $materi;
    public $kelas;
    public $isUpdate;

    /**
     * Create a new notification instance.
     */
    public function __construct(Materi $materi, Kelas $kelas, $isUpdate = false)
    {
        $this->materi = $materi;
        $this->kelas = $kelas;
        $this->isUpdate = $isUpdate;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        // 🔥 PERBAIKAN: Konversi uploaded_at ke Carbon instance
        $uploadedAt = $this->materi->uploaded_at;
        
        // Coba parse sebagai Carbon
        try {
            $uploadedAtFormatted = Carbon::parse($uploadedAt)->format('Y-m-d H:i:s');
        } catch (\Exception $e) {
            // Jika gagal, gunakan sekarang
            $uploadedAtFormatted = now()->format('Y-m-d H:i:s');
        }

        return [
            'title' => $this->isUpdate 
                ? '📄 Materi Diperbarui' 
                : '📄 Materi Baru',
            'message' => $this->isUpdate
                ? "Materi '{$this->materi->judul_materi}' telah diperbarui untuk mata kuliah {$this->kelas->nama_mata_kuliah}"
                : "Materi baru '{$this->materi->judul_materi}' tersedia untuk mata kuliah {$this->kelas->nama_mata_kuliah}",
            'type' => 'materi',
            'data' => [
                'id_materi' => $this->materi->id_materi,
                'judul_materi' => $this->materi->judul_materi,
                'deskripsi_materi' => $this->materi->deskripsi_materi,
                'pertemuan' => $this->materi->pertemuan,
                'file_materi' => $this->materi->file_materi,
                'id_kelas' => $this->kelas->id_kelas,
                'kelas_nama' => $this->kelas->nama_kelas,
                'mata_kuliah' => $this->kelas->nama_mata_kuliah,
                'kode_matkul' => $this->kelas->kode_mata_kuliah,
                'dosen' => $this->materi->dosen->nama ?? 'Dosen',
                'uploaded_at' => $uploadedAtFormatted, // 🔥 GUNAKAN YANG SUDAH DIFORMAT
                'is_update' => $this->isUpdate
            ],
            'icon' => 'fas fa-file-alt',
            'color' => 'info',
            'url' => "/mahasiswa/materi/{$this->kelas->id_kelas}",
            'action_url' => $this->materi->file_materi ? "/storage/{$this->materi->file_materi}" : null,
            'created_at' => now()->toDateTimeString(),
        ];
    }

    /**
     * Get the broadcastable representation of the notification.
     */
    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage([
            'id' => $this->id,
            'type' => 'materi',
            'data' => $this->toArray($notifiable),
            'read_at' => null,
            'created_at' => now()->toDateTimeString(),
        ]);
    }
}