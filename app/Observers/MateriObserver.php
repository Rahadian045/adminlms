<?php

namespace App\Observers;

use App\Models\Materi;
use App\Models\Kelas;
use App\Models\User;
use App\Notifications\MateriBaruNotification;
use App\Notifications\VideoBaruNotification;

class MateriObserver
{
    /**
     * Handle the Materi "created" event.
     */
    public function created(Materi $materi): void
    {
        $this->sendNotificationToStudents($materi);
    }

    /**
     * Handle the Materi "updated" event.
     */
    public function updated(Materi $materi): void
    {
        // Jika ada perubahan pada file atau video
        if ($materi->wasChanged('file_materi') || $materi->wasChanged('video_materi')) {
            $this->sendNotificationToStudents($materi, true);
        }
    }

    /**
     * Kirim notifikasi ke mahasiswa
     */
    private function sendNotificationToStudents(Materi $materi, $isUpdate = false): void
    {
        // Ambil kelas berdasarkan materi
        $kelas = Kelas::with('kelasMahasiswa')->find($materi->id_kelas);
        
        if (!$kelas) {
            \Log::warning('Kelas tidak ditemukan untuk materi ID: ' . $materi->id_materi);
            return;
        }

        // 🔥 PERBAIKAN DI SINI: Jangan filter berdasarkan 'role', karena tidak ada di tabel
        // Cari mahasiswa berdasarkan id_kelas_mahasiswa yang sama dengan kelas dosen
        $mahasiswa = User::where('id_kelas_mahasiswa', $kelas->id_kelas_mahasiswa)
            ->get();

        if ($mahasiswa->isEmpty()) {
            \Log::warning('Tidak ada mahasiswa ditemukan untuk kelas: ' . $kelas->id_kelas);
            return;
        }

        \Log::info('Mengirim notifikasi ke ' . $mahasiswa->count() . ' mahasiswa', [
            'kelas_id' => $kelas->id_kelas,
            'id_kelas_mahasiswa' => $kelas->id_kelas_mahasiswa,
            'materi_judul' => $materi->judul_materi
        ]);

        // Tentukan jenis notifikasi
        if ($materi->file_materi && $materi->video_materi) {
            $jenis = 'materi_dan_video';
        } elseif ($materi->file_materi) {
            $jenis = 'materi';
        } elseif ($materi->video_materi) {
            $jenis = 'video';
        } else {
            \Log::warning('Materi tidak memiliki file atau video', [
                'materi_id' => $materi->id_materi
            ]);
            return;
        }

        // Kirim notifikasi ke setiap mahasiswa
        foreach ($mahasiswa as $mhs) {
            try {
                if ($jenis === 'materi') {
                    $mhs->notify(new MateriBaruNotification($materi, $kelas, $isUpdate));
                    \Log::info('Notifikasi materi dikirim ke mahasiswa: ' . $mhs->id);
                } elseif ($jenis === 'video') {
                    $mhs->notify(new VideoBaruNotification($materi, $kelas, $isUpdate));
                    \Log::info('Notifikasi video dikirim ke mahasiswa: ' . $mhs->id);
                } else {
                    // Kirim keduanya jika ada file dan video
                    $mhs->notify(new MateriBaruNotification($materi, $kelas, $isUpdate));
                    $mhs->notify(new VideoBaruNotification($materi, $kelas, $isUpdate));
                    \Log::info('Notifikasi materi dan video dikirim ke mahasiswa: ' . $mhs->id);
                }
            } catch (\Exception $e) {
                \Log::error('Gagal mengirim notifikasi ke mahasiswa ID: ' . $mhs->id, [
                    'error' => $e->getMessage()
                ]);
            }
        }
    }
}