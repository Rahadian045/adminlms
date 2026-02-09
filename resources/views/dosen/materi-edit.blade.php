<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Edit Materi</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">

    @viteReactRefresh
    @vite('resources/js/dosen/Dashboard.jsx')
</head>
<body>
<div
    id="app"
    data-page="materi-edit"
    data-materi='@json($materi)'
    data-kelas='@json($kelas)'
    data-user='@json(Auth::guard("dosen")->user())'
></div>


</body>
</html>
