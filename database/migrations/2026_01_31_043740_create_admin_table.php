<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('admin', function (Blueprint $table) {
            $table->id('id_admin');

            $table->string('email')->unique();
            $table->string('password');
            $table->string('foto')->nullable();

            // Relasi ke dosen (SUDAH ADA)
            $table->unsignedBigInteger('id_dosen');

            $table->timestamps();

            $table->foreign('id_dosen')
                  ->references('id_dosen')
                  ->on('dosen')
                  ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin');
    }
};
