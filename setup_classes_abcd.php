<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Kelas;
use App\Models\KelasMahasiswa;
use App\Models\Dosen;
use Illuminate\Support\Facades\DB;

echo "=== SETTING UP CLASSES A, B, C, D ===\n";

// 1. Get Default Dosen
$dosen = Dosen::first();
if (!$dosen) {
    echo "ERROR: No Dosen found! Create a dosen first.\n";
    exit;
}
echo "Using Dosen: {$dosen->nama} (ID: {$dosen->id_dosen})\n";

// 2. Create Master Classes ABCD (Prodi: Teknik Informatika, Angkatan: 2024)
$prodi = 'Teknik Informatika';
$angkatan = 2024;
$classes = ['A', 'B', 'C', 'D'];
$createdClassIds = [];

echo "\n Creating Master 'KelasMahasiswa' Data...\n";
foreach ($classes as $cls) {
    $km = KelasMahasiswa::firstOrCreate(
        [
            'program_studi' => $prodi, 
            'angkatan' => $angkatan, 
            'kelas' => $cls
        ]
    );
    $createdClassIds[$cls] = $km->id;
    echo " - Created/Found: {$prodi} - {$angkatan} - Class {$cls} (ID: {$km->id})\n";
}

// 3. Assign Dosen to these Classes (Create 'Kelas' entries linked to 'KelasMahasiswa')
echo "\n Assigning Dosen to teach these classes...\n";
// First, clear previous assignments for this dosen to avoid clutter/confusion for this demo
// (Optional: remove this if you want to keep old classes)
// Kelas::where('id_dosen', $dosen->id_dosen)->delete(); 

foreach ($classes as $cls) {
    $kmId = $createdClassIds[$cls];
    
    // Check if assignment exists
    $existing = Kelas::where('id_dosen', $dosen->id_dosen)
        ->where('id_kelas_mahasiswa', $kmId)
        ->first();

    if ($existing) {
        echo " - Dosen already assigned to Class {$cls} (ID: {$existing->id_kelas})\n";
    } else {
        $newClass = Kelas::create([
            'nama_kelas' => "TI - {$cls}",
            'kode_mata_kuliah' => "MK-TI-{$cls}",
            'nama_mata_kuliah' => "Pemrograman Web Lanjut", // Example subject
            'prodi' => $prodi,
            'angkatan' => $angkatan,
            'id_dosen' => $dosen->id_dosen,
            'id_kelas_mahasiswa' => $kmId,
        ]);
        echo " - Assigned Dosen to Class {$cls} (ID: {$newClass->id_kelas})\n";
    }
}

// 4. Distribute Students
echo "\n Distributing Students into Classes A, B, C, D...\n";
$students = User::whereNotNull('nim')->get();
$studentCount = $students->count();
$classIndex = 0;
$classKeys = array_keys($createdClassIds); // ['A', 'B', 'C', 'D']

foreach ($students as $student) {
    $currentClassKey = $classKeys[$classIndex % 4];
    $targetKmId = $createdClassIds[$currentClassKey];
    
    $student->id_kelas_mahasiswa = $targetKmId;
    $student->save();
    
    echo " - Student {$student->name}: Assigned to Class {$currentClassKey}\n";
    $classIndex++;
}

echo "\n=== SETUP COMPLETE ===\n";
echo "Total Students: {$studentCount}\n";
echo "Classes Created: A, B, C, D\n";
echo "Dosen Assigned: All 4 classes\n";
