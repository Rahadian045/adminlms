<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('simpan_tugas', function (Blueprint $table) {
            $table->id('id_simpan_tugas');
            
            // Foreign keys
            $table->unsignedBigInteger('id_tugas');
            $table->unsignedBigInteger('id_mahasiswa');
            $table->unsignedBigInteger('id_kelas')->nullable();
            
            // Data jawaban mahasiswa
            $table->json('jawaban')->nullable(); // Untuk menyimpan jawaban (bisa array)
            $table->text('jawaban_essay')->nullable(); // Untuk jawaban essay khusus
            $table->string('file_tugas')->nullable(); // Jika ada file yang diupload
            $table->decimal('nilai', 5, 2)->nullable(); // Nilai yang diberikan dosen (contoh: 85.50)
            
            // Status
            $table->enum('status', ['belum_dinilai', 'dinilai', 'terlambat'])->default('belum_dinilai');
            $table->text('catatan_dosen')->nullable(); // Komentar/koreksi dari dosen
            
            // Waktu pengumpulan
            $table->timestamp('waktu_pengumpulan')->nullable(); // NULL jika belum dikumpulkan
            
            // Metadata (tanpa waktu_pengerjaan sesuai permintaan)
            $table->integer('jumlah_percobaan')->default(1); // Berapa kali submit
            $table->json('log_aktivitas')->nullable(); // Log perubahan/simpan otomatis
            
            // Timestamps
            $table->timestamps();
            
            // Foreign key constraints
            $table->foreign('id_tugas')
                  ->references('id_tugas')
                  ->on('tugas')
                  ->onDelete('cascade');
                  
            $table->foreign('id_mahasiswa')
                  ->references('id')
                  ->on('users')
                  ->onDelete('cascade');
                  
            $table->foreign('id_kelas')
                  ->references('id_kelas')
                  ->on('kelas')
                  ->onDelete('set null');
            
            // Unique constraint - mahasiswa hanya bisa submit sekali per tugas
            $table->unique(['id_tugas', 'id_mahasiswa']);
            
            // Index untuk performa query
            $table->index('id_tugas');
            $table->index('id_mahasiswa');
            $table->index('id_kelas');
            $table->index('status');
            $table->index('waktu_pengumpulan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('simpan_tugas');
    }
};