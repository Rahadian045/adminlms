<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kelola Hak Akses - Dosen LMS FKIP</title>
    
    <!-- Bootstrap CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
  @viteReactRefresh
    {{-- WAJIB ENTRY --}}
    @vite('resources/js/dosen/Dashboard.jsx')
    
    <style>
        .access-card {
            transition: transform 0.2s;
            border-left: 4px solid transparent;
        }
        .access-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }
        .access-materi { border-left-color: #0dcaf0 !important; }
        .access-tugas { border-left-color: #ffc107 !important; }
        .access-presensi { border-left-color: #198754 !important; }
        .access-nilai { border-left-color: #dc3545 !important; }
    </style>
</head>
<body>
    <div 
        id="app" 
        data-page="kelola-akses"
        data-user='@json(Auth::guard("dosen")->user())'
    ></div>


    <script>
    // Pastikan CSRF token tersedia untuk JavaScript
    window.csrfToken = '{{ csrf_token() }}';
</script>
</body>
</html>