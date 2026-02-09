<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Login Admin LMS FKIP</title>

    @viteReactRefresh
    @vite('resources/js/LoginAdmin.jsx')
</head>
<body>
    <div id="app"></div>
    @if (session('alert_type'))
<script>
    window.flashAlert = {
        type: "{{ session('alert_type') }}",
        title: "{{ session('alert_title') }}",
        message: "{{ session('alert_message') }}"
    };
</script>
@endif

</body>
</html>
