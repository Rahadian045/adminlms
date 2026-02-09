<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->unsignedBigInteger('id_kelas_mahasiswa')
                ->nullable()
                ->after('kelas');

            $table->foreign('id_kelas_mahasiswa')
                ->references('id')
                ->on('kelas_mahasiswa')
                ->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['id_kelas_mahasiswa']);
            $table->dropColumn('id_kelas_mahasiswa');
        });
    }
};
