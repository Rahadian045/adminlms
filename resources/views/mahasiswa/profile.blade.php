<!DOCTYPE html>
<html lang="id">
<head>
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @viteReactRefresh
    @vite('resources/js/mahasiswa/mahasiswa.jsx')
</head>
<body>
    <div id="app" data-page="profile"></div>

<script>
    window.authUser = @json($user);
    window.kelasMahasiswa = @json($kelasMahasiswa);
</script>


    
</body>
</html>
