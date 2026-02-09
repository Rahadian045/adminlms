<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('materi', function (Blueprint $table) {

            // hapus kolom lama jika perlu
            if (Schema::hasColumn('materi', 'id_kodematkul')) {
                $table->dropColumn('id_kodematkul');
            }

            // kolom utama
            $table->string('judul_materi')->change();

            $table->string('file_materi')->nullable()->change();

            // video
            $table->boolean('is_video')->default(false)->after('file_materi');
            $table->string('video_materi')->nullable()->after('is_video');

            // relasi
            $table->unsignedBigInteger('id_kelas')->after('video_materi');
            $table->unsignedBigInteger('id_dosen')->after('id_kelas');
            $table->string('kode_matkul')->after('id_dosen');

            // waktu upload
            $table->timestamp('uploaded_at')->nullable()->after('kode_matkul');
        });
    }

    public function down(): void
    {
        Schema::table('materi', function (Blueprint $table) {
            $table->dropColumn([
                'is_video',
                'video_materi',
                'id_kelas',
                'id_dosen',
                'kode_matkul',
                'uploaded_at',
            ]);

            // kembalikan jika rollback
            $table->unsignedBigInteger('id_kodematkul')->nullable();
        });
    }
};
