<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @viteReactRefresh
    @vite('resources/js/mahasiswa/mahasiswa.jsx')
</head>
<body>

<div
    id="app"
    data-page="ujian"
    data-tugas='@json($tugas)'
    data-soals='@json($soals)'
></div>

</body>
</html>
