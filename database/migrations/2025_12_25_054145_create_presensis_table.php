<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('presensis', function (Blueprint $table) {
            $table->id();

            // mahasiswa
            $table->foreignId('user_id')
                  ->constrained('users')
                  ->onDelete('cascade');

            // relasi ke dosen / mata kuliah
            $table->string('kode_matkul');

            // lokasi
            $table->string('desa')->nullable();
            $table->string('kecamatan')->nullable();
            $table->string('kabupaten')->nullable();
            $table->decimal('jarak_km', 6, 2)->nullable();

            // waktu
            $table->string('jam')->nullable();
            $table->date('tanggal')->nullable();

            // validasi wajah
            $table->string('face_status')->nullable();
            $table->integer('face_score')->nullable();
            $table->string('face_motion')->nullable();

            // status presensi
            $table->string('status')->default('pending');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('presensis');
    }
};

