<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Data Presensi</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">

    @viteReactRefresh
    @vite('resources/js/dosen/Dashboard.jsx')
</head>
<body>
<div
    id="app"
    data-page="presensi"
    data-presensi='@json($presensi)'
    data-kodematkul="{{ $kodeMatkul }}"
    data-prodilist='@json($prodiList)'
    data-angkatanlist='@json($angkatanList)'
    data-user='@json(Auth::guard("dosen")->user())'
></div>
</body>
</html>