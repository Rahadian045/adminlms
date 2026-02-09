<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Penilaian Tugas - LMS FKIP</title>

    @viteReactRefresh
    @vite('resources/js/dosen/Dashboard.jsx')
</head>
<body>
    <div
        id="app"
        data-page="nilai-tugas"
        data-tugas='@json($tugas)'
        data-soal='@json($soal)'
        data-pengumpulan='@json($pengumpulan)'
        data-statistik='@json($statistik)'
        data-user='@json(Auth::guard("dosen")->user())'
    ></div>
</body>
</html>