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

echo "=== DEBUGGING DOSEN VS ADMIN VIEW ===\n\n";

// 1. Get all students and group by class
$students = User::whereNotNull('nim')->get();
$studentCounts = $students->groupBy('id_kelas_mahasiswa')->map->count();

echo "1. Student Distribution by Class ID:\n";
foreach ($studentCounts as $classId => $count) {
    $km = KelasMahasiswa::find($classId);
    $className = $km ? "{$km->program_studi} - {$km->angkatan} - {$km->kelas}" : "Unknown Class ID {$classId}";
    echo "   - Class ID {$classId} ({$className}): {$count} students\n";
}
echo "   Total Students: " . $students->count() . "\n\n";


// 2. Get Dosen and their assigned classes
$dosen = Dosen::first(); // Assuming verify for the first lecturer
if (!$dosen) {
    echo "No Dosen found.\n";
    exit;
}

echo "2. Dosen: {$dosen->nama} (ID: {$dosen->id_dosen})\n";
$dosenClasses = Kelas::where('id_dosen', $dosen->id_dosen)->get();

if ($dosenClasses->isEmpty()) {
    echo "   - No classes assigned to this Dosen.\n";
} else {
    echo "   Assigned Classes:\n";
    foreach ($dosenClasses as $dc) {
        $km = KelasMahasiswa::find($dc->id_kelas_mahasiswa);
        $className = $km ? "{$km->program_studi} - {$km->angkatan} - {$km->kelas}" : "Unknown/Null";
        
        // Count students in this specific class
        $count = User::where('id_kelas_mahasiswa', $dc->id_kelas_mahasiswa)->count();
        
        echo "   - Kelas Table ID: {$dc->id_kelas} | Linked to Class ID: {$dc->id_kelas_mahasiswa} ({$className}) | Students: {$count}\n";
    }
}
echo "\n";

// 3. Check for mismatches
echo "3. Explanation:\n";
$totalVisible = 0;
foreach ($dosenClasses as $dc) {
    $totalVisible += User::where('id_kelas_mahasiswa', $dc->id_kelas_mahasiswa)->count();
}

echo "   - Admin sees ALL students: " . $students->count() . "\n";
echo "   - Dosen only sees students in their assigned classes: " . $totalVisible . "\n";
echo "   - Difference: " . ($students->count() - $totalVisible) . " students are in classes NOT taught by this Dosen.\n";
