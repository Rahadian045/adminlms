<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Resize columns to support longer names (max length needed: ~45 chars)
        // Using raw SQL to avoid doctrine/dbal dependency issues.
        // Assuming VARCHAR(100) is sufficient.
        
        $schemaChanges = [
            ['table' => 'dosen', 'column' => 'prodi'],
            ['table' => 'kelas', 'column' => 'prodi'],
            ['table' => 'admin', 'column' => 'prodi'],
            ['table' => 'kelas_mahasiswa', 'column' => 'program_studi'],
        ];

        foreach ($schemaChanges as $change) {
            if (Schema::hasTable($change['table']) && Schema::hasColumn($change['table'], $change['column'])) {
                DB::statement("ALTER TABLE `{$change['table']}` MODIFY `{$change['column']}` VARCHAR(100) NOT NULL");
            }
        }

        // 2. Update Data
        $tables = [
            ['name' => 'dosen', 'column' => 'prodi'],
            ['name' => 'kelas', 'column' => 'prodi'],
            ['name' => 'admin', 'column' => 'prodi'],
            ['name' => 'kelas_mahasiswa', 'column' => 'program_studi'],
        ];

        foreach ($tables as $table) {
            if (Schema::hasTable($table['name']) && Schema::hasColumn($table['name'], $table['column'])) {
                // Map known old values
                DB::table($table['name'])->where($table['column'], 'Teknik Informatika')->update([$table['column'] => 'Pendidikan Informatika']);
                DB::table($table['name'])->where($table['column'], 'Sistem Informasi')->update([$table['column'] => 'Pendidikan Ipa']);
                DB::table($table['name'])->where($table['column'], 'Manajemen Informatika')->update([$table['column'] => 'Pendidikan Guru Sekolah Dasar']);

                // Catch-all
                $allowed = [
                    'Pendidikan Informatika',
                    'Pendidikan Ipa',
                    'Pendidikan Guru Sekolah Dasar',
                    'Pendidikan Bahasa dan Sastra Indonesia',
                    'Pendidikan Guru Anak Usia Dini'
                ];

                DB::table($table['name'])
                    ->whereNotIn($table['column'], $allowed)
                    ->whereNotNull($table['column'])
                    ->where($table['column'], '!=', '')
                    ->update([$table['column'] => 'Pendidikan Informatika']);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
    }
};
