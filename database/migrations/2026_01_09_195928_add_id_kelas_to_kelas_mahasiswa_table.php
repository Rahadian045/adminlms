<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up()
    {
        Schema::table('kelas_mahasiswa', function (Blueprint $table) {
            $table->unsignedBigInteger('id_kelas')
                  ->nullable()
                  ->after('id');
        });
    }

    public function down()
    {
        Schema::table('kelas_mahasiswa', function (Blueprint $table) {
            $table->dropColumn('id_kelas');
        });
    }
};
