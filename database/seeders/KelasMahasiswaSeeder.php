<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\KelasMahasiswa;

class KelasMahasiswaSeeder extends Seeder
{
    public function run(): void
    {
        $prodis = [
            'Pendidikan Ipa',
            'Pendidikan Bahasa dan Sastra Indonesia',
            'Pendidikan Guru Anak Usia Dini',
            'Pendidikan Guru Sekolah Dasar',
            'Pendidikan Informatika'
        ];

        $kelasList = ['A', 'B', 'C', 'D'];

        for ($angkatan = 2021; $angkatan <= 2030; $angkatan++) {
            foreach ($prodis as $prodi) {
                foreach ($kelasList as $kelas) {
                    KelasMahasiswa::create([
                        'program_studi' => $prodi,
                        'angkatan' => $angkatan,
                        'kelas' => $kelas,
                    ]);
                }
            }
        }
    }
}
