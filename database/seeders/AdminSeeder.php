<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Admin;
use App\Models\Dosen;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Ambil 1 dosen (contoh: dosen pertama)
        $dosen = Dosen::first();

        if (!$dosen) {
            $this->command->error('Seeder gagal: tabel dosen masih kosong');
            return;
        }

     Admin::create([
    'email'    => 'admin_fkip.ac.id@gmail.com',
    'password' => 'admin123',
    'prodi'    => 'PIF',
   
]);



    }
}
