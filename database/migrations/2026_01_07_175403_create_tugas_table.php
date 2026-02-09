<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('tugas', function (Blueprint $table) {
            $table->id('id_tugas');

            $table->string('kode_matkul');
            $table->unsignedBigInteger('id_kelas');
            $table->unsignedBigInteger('id_dosen');

            $table->string('nama_soal');
            $table->enum('tipe_soal', ['pilihan_ganda', 'essay']);
            $table->text('soal');

            $table->json('opsi_jawaban')->nullable();
            $table->string('jawaban_benar')->nullable();

            $table->dateTime('deadline')->nullable();
            $table->enum('status', ['aktif', 'nonaktif'])->default('aktif');

            $table->timestamps();

            // RELASI
            $table->foreign('id_dosen')
                ->references('id_dosen')
                ->on('dosen')
                ->cascadeOnDelete();

            $table->foreign('id_kelas')
                ->references('id_kelas')
                ->on('kelas')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tugas');
    }
};
