<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Kelas Perkuliahan</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">

    @viteReactRefresh
    {{-- WAJIB ENTRY --}}
    @vite('resources/js/dosen/Dashboard.jsx')
</head>
<body>
    <div
        id="app"
        data-page="kelas"
        data-kelas='@json($kelas)'
          data-master='@json($masterKelas)'
        data-user='@json(Auth::guard("dosen")->user())'
    ></div>
</body>
</html>
