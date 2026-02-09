<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Dosen;
use App\Models\Admin;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class FullTestDataSeeder extends Seeder
{
    public function run(): void
    {
        DB::beginTransaction();

        try {
            // 1. Create Dosen & Linked Users
            $prodis = ['Pendidikan Informatika', 'Pendidikan Ipa', 'Pendidikan Guru Sekolah Dasar'];
            $dosens = [];

            foreach ($prodis as $index => $prodi) {
                // Create User for Dosen
                $userDosen = User::firstOrCreate(
                    ['email' => "dosen." . strtolower(str_replace(' ', '', $prodi)) . "@example.com"],
                    [
                        'name' => "Dosen $prodi",
                        'password' => Hash::make('password123'),
                    ]
                );

                // Create Dosen Profile
                $dosen = Dosen::firstOrCreate(
                    ['nip' => '19900101202401100' . ($index + 1)],
                    [
                        'user_id' => $userDosen->id,
                        'nama' => $userDosen->name,
                        'prodi' => $prodi,
                        'password' => Hash::make('password123'), // Legacy password field
                        'gambar' => null
                    ]
                );

                $dosens[] = $dosen;
                $this->command->info("Created/Found Dosen: {$dosen->nama}");
            }

            // 2. Create Mahasiswa (Just Users)
            $students = [
                ['name' => 'Budi Santoso', 'nim' => '210411100001', 'prodi' => 'Pendidikan Informatika'],
                ['name' => 'Siti Aminah', 'nim' => '210411100002', 'prodi' => 'Pendidikan Ipa'],
                ['name' => 'Rudi Hartono', 'nim' => '210411100003', 'prodi' => 'Pendidikan Guru Sekolah Dasar'],
                ['name' => 'Dewi Persik', 'nim' => '210411100004', 'prodi' => 'Pendidikan Informatika'],
                ['name' => 'Agus Salim', 'nim' => '210411100005', 'prodi' => 'Pendidikan Ipa'],
            ];

            foreach ($students as $data) {
                User::firstOrCreate(
                    ['nim' => $data['nim']],
                    [
                        'name' => $data['name'],
                        'email' => strtolower(str_replace(' ', '.', $data['name'])) . '@student.com',
                        'password' => Hash::make('password123'),
                        'foto' => 'default_mahasiswa.png'
                    ]
                );
            }
            $this->command->info("Created/Found " . count($students) . " Mahasiswa");

            // 3. Create Admins
            // Admin with specific email requested by user previously + one generic
            Admin::firstOrCreate(
                ['email' => 'admin_fkip.ac.id@gmail.com'],
                [
                    'password' => Hash::make('admin123'),
                    'prodi' => 'Pendidikan Informatika',
                    'foto' => null
                ]
            );
            
            Admin::firstOrCreate(
                ['email' => 'superadmin@example.com'],
                [
                    'password' => Hash::make('password123'),
                    'prodi' => 'Pendidikan Ipa',
                    'foto' => null
                ]
            );
            
            $this->command->info("Created 2 Admins");

            DB::commit();
            $this->command->info("Full Test Data Seeding Completed Successfully.");

        } catch (\Exception $e) {
            DB::rollBack();
            $this->command->error("Seeding failed: " . $e->getMessage());
        }
    }
}
