<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Tugas</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">

    @viteReactRefresh
    {{-- WAJIB ENTRY --}}
    @vite('resources/js/dosen/Dashboard.jsx')
</head>
<body>
    <div
        id="app"
         data-page="tugas-create"
       
          data-kelas='@json($kelas ?? [])'
        data-user='@json(Auth::guard("dosen")->user())'
    ></div>
</body>
</html>
