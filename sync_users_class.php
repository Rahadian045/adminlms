<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\KelasMahasiswa;

echo "Checking database consistency...\n";

// 1. Get all students
$students = User::whereNotNull('nim')->get();
echo "Total Students: " . $students->count() . "\n";

// 2. Identify students without valid class
$validClassIds = KelasMahasiswa::pluck('id')->toArray();
$studentsWithoutClass = [];
$studentsWithInvalidClass = [];

foreach ($students as $student) {
    if (empty($student->id_kelas_mahasiswa)) {
        $studentsWithoutClass[] = $student;
    } elseif (!in_array($student->id_kelas_mahasiswa, $validClassIds)) {
        $studentsWithInvalidClass[] = $student;
    }
}

echo "Students with NO class: " . count($studentsWithoutClass) . "\n";
echo "Students with INVALID class ID: " . count($studentsWithInvalidClass) . "\n";

// 3. Get a default class to assign (e.g., the first one)
$defaultClass = KelasMahasiswa::first();

if (!$defaultClass) {
    echo "ERROR: No classes found in 'kelas_mahasiswa' table. User cannot be synced without a valid class.\n";
    exit;
}

echo "Default Class found: ID {$defaultClass->id} ({$defaultClass->program_studi} - {$defaultClass->angkatan} - {$defaultClass->kelas})\n";

// 4. Update the students
$countUpdates = 0;

foreach ($studentsWithoutClass as $student) {
    $student->id_kelas_mahasiswa = $defaultClass->id;
    $student->save();
    $countUpdates++;
    echo "Updated student {$student->name} ({$student->nim}) -> Class ID {$defaultClass->id}\n";
}

foreach ($studentsWithInvalidClass as $student) {
    $student->id_kelas_mahasiswa = $defaultClass->id;
    $student->save();
    $countUpdates++;
    echo "Fixed invalid class for {$student->name} ({$student->nim}) -> Class ID {$defaultClass->id}\n";
}

echo "Database synchronization complete. Updated {$countUpdates} records.\n";
