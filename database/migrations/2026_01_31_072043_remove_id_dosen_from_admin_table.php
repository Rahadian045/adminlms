<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('admin', function (Blueprint $table) {
            // kalau ada foreign key, hapus dulu
            if (Schema::hasColumn('admin', 'id_dosen')) {
                $table->dropForeign(['id_dosen']);
                $table->dropColumn('id_dosen');
            }
        });
    }

    public function down(): void
    {
        Schema::table('admin', function (Blueprint $table) {
            $table->unsignedBigInteger('id_dosen')->nullable();
        });
    }
};
