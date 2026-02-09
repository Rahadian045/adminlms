<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Data Tugas</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">

    @viteReactRefresh
    @vite('resources/js/dosen/Dashboard.jsx')
</head>
<body>

<div
    id="app"
    data-page="tugas"
    data-tugas='@json($tugas)'
    data-kelas='@json($kelasList)'
    data-user='@json(Auth::guard("dosen")->user())'
></div>

</body>
</html>
