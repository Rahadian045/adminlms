<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // HANYA tambah kolom jika belum ada
        
        // 1. email_verified_at
        if (!Schema::hasColumn('users', 'email_verified_at')) {
            Schema::table('users', function (Blueprint $table) {
                $table->timestamp('email_verified_at')->nullable()->after('email');
            });
            \Log::info('Added email_verified_at column');
        }
        
        // 2. verification_token
        if (!Schema::hasColumn('users', 'verification_token')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('verification_token', 64)->nullable()->after('password');
            });
            \Log::info('Added verification_token column');
        }
        
        // 3. verification_token_expires_at
        if (!Schema::hasColumn('users', 'verification_token_expires_at')) {
            Schema::table('users', function (Blueprint $table) {
                $table->timestamp('verification_token_expires_at')->nullable()->after('verification_token');
            });
            \Log::info('Added verification_token_expires_at column');
        }
    }

    public function down(): void
    {
        // Optional: Hapus kolom jika rollback
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'email_verified_at',
                'verification_token',
                'verification_token_expires_at'
            ]);
        });
    }
};