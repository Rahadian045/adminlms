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
    data-page="presensi"
    data-kelas='@json($kelas)'
    data-idkelas="{{ $idKelas }}"
    data-kodematkul="{{ $kodeMatkul }}"
></div>

<script>
    window.kelasData  = @json($kelas);
    window.idKelas    = {{ $idKelas }};
    window.kodeMatkul = "{{ $kodeMatkul }}";
</script>


<script>
    window.authUser = @json(auth()->user());
</script>



</body>
</html>
