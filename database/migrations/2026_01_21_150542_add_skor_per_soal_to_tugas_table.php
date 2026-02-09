<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('tugas', function (Blueprint $table) {
            $table->json('skor_per_soal')->nullable()->after('soal');
            $table->decimal('total_skor', 5, 2)->default(100)->after('skor_per_soal');
        });
    }

    public function down()
    {
        Schema::table('tugas', function (Blueprint $table) {
            $table->dropColumn(['skor_per_soal', 'total_skor']);
        });
    }
};