<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;
use App\Models\Kelas;
use App\Models\Dosen;
use Carbon\Carbon;

class TugasSampleSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info("🔄 Creating sample tugas data...");

        // Get existing kelas and dosen
        $kelasList = Kelas::all();
        $dosenList = Dosen::all();

        if ($kelasList->isEmpty() || $dosenList->isEmpty()) {
            $this->command->error("❌ Please seed kelas and dosen first!");
            return;
        }

        $tugasData = [
            [
                'nama_soal' => 'Quiz Pemrograman Web - HTML Dasar',
                'tipe_soal' => 'pilihan_ganda',
                'kelas' => $kelasList->first(),
                'dosen' => $dosenList->first(),
                'deadline' => Carbon::now()->addDays(7),
                'status' => 'aktif',
                'soal' => [
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'Apa kepanjangan dari HTML?',
                        'opsi_jawaban' => [
                            'A' => 'Hyper Text Markup Language',
                            'B' => 'High Tech Modern Language',
                            'C' => 'Home Tool Markup Language',
                            'D' => 'Hyperlinks and Text Markup Language'
                        ],
                        'jawaban_benar' => 'A'
                    ],
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'Tag HTML mana yang digunakan untuk membuat link?',
                        'opsi_jawaban' => [
                            'A' => '<link>',
                            'B' => '<a>',
                            'C' => '<url>',
                            'D' => '<href>'
                        ],
                        'jawaban_benar' => 'B'
                    ],
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'Atribut mana yang digunakan untuk memberikan warna latar belakang?',
                        'opsi_jawaban' => [
                            'A' => 'color',
                            'B' => 'bgcolor',
                            'C' => 'background',
                            'D' => 'background-color'
                        ],
                        'jawaban_benar' => 'D'
                    ]
                ],
                'skor_per_soal' => [33.33, 33.33, 33.34],
                'total_skor' => 100
            ],
            [
                'nama_soal' => 'UTS Basis Data - ERD dan Normalisasi',
                'tipe_soal' => 'essay',
                'kelas' => $kelasList->skip(1)->first() ?? $kelasList->first(),
                'dosen' => $dosenList->skip(1)->first() ?? $dosenList->first(),
                'deadline' => Carbon::now()->addDays(14),
                'status' => 'aktif',
                'soal' => [
                    [
                        'tipe_soal' => 'essay',
                        'soal' => 'Jelaskan perbedaan antara primary key dan foreign key beserta contohnya!'
                    ],
                    [
                        'tipe_soal' => 'essay',
                        'soal' => 'Buatlah ERD untuk sistem perpustakaan yang memiliki entitas: Buku, Anggota, dan Peminjaman!'
                    ],
                    [
                        'tipe_soal' => 'essay',
                        'soal' => 'Jelaskan proses normalisasi dari bentuk 1NF hingga 3NF!'
                    ],
                    [
                        'tipe_soal' => 'essay',
                        'soal' => 'Apa yang dimaksud dengan cardinality dalam relasi database?'
                    ]
                ],
                'skor_per_soal' => [25, 25, 25, 25],
                'total_skor' => 100
            ],
            [
                'nama_soal' => 'Latihan Algoritma - Sorting dan Searching',
                'tipe_soal' => 'pilihan_ganda',
                'kelas' => $kelasList->first(),
                'dosen' => $dosenList->first(),
                'deadline' => Carbon::now()->addDays(3),
                'status' => 'aktif',
                'soal' => [
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'Algoritma sorting mana yang memiliki kompleksitas waktu terbaik O(n log n)?',
                        'opsi_jawaban' => [
                            'A' => 'Bubble Sort',
                            'B' => 'Selection Sort',
                            'C' => 'Merge Sort',
                            'D' => 'Insertion Sort'
                        ],
                        'jawaban_benar' => 'C'
                    ],
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'Binary search dapat digunakan pada array yang:',
                        'opsi_jawaban' => [
                            'A' => 'Sudah terurut',
                            'B' => 'Belum terurut',
                            'C' => 'Kosong',
                            'D' => 'Acak'
                        ],
                        'jawaban_benar' => 'A'
                    ],
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'Kompleksitas waktu linear search adalah:',
                        'opsi_jawaban' => [
                            'A' => 'O(1)',
                            'B' => 'O(log n)',
                            'C' => 'O(n)',
                            'D' => 'O(n²)'
                        ],
                        'jawaban_benar' => 'C'
                    ],
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'Quick sort menggunakan strategi:',
                        'opsi_jawaban' => [
                            'A' => 'Divide and Conquer',
                            'B' => 'Greedy',
                            'C' => 'Dynamic Programming',
                            'D' => 'Backtracking'
                        ],
                        'jawaban_benar' => 'A'
                    ],
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'Algoritma sorting yang stabil adalah:',
                        'opsi_jawaban' => [
                            'A' => 'Quick Sort',
                            'B' => 'Heap Sort',
                            'C' => 'Merge Sort',
                            'D' => 'Selection Sort'
                        ],
                        'jawaban_benar' => 'C'
                    ]
                ],
                'skor_per_soal' => [20, 20, 20, 20, 20],
                'total_skor' => 100
            ],
            [
                'nama_soal' => 'Tugas Akhir Semester - Proyek Web',
                'tipe_soal' => 'essay',
                'kelas' => $kelasList->first(),
                'dosen' => $dosenList->first(),
                'deadline' => Carbon::now()->addDays(30),
                'status' => 'aktif',
                'soal' => [
                    [
                        'tipe_soal' => 'essay',
                        'soal' => 'Buatlah website e-commerce sederhana dengan fitur: login, produk, keranjang, dan checkout!'
                    ]
                ],
                'skor_per_soal' => [100],
                'total_skor' => 100
            ],
            [
                'nama_soal' => 'Quiz Jaringan Komputer [EXPIRED]',
                'tipe_soal' => 'pilihan_ganda',
                'kelas' => $kelasList->skip(1)->first() ?? $kelasList->first(),
                'dosen' => $dosenList->skip(1)->first() ?? $dosenList->first(),
                'deadline' => Carbon::now()->subDays(3),
                'status' => 'tidak_aktif',
                'soal' => [
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'Protokol yang digunakan untuk transfer file adalah:',
                        'opsi_jawaban' => [
                            'A' => 'HTTP',
                            'B' => 'FTP',
                            'C' => 'SMTP',
                            'D' => 'DNS'
                        ],
                        'jawaban_benar' => 'B'
                    ],
                    [
                        'tipe_soal' => 'pilihan_ganda',
                        'soal' => 'IP address kelas C memiliki rentang:',
                        'opsi_jawaban' => [
                            'A' => '1-126',
                            'B' => '128-191',
                            'C' => '192-223',
                            'D' => '224-239'
                        ],
                        'jawaban_benar' => 'C'
                    ]
                ],
                'skor_per_soal' => [50, 50],
                'total_skor' => 100
            ],
            [
                'nama_soal' => 'Latihan OOP - Class dan Object',
                'tipe_soal' => 'essay',
                'kelas' => $kelasList->first(),
                'dosen' => $dosenList->first(),
                'deadline' => Carbon::now()->addDays(5),
                'status' => 'aktif',
                'soal' => [
                    [
                        'tipe_soal' => 'essay',
                        'soal' => 'Jelaskan 4 pilar OOP (Encapsulation, Inheritance, Polymorphism, Abstraction)!'
                    ],
                    [
                        'tipe_soal' => 'essay',
                        'soal' => 'Buatlah class diagram untuk sistem booking hotel!'
                    ]
                ],
                'skor_per_soal' => [50, 50],
                'total_skor' => 100
            ]
        ];

        foreach ($tugasData as $data) {
            Tugas::create([
                'kode_matkul' => $data['kelas']->kode_mata_kuliah,
                'id_kelas' => $data['kelas']->id_kelas,
                'id_dosen' => $data['dosen']->id_dosen,
                'nama_soal' => $data['nama_soal'],
                'tipe_soal' => $data['tipe_soal'],
                'soal' => json_encode($data['soal']),
                'skor_per_soal' => json_encode($data['skor_per_soal']),
                'total_skor' => $data['total_skor'],
                'deadline' => $data['deadline'],
                'status' => $data['status'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->command->info("✅ Created " . count($tugasData) . " sample tugas");
        $this->command->info("   - Pilihan Ganda: 3");
        $this->command->info("   - Essay: 3");
        $this->command->info("   - Status Aktif: 5");
        $this->command->info("   - Status Tidak Aktif: 1");
    }
}
