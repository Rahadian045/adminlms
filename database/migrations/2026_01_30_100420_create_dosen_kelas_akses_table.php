<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dosen_kelas_akses', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('kelas_id');
            $table->unsignedBigInteger('dosen_pemilik_id')->comment('Dosen yang memiliki kelas asli');
            $table->unsignedBigInteger('dosen_diberi_akses_id')->comment('Dosen yang diberi akses');
            
            // Hak akses spesifik
            $table->boolean('akses_materi')->default(false);
            $table->boolean('akses_tugas')->default(false);
            $table->boolean('akses_presensi')->default(false);
            $table->boolean('akses_nilai')->default(false);
            $table->boolean('bisa_edit')->default(false);
            
            // Status persetujuan
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->timestamp('disetujui_pada')->nullable();
            $table->text('catatan')->nullable();
            
            // Waktu akses
            $table->dateTime('berlaku_dari')->nullable();
            $table->dateTime('berlaku_sampai')->nullable();
            
            $table->timestamps();
            
            // Foreign keys
            $table->foreign('kelas_id')->references('id_kelas')->on('kelas')->onDelete('cascade');
            $table->foreign('dosen_pemilik_id')->references('id_dosen')->on('dosen')->onDelete('cascade');
            $table->foreign('dosen_diberi_akses_id')->references('id_dosen')->on('dosen')->onDelete('cascade');
            
            // Unique constraint: satu dosen hanya bisa punya satu akses per kelas
            $table->unique(['kelas_id', 'dosen_diberi_akses_id'], 'unique_akses_kelas_dosen');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dosen_kelas_akses');
    }
};