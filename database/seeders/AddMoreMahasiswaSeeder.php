<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AddMoreMahasiswaSeeder extends Seeder
{
    public function run(): void
    {
        $mahasiswa = [
            ['name' => 'Ahmad Zaki', 'nim' => '210411100010', 'email' => 'ahmad.zaki@student.com', 'prodi' => 'Pendidikan Informatika'],
            ['name' => 'Rina Melati', 'nim' => '210411100011', 'email' => 'rina.melati@student.com', 'prodi' => 'Pendidikan Ipa'],
            ['name' => 'Fajar Nugroho', 'nim' => '210411100012', 'email' => 'fajar.nugroho@student.com', 'prodi' => 'Pendidikan Informatika'],
            ['name' => 'Sinta Dewi', 'nim' => '210411100013', 'email' => 'sinta.dewi@student.com', 'prodi' => 'Pendidikan Guru Sekolah Dasar'],
            ['name' => 'Rizki Pratama', 'nim' => '210411100014', 'email' => 'rizki.pratama@student.com', 'prodi' => 'Pendidikan Informatika'],
            ['name' => 'Maya Putri', 'nim' => '210411100015', 'email' => 'maya.putri@student.com', 'prodi' => 'Pendidikan Ipa'],
            ['name' => 'Hendra Gunawan', 'nim' => '210411100016', 'email' => 'hendra.gunawan@student.com', 'prodi' => 'Pendidikan Informatika'],
            ['name' => 'Diah Ayu', 'nim' => '210411100017', 'email' => 'diah.ayu@student.com', 'prodi' => 'Pendidikan Guru Sekolah Dasar'],
            ['name' => 'Eko Saputra', 'nim' => '210411100018', 'email' => 'eko.saputra@student.com', 'prodi' => 'Pendidikan Ipa'],
            ['name' => 'Lina Marlina', 'nim' => '210411100019', 'email' => 'lina.marlina@student.com', 'prodi' => 'Pendidikan Informatika'],
        ];

        foreach ($mahasiswa as $mhs) {
            User::firstOrCreate(
                ['nim' => $mhs['nim']],
                [
                    'name' => $mhs['name'],
                    'email' => $mhs['email'],
                    'password' => Hash::make('password123'),
                    'foto' => 'default_mahasiswa.png'
                ]
            );
        }

        $this->command->info("Added 10 mahasiswa successfully!");
    }
}
