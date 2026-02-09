<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Data Mahasiswa</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">


    @viteReactRefresh
    @vite('resources/js/dosen/Dashboard.jsx')
</head>
<body>
    <div
        id="app"
        data-page="mahasiswa"
       
  data-user='@json($user)'
    data-mahasiswa='@json($mahasiswa)'
    data-kelas='@json($kelasList)'
    data-kelas-aktif='{{ $idKelasAktif }}'
    ></div>

 

</body>
</html>
