<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Mahasiswa\MahasiswaController;
use Illuminate\Support\Facades\Broadcast;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\AuthAdminController;
use App\Events\UserTyping;
use App\Http\Controllers\Auth\AuthDosenController as AuthAuthDosenController;
use Illuminate\Http\Request;
use App\Http\Controllers\Dosen\DosenController;
use App\Http\Controllers\Dosen\AuthDosenController;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use App\Http\Controllers\Mahasiswa\NotificationController;
/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

// WELCOME PAGE (Tetap dipertahankan)
Route::get('/', function () {
    return view('welcome');
})->name('welcome');

// LOGIN
Route::get('/login', function () {
    return view('auth.react-login');
})->name('login')->middleware('guest');

Route::post('/login', [AuthController::class, 'login'])->middleware('guest');

// REGISTER
Route::get('/register', [AuthController::class, 'showRegister'])
    ->name('register')
    ->middleware('guest');

Route::post('/register', [AuthController::class, 'register'])
    ->middleware('guest');

/* ================= EMAIL VERIFICATION ROUTES ================= */

// Halaman notice verifikasi (setelah register)
Route::get('/verification-notice', [AuthController::class, 'showVerificationNotice'])
    ->name('verification.notice')
    ->middleware('guest');

// Verifikasi email dengan token
Route::get('/verify-email/{token}/{code?}', [AuthController::class, 'verify'])
    ->name('verification.verify');

// Kirim ulang email verifikasi
Route::post('/resend-verification', [AuthController::class, 'resendVerification'])
    ->name('verification.resend')
    ->middleware('guest');

/* ================= API ROUTES ================= */

// API kelas mahasiswa (untuk dropdown register)
Route::get('/api/kelas-mahasiswa', [AuthController::class, 'kelasMahasiswa']);

// ================= LOGOUT ROUTES (TAMBAHKAN) =================

// Logout untuk user biasa (mahasiswa)
Route::post('/logout', [AuthController::class, 'logout'])
    ->name('logout')
    ->middleware('auth:web');




    /* ================= MANUAL CODE VERIFICATION ================= */
Route::get('/verify-code', function () {
    // Cek apakah ada email di session
    if (!session('verification_email')) {
        return redirect('/login')->with([
            'alert_type' => 'warning',
            'alert_title' => 'Akses Ditolak',
            'alert_message' => 'Silakan login atau register terlebih dahulu',
        ]);
    }
    
    return view('auth.verify-code');
})->name('verification.code.form');

Route::post('/verify-code', [AuthController::class, 'verifyByCode'])
    ->name('verification.verify.code');

    // 

Route::middleware(['auth:web', 'mahasiswa'])
    ->prefix('mahasiswa')
    ->name('mahasiswa.')
    ->group(function () {

    // dashboard
    // Route::get('/', function () {
    //     return view('mahasiswa.dashboard');
    // })->name('dashboard');
      Route::get('/', [MahasiswaController::class, 'dashboard'])->name('dashboard');

    // mata kuliah
    Route::get('/mata-kuliah', [MahasiswaController::class, 'mataKuliah'])
        ->name('mata_kuliah');

    // profile
    Route::get('/profile', [MahasiswaController::class, 'edit']);
    Route::post('/profile', [MahasiswaController::class, 'update']);

    // materi
    Route::get('/materi/{kodeMatkul}', [MahasiswaController::class, 'materi'])
        ->name('materi');

    // presensi
    Route::get('/presensi/{kodeMatkul}', [MahasiswaController::class, 'presensi'])
        ->name('presensi');

    Route::post('/presensi/submit', [MahasiswaController::class, 'submitPresensi'])
        ->name('presensi.submit');

    // pembelajaran
    Route::get('/pembelajaran/{idKelas}', 
        [MahasiswaController::class, 'pembelajaran']
    )->name('mahasiswa.pembelajaran');

    // tugas
    Route::get('/tugas/{idKelas}', [MahasiswaController::class, 'tugas'])
        ->name('tugas');

    // ujian routes
    Route::post('/ujian/mulai', [MahasiswaController::class, 'mulaiUjian']);
    Route::get('/ujian/{idTugas}', [MahasiswaController::class, 'ujian'])
        ->name('ujian');
    
    // Simpan jawaban otomatis
    Route::post('/ujian/simpan', [MahasiswaController::class, 'simpanUjian'])
        ->name('ujian.simpan');
    
    // Submit final ujian
    Route::post('/ujian/submit', [MahasiswaController::class, 'submitUjian'])
        ->name('ujian.submit');
    
    // Keluar ujian
    Route::post('/ujian/keluar', [MahasiswaController::class, 'keluarUjian']);

    // ================= CHAT =================
    // ================= CHAT =================
Route::get('/chat/{kodeMatkul}', [MahasiswaController::class, 'chat'])
    ->name('chat');

Route::get('/chat/{kodeMatkul}/messages', [MahasiswaController::class, 'getMessages']);

Route::post('/chat/send', [MahasiswaController::class, 'send']);

Route::post('/chat/typing', function (Request $request) {
    broadcast(
        new UserTyping(auth()->guard('web')->user(), $request->kode_matkul)
    )->toOthers();

    return response()->json(['status' => 'ok']);






   
});


// 

});


