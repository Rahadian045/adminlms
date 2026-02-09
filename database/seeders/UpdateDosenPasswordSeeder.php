<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Dosen;
use Illuminate\Support\Facades\Hash;

class UpdateDosenPasswordSeeder extends Seeder
{
    public function run(): void
    {
        $dosens = Dosen::all();
        
        foreach ($dosens as $dosen) {
            $dosen->update([
                'password' => 'password123'  // Will be auto-hashed by model
            ]);
        }
        
        $this->command->info("Updated passwords for {$dosens->count()} dosen");
    }
}
