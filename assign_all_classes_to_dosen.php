<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Kelas;
use App\Models\KelasMahasiswa;
use App\Models\Dosen;

echo "=== SYNCHRONIZING DOSEN CLASSES ===\n";

// 1. Get the Dosen
$dosen = Dosen::first();
if (!$dosen) {
    echo "Error: No Dosen found.\n";
    exit;
}
echo "Dosen: {$dosen->nama} (ID: {$dosen->id_dosen})\n";

// 2. Get all distinct Class IDs from Students
$studentClassIds = User::whereNotNull('id_kelas_mahasiswa')
    ->distinct()
    ->pluck('id_kelas_mahasiswa');

echo "Found student groups: " . $studentClassIds->implode(', ') . "\n";

// 3. Assign Dosen to these classes if not already assigned
foreach ($studentClassIds as $classId) {
    $km = KelasMahasiswa::find($classId);
    if (!$km) continue;

    $existing = Kelas::where('id_dosen', $dosen->id_dosen)
        ->where('id_kelas_mahasiswa', $classId)
        ->first();

    if ($existing) {
        echo " - Already assigned to class: {$km->program_studi} {$km->kelas}\n";
    } else {
        echo " - Assigning Dosen to class: {$km->program_studi} {$km->kelas}... ";
        
        Kelas::create([
            'nama_kelas' => $km->kelas,
            'kode_mata_kuliah' => 'MK-' . $classId, // Dummy code
            'nama_mata_kuliah' => 'Mata Kuliah Umum', // Dummy name
            'prodi' => $km->program_studi,
            'angkatan' => $km->angkatan,
            'id_dosen' => $dosen->id_dosen,
            'id_kelas_mahasiswa' => $classId,
        ]);
        echo "DONE.\n";
    }
}

echo "\nSynchronization Complete. Dosen should now see all students.\n";
