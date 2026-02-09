<!DOCTYPE html>
<html lang="id">
<head>
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @viteReactRefresh
    @vite('resources/js/mahasiswa/mahasiswa.jsx')
</head>
<body>

<div
    id="app"
    data-page="pembelajaran"
    data-videos='@json($videos)'
    data-kelasid="{{ $idKelas }}"
    data-kodematkul="{{ $kelas->kode_mata_kuliah }}"
    data-namamatkul="{{ $kelas->nama_mata_kuliah }}"
></div>

<script>
    window.authUser = @json(auth()->user());
</script>

</body>
</html>
