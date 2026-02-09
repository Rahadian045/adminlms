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
        Schema::table('materi', function (Blueprint $table) {
            $table->text('deskripsi_materi')->nullable()->after('judul_materi');
            $table->integer('pertemuan')->nullable()->after('deskripsi_materi');
            // Anda bisa menambahkan index untuk pertemuan jika sering di-query
            $table->index(['id_kelas', 'pertemuan']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('materi', function (Blueprint $table) {
            $table->dropColumn(['deskripsi_materi', 'pertemuan']);
            $table->dropIndex(['id_kelas', 'pertemuan']);
        });
    }
};