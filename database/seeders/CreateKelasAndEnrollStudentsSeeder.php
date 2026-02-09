<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Kelas;
use App\Models\Dosen;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateKelasAndEnrollStudentsSeeder extends Seeder
{
    public function run(): void
    {
        // Get dosen
        $dosenTI = Dosen::where('nip', '199001012024011001')->first(); // Dosen Pendidikan Informatika
        $dosenSI = Dosen::where('nip', '199001012024011002')->first(); // Dosen Pendidikan Ipa
        
        if (!$dosenTI || !$dosenSI) {
            $this->command->error("Dosen not found, please seed dosen first");
            return;
        }

        // Create classes
        $kelas1 = Kelas::firstOrCreate(
            ['kode_mata_kuliah' => 'PI101'],
            [
                'nama_kelas' => 'PI-A',
                'nama_mata_kuliah' => 'Pemrograman Web',
                'prodi' => 'Pendidikan Informatika',
                'angkatan' => '2021',
                'id_dosen' => $dosenTI->id_dosen,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        $kelas2 = Kelas::firstOrCreate(
            ['kode_mata_kuliah' => 'PIPA102'],
            [
                'nama_kelas' => 'PIPA-A',
                'nama_mata_kuliah' => 'Basis Data',
                'prodi' => 'Pendidikan Ipa',
                'angkatan' => '2021',
                'id_dosen' => $dosenSI->id_dosen,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        $this->command->info("Created 2 classes");

        // Get mahasiswa
        $mahasiswa = User::whereNotNull('nim')->get();
        
        // Enroll students to classes (alternating)
        $count = 0;
        foreach ($mahasiswa as $index => $mhs) {
            $kelasId = ($index % 2 == 0) ? $kelas1->id_kelas : $kelas2->id_kelas;
            
            DB::table('kelas_mahasiswa')->insertOrIgnore([
                'id_mahasiswa' => $mhs->id,
                'id_kelas' => $kelasId,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $count++;
        }

        $this->command->info("Enrolled {$count} students to classes");
        $this->command->info("Class 1 (PI-A): " . DB::table('kelas_mahasiswa')->where('id_kelas', $kelas1->id_kelas)->count() . " students");
        $this->command->info("Class 2 (PIPA-A): " . DB::table('kelas_mahasiswa')->where('id_kelas', $kelas2->id_kelas)->count() . " students");
    }
}
