<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Edit Profil Dosen - LMS FKIP</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">
    
   @viteReactRefresh
     @vite('resources/js/dosen/Dashboard.jsx')
</head>
<body>
    <div
        id="app"
        data-page="edit-profile"
        data-user='@json(Auth::guard("dosen")->user())'
         data-csrf="{{ csrf_token() }}"
     data-base-url="{{ url('/') }}"
     data-storage-url="{{ asset('storage') }}"
     data-default-avatar="{{ asset('/images/default-avatar.png') }}">
    ></div>
</body>
</html>