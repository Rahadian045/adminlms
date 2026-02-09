<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Rekap Penilaian - LMS FKIP</title>

    @viteReactRefresh
    @vite('resources/js/dosen/Dashboard.jsx')
</head>
<body>
    <?php
    // Default data untuk menghindari error
    $defaultStatistik = [
        'totalMahasiswa' => 0,
        'totalTugas' => 0,
        'rataNilai' => 0,
        'statistik' => [
            'lulus' => 0,
            'remedial' => 0,
            'tidak_lulus' => 0
        ]
    ];
    
    // Encode data untuk JavaScript
    $kelasJson = json_encode($kelasList ?? []);
    $tugasJson = json_encode($tugasList ?? []);
    $mahasiswaJson = json_encode($nilaiMahasiswa ?? []);
    $statistikJson = json_encode($statistikData ?? $defaultStatistik);
    $userJson = json_encode($user ?? []);
    ?>
    
    <div
        id="app"
        data-page="rekap-penilaian"
        data-kelas='<?php echo htmlspecialchars($kelasJson, ENT_QUOTES, 'UTF-8'); ?>'
        data-tugas='<?php echo htmlspecialchars($tugasJson, ENT_QUOTES, 'UTF-8'); ?>'
        data-mahasiswa='<?php echo htmlspecialchars($mahasiswaJson, ENT_QUOTES, 'UTF-8'); ?>'
        data-statistik='<?php echo htmlspecialchars($statistikJson, ENT_QUOTES, 'UTF-8'); ?>'
        data-user='<?php echo htmlspecialchars($userJson, ENT_QUOTES, 'UTF-8'); ?>'
    ></div>

    <script>
        // Debug data
        window.APP_DEBUG = {
            kelascount: <?php echo count($kelasList ?? []); ?>,
            mahasiswacount: <?php echo count($nilaiMahasiswa ?? []); ?>
        };
        
        console.log('Data count:', window.APP_DEBUG);
    </script>
</body>
</html>