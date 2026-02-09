<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Register LMS FKIP</title>

    <!-- CSRF TOKEN (WAJIB) -->
    <meta name="csrf-token" content="{{ csrf_token() }}">

    @viteReactRefresh
    @vite('resources/js/register.jsx')
</head>
<body>
    <div id="app"></div>
    @if ($errors->any())
<script>
    window.validationErrors = {!! json_encode($errors->all()) !!}
</script>
@endif

@if (session('alert'))
<script>
    window.flashAlert = {!! json_encode(session('alert')) !!}
</script>
@endif

</body>
</html>
