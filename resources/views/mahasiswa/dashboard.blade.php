<!DOCTYPE html>
<html lang="id">
<head>
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @viteReactRefresh
    @vite('resources/js/mahasiswa/mahasiswa.jsx')
</head>
<body>

<div id="app" data-page="dashboard"></div>

<script>
    window.authUser = {
        name: '{{ $user['name'] }}',
        prodi: '{{ $user['prodi'] }}',
        nim: '{{ $user['nim'] }}',
        angkatan: '{{ $user['angkatan'] }}',
        semester_number: '{{ $user['semester_number'] }}',
        semester_type: '{{ $user['semester_type'] }}',
        semester_full: '{{ $user['semester_full'] }}',
        kelas_mahasiswa: '{{ $user['kelas_mahasiswa'] }}',
        foto: '{{ $user['foto'] ?? '' }}'
    };
    
    window.dashboardData = {
        stats: @json($stats),
        user: @json($user)
    };
</script>

</body>
</html>