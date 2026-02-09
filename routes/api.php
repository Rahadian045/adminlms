<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::prefix('admin')->group(function () {
    Route::get('/dashboard', [App\Http\Controllers\Api\Admin\AdminDashboardController::class, 'index']);
    Route::post('/login', [App\Http\Controllers\AuthAdminController::class, 'login']);
    
    Route::get('/list-kelas-mahasiswa', [App\Http\Controllers\Api\Admin\AdminMahasiswaController::class, 'listKelasMahasiswa']);
    Route::get('/mahasiswa', [App\Http\Controllers\Api\Admin\AdminMahasiswaController::class, 'index']);
    Route::post('/mahasiswa', [App\Http\Controllers\Api\Admin\AdminMahasiswaController::class, 'store']);
    Route::put('/mahasiswa/{id}', [App\Http\Controllers\Api\Admin\AdminMahasiswaController::class, 'update']);
    Route::delete('/mahasiswa/{id}', [App\Http\Controllers\Api\Admin\AdminMahasiswaController::class, 'destroy']);
    
    Route::get('/dosen', [App\Http\Controllers\Api\Admin\AdminDosenController::class, 'index']);
    Route::post('/dosen', [App\Http\Controllers\Api\Admin\AdminDosenController::class, 'store']);
    Route::put('/dosen/{id}', [App\Http\Controllers\Api\Admin\AdminDosenController::class, 'update']);
    Route::delete('/dosen/{id}', [App\Http\Controllers\Api\Admin\AdminDosenController::class, 'destroy']);
    Route::get('/dosen/{id}', [App\Http\Controllers\Api\Admin\AdminDosenController::class, 'show']);

    Route::get('/admins', [App\Http\Controllers\Api\Admin\AdminAccountController::class, 'index']);
    Route::post('/admins', [App\Http\Controllers\Api\Admin\AdminAccountController::class, 'store']);
    Route::put('/admins/{id}', [App\Http\Controllers\Api\Admin\AdminAccountController::class, 'update']);
    Route::delete('/admins/{id}', [App\Http\Controllers\Api\Admin\AdminAccountController::class, 'destroy']);

    Route::get('/classes', [App\Http\Controllers\Api\Admin\AdminClassesController::class, 'index']);
    Route::post('/classes', [App\Http\Controllers\Api\Admin\AdminClassesController::class, 'store']);
    Route::put('/classes/{id}', [App\Http\Controllers\Api\Admin\AdminClassesController::class, 'update']);
    Route::delete('/classes/{id}', [App\Http\Controllers\Api\Admin\AdminClassesController::class, 'destroy']);

    Route::get('/tugas', [App\Http\Controllers\Api\Admin\AdminTugasController::class, 'index']);
    Route::get('/tugas/{id}', [App\Http\Controllers\Api\Admin\AdminTugasController::class, 'show']);
    Route::post('/tugas', [App\Http\Controllers\Api\Admin\AdminTugasController::class, 'store']);
    Route::put('/tugas/{id}', [App\Http\Controllers\Api\Admin\AdminTugasController::class, 'update']);
    Route::delete('/tugas/{id}', [App\Http\Controllers\Api\Admin\AdminTugasController::class, 'destroy']);

    Route::get('/materi', [App\Http\Controllers\Api\Admin\AdminMateriController::class, 'index']);
    Route::get('/materi/{id}', [App\Http\Controllers\Api\Admin\AdminMateriController::class, 'show']);
    Route::post('/materi', [App\Http\Controllers\Api\Admin\AdminMateriController::class, 'store']);
    Route::put('/materi/{id}', [App\Http\Controllers\Api\Admin\AdminMateriController::class, 'update']);
    Route::delete('/materi/{id}', [App\Http\Controllers\Api\Admin\AdminMateriController::class, 'destroy']);

    Route::get('/presensi', [App\Http\Controllers\Api\Admin\AdminPresensiController::class, 'index']);
    Route::get('/presensi/statistik', [App\Http\Controllers\Api\Admin\AdminPresensiController::class, 'statistik']);

    Route::get('/kelas-mahasiswa', [App\Http\Controllers\Api\Admin\AdminKelasMahasiswaController::class, 'index']);
    Route::post('/kelas-mahasiswa', [App\Http\Controllers\Api\Admin\AdminKelasMahasiswaController::class, 'store']);
    Route::put('/kelas-mahasiswa/{id}', [App\Http\Controllers\Api\Admin\AdminKelasMahasiswaController::class, 'update']);
    Route::delete('/kelas-mahasiswa/{id}', [App\Http\Controllers\Api\Admin\AdminKelasMahasiswaController::class, 'destroy']);
});