// API Notifications untuk React (accessible via /api/notifications)
Route::middleware(['auth:web', 'mahasiswa'])->group(function () {
    Route::prefix('api')->group(function () {
        Route::prefix('notifications')->group(function () {
            Route::get('/', [NotificationController::class, 'index']);
            Route::get('/count', [NotificationController::class, 'count']);
            Route::post('/mark-all-read', [NotificationController::class, 'markAllAsRead']);
            Route::post('/{id}/read', [NotificationController::class, 'markAsRead']);
            Route::delete('/{id}', [NotificationController::class, 'destroy']);
            Route::delete('/', [NotificationController::class, 'clearAll']);
            Route::get('/test', [NotificationController::class, 'test']);

             



            // Di dalam route group notifications
Route::get('/filter', [NotificationController::class, 'getFiltered']);
Route::delete('/clear-test', [NotificationController::class, 'clearTest']);
        });
    });
});

// routes/web.php
Route::get('/test-notif-api/{userId}', function($userId) {
    $user = \App\Models\User::find($userId);
    
    if (!$user) {
        return "User tidak ditemukan";
    }
    
    $notifications = $user->notifications()
        ->orderBy('created_at', 'desc')
        ->get();
    
    dd([
        'user_id' => $user->id,
        'user_name' => $user->name,
        'notifications_count' => $notifications->count(),
        'notifications' => $notifications->map(function($n) {
            return [
                'id' => $n->id,
                'type' => $n->type,
                'data' => $n->data,
                'read_at' => $n->read_at,
                'created_at' => $n->created_at,
            ];
        })
    ]);
});



// dosen
// halaman login dosen
Route::get('/login/dosen', function () {
    return view('auth-dosen.login');
})->name('dosen.login')->middleware('guest');

// proses login dosen
Route::post('/login/dosen', [AuthDosenController::class, 'login'])
    ->name('dosen.login.submit');

// route dosen

