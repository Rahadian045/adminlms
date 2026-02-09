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
    data-page="tugas"
    data-user='@json($user)'
    data-tugas='@json($tugas)'
    data-kodematkul="{{ $kelas->kode_mata_kuliah }}"
    data-namamatkul="{{ $kelas->nama_mata_kuliah }}"
    data-tugas-dikerjakan='@json($tugasDikerjakan ?? [])'
></div>

<script>
    // Kirim data tambahan dari controller ke React component
    window.kelasData = @json($kelas ?? null);
    window.dosenData = @json($kelas->dosen ?? null);
    window.prodiData = @json($kelas->program_studi ?? null);
</script>


</body>
</html>
