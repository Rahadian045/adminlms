<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Dosen;

class DosenSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            [
                'nama' => 'Dr. Ahmad Fauzi',
                'nip' => '198701012020011001',
             
                'prodi' => 'Pendidikan Ipa',
                'gambar' => 'dosen/ahmad.jpg',
                'password' => 'password123',
            ],
            [
                'nama' => 'Dr. Siti Aminah',
                'nip' => '198702022020011002',
              
                'prodi' => 'Pendidikan Bahasa dan Sastra Indonesia',
                'gambar' => 'dosen/siti.jpg',
                'password' => 'password123',
            ],
            [
                'nama' => 'Dr. Budi Santoso',
                'nip' => '198703032020011003',
              
                'prodi' => 'Pendidikan Guru Sekolah Dasar',
                'gambar' => 'dosen/budi.jpg',
                'password' => 'password123',
            ],
            [
                'nama' => 'Dr. Rina Lestari',
                'nip' => '198704042020011004',
          
                'prodi' => 'Pendidikan Informatika',
                'gambar' => 'dosen/rina.jpg',
                'password' => 'password123',
            ],
            [
                'nama' => 'Dr. Dewi Anggraini',
                'nip' => '198705052020011005',
              
                'prodi' => 'Pendidikan Guru Anak Usia Dini',
                'gambar' => 'dosen/dewi.jpg',
                'password' => 'password123',
            ],
        ];

        foreach ($data as $dosen) {
            Dosen::create($dosen);
        }
    }
}
