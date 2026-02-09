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
        Schema::create('materi', function (Blueprint $table) {
            $table->id('id_materi');
            $table->string('id_kodematkul');
            $table->string('judul_materi');
            $table->string('file_materi');
            $table->timestamps();

            // Optional: kalau mau relasi ke tabel dosen / matkul
            // $table->foreign('id_kodematkul')
            //       ->references('kodematkul')
            //       ->on('dosen')
            //       ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('materi');
    }
};