Route::middleware(['auth:dosen', 'dosen'])
    ->prefix('dosen')
    ->name('dosen.')
    ->group(function () {

       Route::get('/dashboard', [DosenController::class, 'index'])
    ->name('dashboard');

      Route::get('/mahasiswa', [DosenController::class, 'mahasiswa'])
            ->name('mahasiswa');


            Route::get('/kelas', [DosenController::class, 'kelas'])
    ->name('kelas');

Route::post('/kelas', [DosenController::class, 'storeKelas'])
    ->name('kelas.store');
Route::put('/kelas/{id}', [DosenController::class, 'updateKelas']);
Route::delete('/kelas/{id}', [DosenController::class, 'deleteKelas']);

            // 
            Route::get('/profile', [DosenController::class, 'profile'])->name('profile');
Route::post('/profile', [DosenController::class, 'updateProfile'])->name('profile.update');
 Route::post('/profile', [DosenController::class, 'updateProfile'])->name('profile.update');
Route::post('/profile/change-password', [DosenController::class, 'changePassword'])->name('profile.password');
            // 
Route::get('/presensi', [DosenController::class, 'presensi'])
    ->name('presensi');

    // tugas
      
    Route::get('/tugas', [DosenController::class, 'tugas']);
        Route::get('/tugas/create', [DosenController::class, 'createTugas']);
        Route::post('/tugas', [DosenController::class, 'storeTugas']);
        Route::delete('/tugas/{id}', [DosenController::class, 'deleteTugas']);

        // EDIT FORM
Route::get('/tugas/{id}/edit', [DosenController::class, 'editTugas'])
    ->name('tugas.edit');

// UPDATE ACTION
Route::put('/tugas/{id}', [DosenController::class, 'updateTugas'])
    ->name('tugas.update');




    // ================= MATERI =================

  /* ================= MATERI ROUTES ================= */
        Route::get('/materi', [DosenController::class, 'materi'])
            ->name('materi.index');
        
        Route::get('/materi/create', [DosenController::class, 'createMateri'])
            ->name('materi.create');
        
        Route::post('/materi', [DosenController::class, 'storeMateri'])
            ->name('materi.store');
        
      // 🔥 INI YANG HILANG
Route::get('/materi/{id}/edit', [DosenController::class, 'editMateri'])
    ->name('materi.edit');

// UPDATE (cukup SATU, jangan dobel)
Route::put('/materi/{id}', [DosenController::class, 'updateMateri'])
    ->name('materi.update');

Route::delete('/materi/{id}', [DosenController::class, 'deleteMateri'])
    ->name('materi.delete');
    


        // Penilaian Tugas
//               // 🔥 REKAP PENILAIAN sebagai halaman utama penilaian
//     Route::get('/rekap-penilaian', [DosenController::class, 'rekapPenilaian'])
//         ->name('rekap-penilaian');
    
//     // Detail mahasiswa dan tugas
//     Route::get('/mahasiswa/{id}/nilai', [DosenController::class, 'detailNilaiMahasiswa'])
//         ->name('mahasiswa.nilai');
    
//     Route::get('/mahasiswa/{idMahasiswa}/tugas/{idTugas}/nilai', 
//         [DosenController::class, 'detailNilaiMahasiswa'])
//         ->name('mahasiswa.tugas.nilai');
    
//     // Simpan nilai per soal
//     Route::post('/tugas/{idTugas}/mahasiswa/{idMahasiswa}/simpan-nilai', 
//         [DosenController::class, 'simpanNilaiPerSoal'])
//         ->name('tugas.mahasiswa.simpan-nilai');
    
//     // Nilai otomatis per mahasiswa
//     Route::post('/tugas/{idTugas}/mahasiswa/{idMahasiswa}/nilai-otomatis',
//         [DosenController::class, 'nilaiOtomatisSatu'])
//         ->name('tugas.mahasiswa.nilai-otomatis');

// Route::get('/dosen/tugas/{id}/jawaban/{mahasiswa}', [DosenController::class, 'getJawabanMahasiswa'])
//     ->name('dosen.jawaban.mahasiswa');


// ==================== REKAP PENILAIAN ====================
    Route::get('/rekap-penilaian', [DosenController::class, 'rekapPenilaian'])
        ->name('rekap-penilaian');
    
    // ==================== PENILAIAN ESSAY ====================
    Route::get('/tugas/{id}/jawaban/{mahasiswaId}', [DosenController::class, 'getJawabanMahasiswa'])
        ->name('tugas.jawaban');
    
    Route::post('/tugas/{id}/mahasiswa/{mahasiswaId}/simpan-nilai-essay', 
        [DosenController::class, 'simpanNilaiEssay'])
        ->name('tugas.simpan-nilai-essay');
    
    Route::post('/tugas/{id}/nilai-otomatis', [DosenController::class, 'nilaiOtomatis'])
        ->name('tugas.nilai-otomatis');
        
    // Export dan rapor
    Route::get('/rekap/export-excel', [DosenController::class, 'exportExcel'])
        ->name('rekap.export-excel');
        
    Route::get('/rapor/{idMahasiswa}', [DosenController::class, 'raporMahasiswa'])
        ->name('rapor.mahasiswa');
         Route::post('/dosen/tugas/{id_tugas}/nilai/{id_mahasiswa}', [DosenController::class, 'updateNilai'])
        ->name('dosen.update.nilai');
    
    Route::post('/dosen/tugas/{id_tugas}/nilai-otomatis/{id_mahasiswa}', [DosenController::class, 'nilaiOtomatisMahasiswa'])
        ->name('dosen.nilai.otomatis.mahasiswa');





       // routes/web.php
// Di dalam group dosen

// routes/web.php
// Di dalam group dosen

// ==================== ROUTES PENILAIAN TUGAS ====================
Route::get('/tugas/{id}/edit-nilai/{mahasiswa}', [DosenController::class, 'editNilaiTugas'])
    ->name('tugas.edit.nilai');

// 🔥 PERBAIKAN: Gunakan POST untuk menyimpan nilai
Route::post('/tugas/{id}/simpan-nilai/{mahasiswa}', [DosenController::class, 'simpanNilaiTugas'])
    ->name('tugas.simpan.nilai');

// 🔥 PERBAIKAN: Tambahkan route untuk update nilai (yang dari React)
Route::post('/tugas/{id}/nilai/{mahasiswa}', [DosenController::class, 'updateNilai'])
    ->name('tugas.update.nilai');

// 🔥 PERBAIKAN: Route untuk nilai otomatis per mahasiswa
Route::post('/tugas/{id}/nilai-otomatis/{mahasiswa}', [DosenController::class, 'nilaiOtomatisMahasiswa'])
    ->name('tugas.nilai.otomatis.mahasiswa');

// Route untuk penilaian cepat
Route::get('/tugas/{id}/penilaian-cepat', [DosenController::class, 'penilaianCepat'])
    ->name('tugas.penilaian.cepat');

// Route untuk batch update
Route::post('/tugas/{id}/batch-update-nilai', [DosenController::class, 'batchUpdateNilai'])
    ->name('tugas.batch.update.nilai');

// Route untuk mendapatkan detail jawaban (sudah ada)
Route::get('/tugas/{id}/jawaban/{mahasiswaId}', [DosenController::class, 'getJawabanMahasiswa'])
    ->name('tugas.jawaban');

// Route untuk menyimpan nilai essay (sudah ada)
Route::post('/tugas/{id}/mahasiswa/{mahasiswaId}/simpan-nilai-essay', 
    [DosenController::class, 'simpanNilaiEssay'])
    ->name('tugas.simpan-nilai-essay');

// Route untuk nilai otomatis semua (sudah ada)
Route::post('/tugas/{id}/nilai-otomatis', [DosenController::class, 'nilaiOtomatis'])
    ->name('tugas.nilai-otomatis');


   // ==================== HAK AKSES KELAS ====================
        // Route untuk view (Blade + React)
        Route::get('/kelola-akses-kelas', [DosenController::class, 'kelolaAksesPage'])
            ->name('dosen.kelola-akses');

        // ==================== API UNTUK REACT (KELOLA AKSES) ====================
        // API untuk React - KELOLA AKSES
        Route::prefix('api')->group(function () {
            Route::get('/akses-data', [DosenController::class, 'getAksesData']);
            Route::get('/dosen-lain', [DosenController::class, 'getDosenLain']);
            Route::post('/akses', [DosenController::class, 'storeAkses']);
            Route::put('/akses/{id}', [DosenController::class, 'updateAkses']);
            Route::delete('/akses/{id}', [DosenController::class, 'deleteAkses']);
        });

});

