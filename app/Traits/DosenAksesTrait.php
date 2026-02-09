<?php

namespace App\Traits;

use App\Models\DosenKelasAkses;
use Illuminate\Support\Facades\Auth;

trait DosenAksesTrait
{
    /**
     * Mendapatkan kelas yang bisa diakses dosen
     * Termasuk kelas sendiri dan kelas berbagi akses
     */
    public function getKelasBisaDiakses()
    {
        $dosenId = Auth::guard('dosen')->id();
        
        // Kelas milik sendiri
        $kelasMilikSendiri = \App\Models\Kelas::where('id_dosen', $dosenId)
            ->get()
            ->map(function($kelas) {
                return [
                    'id_kelas' => $kelas->id_kelas,
                    'akses_type' => 'pemilik',
                    'hak_akses' => [
                        'materi' => true,
                        'tugas' => true,
                        'presensi' => true,
                        'nilai' => true,
                        'edit' => true
                    ]
                ];
            })
            ->keyBy('id_kelas')
            ->toArray();
        
        // Kelas berbagi akses
        $kelasAkses = DosenKelasAkses::with('kelas')
            ->where('dosen_diberi_akses_id', $dosenId)
            ->where('status', 'approved')
            ->get()
            ->map(function($akses) {
                return [
                    'id_kelas' => $akses->kelas_id,
                    'akses_type' => 'berbagi',
                    'hak_akses' => [
                        'materi' => (bool) $akses->akses_materi,
                        'tugas' => (bool) $akses->akses_tugas,
                        'presensi' => (bool) $akses->akses_presensi,
                        'nilai' => (bool) $akses->akses_nilai,
                        'edit' => (bool) $akses->bisa_edit
                    ],
                    'akses_data' => $akses
                ];
            })
            ->keyBy('id_kelas')
            ->toArray();
        
        return array_merge($kelasMilikSendiri, $kelasAkses);
    }
    
    /**
     * Mendapatkan daftar ID kelas yang bisa diakses
     */
    public function getKelasIdsBisaDiakses($hakAkses = null)
    {
        $semuaAkses = $this->getKelasBisaDiakses();
        
        if ($hakAkses) {
            return collect($semuaAkses)
                ->filter(function($akses) use ($hakAkses) {
                    return $akses['hak_akses'][$hakAkses] ?? false;
                })
                ->keys()
                ->toArray();
        }
        
        return array_keys($semuaAkses);
    }
    
    /**
     * Check apakah dosen memiliki akses ke kelas tertentu
     */
    public function cekAksesKelas($idKelas, $hakAkses = null)
    {
        $semuaAkses = $this->getKelasBisaDiakses();
        
        if (!isset($semuaAkses[$idKelas])) {
            return false;
        }
        
        if ($hakAkses) {
            return $semuaAkses[$idKelas]['hak_akses'][$hakAkses] ?? false;
        }
        
        return true;
    }
    
    /**
     * Query builder untuk materi dengan hak akses
     */
    public function queryMateriDenganAkses()
    {
        $dosenId = Auth::guard('dosen')->id();
        $kelasIds = $this->getKelasIdsBisaDiakses('materi');
        
        return \App\Models\Materi::whereIn('id_kelas', $kelasIds)
            ->orWhere('id_dosen', $dosenId);
    }
    
    /**
     * Query builder untuk tugas dengan hak akses
     */
    public function queryTugasDenganAkses()
    {
        $dosenId = Auth::guard('dosen')->id();
        $kelasIds = $this->getKelasIdsBisaDiakses('tugas');
        
        return \App\Models\Tugas::whereIn('id_kelas', $kelasIds)
            ->orWhere('id_dosen', $dosenId);
    }
    
    /**
     * Query builder untuk presensi dengan hak akses
     */
    public function queryPresensiDenganAkses()
    {
        $dosenId = Auth::guard('dosen')->id();
        $kelasIds = $this->getKelasIdsBisaDiakses('presensi');
        
        // Ambil semua kode mata kuliah dari kelas yang bisa diakses
        $kelas = \App\Models\Kelas::whereIn('id_kelas', $kelasIds)->get();
        $kodeMatkul = $kelas->pluck('kode_mata_kuliah')->filter()->unique()->values()->toArray();
        
        return \App\Models\Presensi::whereIn('kode_matkul', $kodeMatkul);
    }
    
    /**
     * Query builder untuk penilaian dengan hak akses
     */
    public function queryPenilaianDenganAkses()
    {
        $dosenId = Auth::guard('dosen')->id();
        $kelasIds = $this->getKelasIdsBisaDiakses('nilai');
        
        // Ambil semua tugas dari kelas yang bisa diakses
        $tugasIds = \App\Models\Tugas::whereIn('id_kelas', $kelasIds)
            ->orWhere('id_dosen', $dosenId)
            ->pluck('id_tugas');
        
        return \App\Models\SimpanTugas::whereIn('id_tugas', $tugasIds);
    }
}