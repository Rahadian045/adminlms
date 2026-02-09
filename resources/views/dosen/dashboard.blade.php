<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Dashboard Dosen LMS FKIP</title>
    
    @viteReactRefresh
    @vite('resources/js/dosen/Dashboard.jsx') {{-- JANGAN DIHAPUS! --}}
</head>
<body>
    <div
        id="app"
        data-page="dashboard"
        data-materi="{{ $jumlahMateri }}"
        data-kelas="{{ $jumlahKelas }}"
        data-presensi="{{ $jumlahPresensi }}"
        data-tugas="{{ $jumlahTugas }}"
        data-tugas-belum-dinilai="{{ $tugasBelumDinilai }}"
        data-tugas-sudah-dinilai="{{ $tugasSudahDinilai }}"
        
        // Data tambahan untuk hak akses
        data-kelas-saya='@json($kelasSaya)'
        data-kelas-akses='@json($kelasAkses)'
        data-user='@json($dosen)'
        
        // Metadata hak akses
        data-jumlah-kelas-saya="{{ $kelasSaya->count() }}"
        data-jumlah-kelas-akses="{{ count($kelasAkses) }}"
        data-total-kelas="{{ $kelasSaya->count() + count($kelasAkses) }}"
    ></div>
</body>
</html>