// ==================== LOGOUT DOSEN ====================
Route::post('/dosen/logout', [AuthDosenController::class, 'logout'])
    ->name('dosen.logout')
    ->middleware('auth:dosen');



    // web.php (tambahkan setelah route dosen)

// ==================== LOGIN ADMIN ====================
Route::get('/login/admin', function () {
    return view('auth-admin.login');
})->name('admin.login')->middleware('guest');

Route::post('/login/admin', [AuthAdminController::class, 'login'])
    ->name('admin.login.submit');

// ==================== ADMIN DASHBOARD ====================
Route::middleware(['auth:admin', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        
        Route::get('/dashboard', function () {
            return view('admin-react');
        })->name('dashboard');
        
        
        // ==================== LOGOUT ADMIN ====================
        Route::post('/logout', [AuthAdminController::class, 'logout'])
            ->name('logout');
        
        // ==================== CATCH-ALL FOR REACT SPA ====================
        // This must be last to allow other routes to match first
        Route::get('/{any}', function () {
            return view('admin-react');
        })->where('any', '.*')->name('spa');
        
    });

// ==================== LOGOUT ADMIN (alternative) ====================
Route::post('/admin/logout', [AuthAdminController::class, 'logout'])
    ->name('admin.logout')
    ->middleware('auth:admin');