<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\KelasMahasiswa;
use App\Models\User;
use App\Models\Kelas;
use App\Models\Dosen;
use Illuminate\Support\Facades\DB;

class ConnectMahasiswaToDosenSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Creating master kelas_mahasiswa and connecting to users...");

        // 1. Create master kelas_mahasiswa
        $kelasTI = KelasMahasiswa::firstOrCreate(
            [
                'program_studi' => 'Pendidikan Informatika',
                'angkatan' => 2021,
                'kelas' => 'A'
            ],
            ['created_at' => now(), 'updated_at' => now()]
        );

        $kelasSI = KelasMahasiswa::firstOrCreate(
            [
                'program_studi' => 'Pendidikan Ipa',
                'angkatan' => 2021,
                'kelas' => 'A'
            ],
            ['created_at' => now(), 'updated_at' => now()]
        );

        $this->command->info("✅ Created 2 master kelas: TI-A and SI-A");

        // 2. Assign id_kelas_mahasiswa to users (alternating)
        $mahasiswa = User::whereNotNull('nim')->get();
        $countTI = 0;
        $countSI = 0;

        foreach ($mahasiswa as $index => $mhs) {
            $kelasId = ($index % 2 == 0) ? $kelasTI->id : $kelasSI->id;
            
            $mhs->update(['id_kelas_mahasiswa' => $kelasId]);
            
            if ($kelasId == $kelasTI->id) {
                $countTI++;
            } else {
                $countSI++;
            }
        }

        $this->command->info("✅ Assigned $countTI mahasiswa to TI-A");
        $this->command->info("✅ Assigned $countSI mahasiswa to SI-A");

        // 3. Create kelas (mata kuliah) for dosen
        $dosenTI = Dosen::whereHas('user', function($q) {
            $q->where('email', 'like', '%informatika%')
                ->orWhere('email', 'like', '%dosen%');
        })->first();

        $dosenSI = Dosen::whereHas('user', function($q) {
            $q->where('email', 'like', '%ipa%');
        })->first();

        // Jika tidak ada dosen spesifik, ambil dosen pertama dan kedua
        if (!$dosenTI) {
            $dosenTI = Dosen::first();
        }
        if (!$dosenSI) {
            $dosenSI = Dosen::skip(1)->first() ?? $dosenTI;
        }

        if ($dosenTI) {
            $kelasMatkulTI = Kelas::firstOrCreate(
                ['kode_mata_kuliah' => 'PIF101'],
                [
                    'nama_kelas' => 'Pendidikan Informatika A',
                    'nama_mata_kuliah' => 'Pemrograman Web',
                    'prodi' => 'Pendidikan Informatika',
                    'angkatan' => '2021',
                    'id_dosen' => $dosenTI->id_dosen,
                    'id_kelas_mahasiswa' => $kelasTI->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
            $this->command->info("✅ Created kelas mata kuliah: {$kelasMatkulTI->nama_mata_kuliah}");
        }

        if ($dosenSI) {
            $kelasMatkulSI = Kelas::firstOrCreate(
                ['kode_mata_kuliah' => 'IPA101'],
                [
                    'nama_kelas' => 'Pendidikan Ipa A',
                    'nama_mata_kuliah' => 'Basis Data',
                    'prodi' => 'Pendidikan Ipa',
                    'angkatan' => '2021',
                    'id_dosen' => $dosenSI->id_dosen,
                    'id_kelas_mahasiswa' => $kelasSI->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
            $this->command->info("✅ Created kelas mata kuliah: {$kelasMatkulSI->nama_mata_kuliah}");
        }

        $this->command->info("\n🎉 DONE! Mahasiswa should now appear in dosen panel.");
        $this->command->info("   - TI-A: $countTI mahasiswa");
        $this->command->info("   - SI-A: $countSI mahasiswa");
    }
}
