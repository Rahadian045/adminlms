<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class UpdateTugasTableStatusColumn extends Migration
{
    public function up()
    {
        // Pertama, ubah kolom status menjadi string sementara
        Schema::table('tugas', function (Blueprint $table) {
            $table->string('status', 20)->default('aktif')->change();
        });

        // Update data yang tidak valid
        DB::table('tugas')
            ->whereNotIn('status', ['aktif', 'tidak_aktif'])
            ->update(['status' => 'aktif']);

        // Ubah ke ENUM
        DB::statement("ALTER TABLE tugas MODIFY COLUMN status ENUM('aktif', 'tidak_aktif') DEFAULT 'aktif' NOT NULL");
    }

    public function down()
    {
        Schema::table('tugas', function (Blueprint $table) {
            $table->string('status')->default('aktif')->change();
        });
    }
}