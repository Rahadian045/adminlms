<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Diskusi Mata Kuliah - {{ $matkulInfo->nama_mata_kuliah ?? $kodeMatkul }}</title>
    
    @viteReactRefresh
    @vite('resources/js/mahasiswa/mahasiswa.jsx')
</head>
<body>

<div
    id="app"
    data-page="chat"
    data-kodematkul="{{ $kodeMatkul }}"
    data-user='@json(auth()->user())'
    data-matkul-info='@json($matkulInfo)'
></div>

<script>
    window.authUser = @json(auth()->user());
</script>

</body>
</html>