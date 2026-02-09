<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    
    <title>Mata Kuliah - LMS FKIP</title>
    
    @viteReactRefresh
    @vite('resources/js/mahasiswa/mahasiswa.jsx')
</head>
<body>

<div
    id="app"
    data-page="mata-kuliah"
    data-kelas='@json($kelas)'
></div>

<script>
    window.authUser = @json(auth()->user());
    window.kelasData = @json($kelas);
</script>

</body>
</html>