<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    /**
     * Get all notifications (SIMPLE VERSION)
     */
    public function index(Request $request)
    {
        $user = Auth::guard('web')->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        // Ambil semua notifikasi
        $notifications = $user->notifications()
            ->orderBy('created_at', 'desc')
            ->take(50)
            ->get()
            ->map(function($notification) {
                // Decode data
                $data = $notification->data;
                if (is_string($data)) {
                    try {
                        $data = json_decode($data, true);
                    } catch (\Exception $e) {
                        $data = ['error' => 'Invalid JSON'];
                    }
                }

                // Format notifikasi secara SIMPLE
                $formatted = $this->formatNotification($data, $notification);

                return [
                    'id' => $notification->id,
                    'type' => $formatted['type'],
                    'data' => $formatted,
                    'read_at' => $notification->read_at,
                    'created_at' => $notification->created_at->format('Y-m-d H:i:s'),
                    'created_at_human' => $notification->created_at->diffForHumans(),
                ];
            });

        $unreadCount = $user->unreadNotifications()->count();

        return response()->json([
            'success' => true,
            'notifications' => $notifications,
            'unread_count' => $unreadCount,
        ]);
    }

    /**
     * Format notification data (SIMPLE LOGIC)
     */
    private function formatNotification($data, $notification)
    {
        // Default structure
        $default = [
            'type' => 'general',
            'title' => 'Notifikasi',
            'message' => 'Ada notifikasi baru',
            'data' => [],
            'icon' => 'fas fa-bell',
            'color' => 'info',
            'created_at' => now()->toISOString()
        ];

        // Jika data sudah dalam format yang benar
        if (isset($data['type']) && isset($data['title']) && isset($data['message'])) {
            return array_merge($default, $data);
        }

        // Coba deteksi berdasarkan notification type
        $notificationType = $notification->type;
        
        // TugasBaruNotification
        if (str_contains($notificationType, 'TugasBaruNotification')) {
            // Format 1: data langsung
            if (isset($data['id_tugas'])) {
                return [
                    'type' => 'tugas_baru',
                    'title' => '📘 Tugas Baru',
                    'message' => "Tugas baru: " . ($data['nama_soal'] ?? $data['judul_tugas'] ?? 'Tugas'),
                    'data' => $data,
                    'icon' => 'fas fa-tasks',
                    'color' => 'warning',
                    'created_at' => $data['created_at'] ?? now()->toISOString(),
                    'url' => isset($data['id_tugas']) ? "/mahasiswa/tugas/{$data['id_tugas']}" : null
                ];
            }
            // Format 2: ada tugas dan kelas
            elseif (isset($data['tugas']) && isset($data['kelas'])) {
                $tugas = $data['tugas'];
                $kelas = $data['kelas'];
                return [
                    'type' => 'tugas_baru',
                    'title' => '📘 Tugas Baru',
                    'message' => "Tugas baru: " . ($tugas['nama_soal'] ?? 'Tugas') . 
                                " di kelas " . ($kelas['nama_kelas'] ?? ''),
                    'data' => [
                        'id_tugas' => $tugas['id_tugas'] ?? null,
                        'judul_tugas' => $tugas['nama_soal'] ?? 'Tugas',
                        'kelas' => $kelas['nama_kelas'] ?? '',
                        'deadline' => $tugas['deadline'] ?? null,
                        'url' => isset($tugas['id_tugas']) ? "/mahasiswa/tugas/{$tugas['id_tugas']}" : null
                    ],
                    'icon' => 'fas fa-tasks',
                    'color' => 'warning',
                    'created_at' => $data['created_at'] ?? now()->toISOString()
                ];
            }
        }

        // MateriBaruNotification
        elseif (str_contains($notificationType, 'MateriBaruNotification')) {
            if (isset($data['judul_materi'])) {
                return [
                    'type' => 'materi',
                    'title' => '📄 Materi Baru',
                    'message' => "Materi baru: " . $data['judul_materi'],
                    'data' => $data,
                    'icon' => 'fas fa-file-alt',
                    'color' => 'info',
                    'created_at' => $data['created_at'] ?? now()->toISOString(),
                    'url' => isset($data['id_kelas']) ? "/mahasiswa/materi/{$data['id_kelas']}" : null
                ];
            }
        }

        // VideoBaruNotification
        elseif (str_contains($notificationType, 'VideoBaruNotification')) {
            if (isset($data['video_materi'])) {
                return [
                    'type' => 'video',
                    'title' => '🎬 Video Baru',
                    'message' => "Video baru: " . ($data['judul_video'] ?? 'Video baru'),
                    'data' => $data,
                    'icon' => 'fas fa-video',
                    'color' => 'success',
                    'created_at' => $data['created_at'] ?? now()->toISOString(),
                    'url' => $data['video_url'] ?? null
                ];
            }
        }

        // TugasUpdateNotification
        elseif (str_contains($notificationType, 'TugasUpdateNotification')) {
            return [
                'type' => 'tugas_update',
                'title' => '✏️ Tugas Diperbarui',
                'message' => $data['message'] ?? 'Tugas telah diperbarui',
                'data' => $data,
                'icon' => 'fas fa-edit',
                'color' => 'info',
                'created_at' => $data['created_at'] ?? now()->toISOString(),
                'url' => $data['url'] ?? null
            ];
        }

        // Fallback
        return array_merge($default, [
            'data' => $data,
            'type' => $this->detectType($data, $notificationType)
        ]);
    }

    /**
     * Simple type detection
     */
    private function detectType($data, $notificationType)
    {
        if (str_contains($notificationType, 'Tugas')) return 'tugas_baru';
        if (str_contains($notificationType, 'Materi')) return 'materi';
        if (str_contains($notificationType, 'Video')) return 'video';
        if (isset($data['judul_tugas']) || isset($data['nama_soal'])) return 'tugas_baru';
        if (isset($data['judul_materi'])) return 'materi';
        if (isset($data['video_materi'])) return 'video';
        return 'general';
    }

    /**
     * Mark notification as read
     */
    public function markAsRead($id)
    {
        $user = Auth::guard('web')->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        $notification = $user->notifications()->where('id', $id)->first();
        
        if (!$notification) {
            return response()->json([
                'success' => false,
                'message' => 'Notification not found'
            ], 404);
        }

        $notification->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read',
            'notification' => [
                'id' => $notification->id,
                'read_at' => now()->format('Y-m-d H:i:s')
            ]
        ]);
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead()
    {
        $user = Auth::guard('web')->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        $count = $user->unreadNotifications()->update(['read_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => "{$count} notifications marked as read",
            'count' => $count
        ]);
    }

    /**
     * Delete notification
     */
    public function destroy($id)
    {
        $user = Auth::guard('web')->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        $notification = $user->notifications()->where('id', $id)->first();
        
        if (!$notification) {
            return response()->json([
                'success' => false,
                'message' => 'Notification not found'
            ], 404);
        }

        $notification->delete();

        return response()->json([
            'success' => true,
            'message' => 'Notification deleted',
            'deleted_id' => $id
        ]);
    }

    /**
     * Clear all notifications
     */
    public function clearAll()
    {
        $user = Auth::guard('web')->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        $count = $user->notifications()->count();
        $user->notifications()->delete();

        return response()->json([
            'success' => true,
            'message' => "{$count} notifications cleared",
            'cleared_count' => $count
        ]);
    }

    /**
     * Get notification count (unread)
     */
    public function count()
    {
        $user = Auth::guard('web')->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        $unreadCount = $user->unreadNotifications()->count();
        $totalCount = $user->notifications()->count();

        return response()->json([
            'success' => true,
            'unread_count' => $unreadCount,
            'total_count' => $totalCount
        ]);
    }

    /**
     * Test endpoint untuk troubleshooting
     */
    public function testTugasSimple(Request $request)
    {
        $user = Auth::guard('web')->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        // Hapus semua notifikasi test sebelumnya
        $user->notifications()->where('data', 'LIKE', '%Test%')->delete();

        // Test 1: Format sederhana langsung ke database
        $simpleNotification = [
            'type' => 'tugas_baru',
            'title' => '📘 Tugas Test (Simple)',
            'message' => 'Tugas baru: Ujian Tengah Semester',
            'data' => [
                'id_tugas' => 999,
                'judul_tugas' => 'Ujian Tengah Semester',
                'deadline' => now()->addDays(7)->format('Y-m-d H:i:s'),
                'kelas' => 'Kelas Test',
                'url' => '/mahasiswa/tugas/999'
            ],
            'icon' => 'fas fa-tasks',
            'color' => 'warning',
            'created_at' => now()->toISOString()
        ];

        $user->notifications()->create([
            'id' => \Illuminate\Support\Str::uuid()->toString(),
            'type' => 'App\Notifications\TugasBaruNotification',
            'data' => json_encode($simpleNotification),
            'read_at' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Test 2: Format dengan tugas dan kelas terpisah (format lama)
        $oldFormatNotification = [
            'tugas' => [
                'id_tugas' => 888,
                'nama_soal' => 'Tugas Format Lama',
                'deadline' => now()->addDays(5)->format('Y-m-d H:i:s')
            ],
            'kelas' => [
                'id_kelas' => 1,
                'nama_kelas' => 'Kelas Lama'
            ],
            'created_at' => now()->toISOString()
        ];

        $user->notifications()->create([
            'id' => \Illuminate\Support\Str::uuid()->toString(),
            'type' => 'App\Notifications\TugasBaruNotification',
            'data' => json_encode($oldFormatNotification),
            'read_at' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Test 3: Materi baru
        $materiNotification = [
            'type' => 'materi',
            'title' => '📄 Materi Test',
            'message' => 'Materi baru: Pengenalan Laravel',
            'data' => [
                'id_materi' => 777,
                'judul_materi' => 'Pengenalan Laravel',
                'id_kelas' => 2,
                'url' => '/mahasiswa/materi/2'
            ],
            'icon' => 'fas fa-file-alt',
            'color' => 'info',
            'created_at' => now()->toISOString()
        ];

        $user->notifications()->create([
            'id' => \Illuminate\Support\Str::uuid()->toString(),
            'type' => 'App\Notifications\MateriBaruNotification',
            'data' => json_encode($materiNotification),
            'read_at' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Ambil semua notifikasi untuk verifikasi
        $allNotifications = $user->notifications()->get();
        
        $formatted = $allNotifications->map(function($n) {
            $data = $n->data;
            if (is_string($data)) {
                $data = json_decode($data, true);
            }
            return [
                'id' => $n->id,
                'type' => $n->type,
                'data_preview' => json_encode($data),
                'has_id_tugas' => isset($data['id_tugas']) || 
                                 (isset($data['tugas']) && isset($data['tugas']['id_tugas'])),
                'has_title' => isset($data['title']),
                'has_message' => isset($data['message'])
            ];
        });

        return response()->json([
            'success' => true,
            'message' => 'Test notifications created',
            'test_notifications' => 3,
            'total_notifications' => $allNotifications->count(),
            'notifications' => $formatted,
            'api_endpoint' => url('/api/notifications')
        ]);
    }

    /**
     * Clear test notifications
     */
    public function clearTest(Request $request)
    {
        try {
            $user = Auth::guard('web')->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 401);
            }

            // Hapus notifikasi yang mengandung kata "Test"
            $deletedCount = $user->notifications()
                ->where(function($query) {
                    $query->where('data', 'LIKE', '%Test%')
                          ->orWhere('data', 'LIKE', '%test%');
                })
                ->delete();

            return response()->json([
                'success' => true,
                'message' => "{$deletedCount} test notifications cleared",
                'deleted_count' => $deletedCount
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Test endpoint - untuk debugging
     */
    public function test(Request $request)
    {
        $user = Auth::guard('web')->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        // Test query langsung ke database
        $dbNotifications = \Illuminate\Support\Facades\DB::table('notifications')
            ->where('notifiable_type', 'App\Models\User')
            ->where('notifiable_id', $user->id)
            ->get();

        $eloquentNotifications = $user->notifications()->get();

        return response()->json([
            'success' => true,
            'message' => 'Notification API test successful',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email
            ],
            'database' => [
                'direct_query_count' => $dbNotifications->count(),
                'notifications' => $dbNotifications->map(function($n) {
                    $data = $n->data;
                    if (is_string($data)) {
                        $data = json_decode($data, true);
                    }
                    return [
                        'id' => $n->id,
                        'type' => $n->type,
                        'data' => $data,
                        'data_preview' => is_string($n->data) ? substr($n->data, 0, 100) . '...' : 'Array',
                        'read_at' => $n->read_at,
                        'created_at' => $n->created_at
                    ];
                })
            ],
            'eloquent' => [
                'notifications_count' => $eloquentNotifications->count(),
                'unread_count' => $user->unreadNotifications()->count(),
                'notifications' => $eloquentNotifications->map(function($n) {
                    $data = $n->data;
                    if (is_string($data)) {
                        $data = json_decode($data, true);
                    }
                    return [
                        'id' => $n->id,
                        'type' => $n->type,
                        'data_structure' => gettype($n->data),
                        'data' => $data,
                        'has_title' => isset($data['title']),
                        'has_message' => isset($data['message']),
                        'has_type' => isset($data['type']),
                        'has_tugas' => isset($data['tugas']),
                        'has_kelas' => isset($data['kelas']),
                        'keys' => is_array($data) ? array_keys($data) : []
                    ];
                })
            ]
        ]);
    }

    /**
     * Get notifications with filter
     */
    public function getFiltered(Request $request)
    {
        $user = Auth::guard('web')->user();
        
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        $query = $user->notifications()->orderBy('created_at', 'desc');
        
        // Filter by type
        if ($request->has('type') && $request->type !== 'all') {
            $query->where('data', 'LIKE', '%"type":"' . $request->type . '"%')
                  ->orWhere('data', 'LIKE', '%"type": "' . $request->type . '"%');
        }
        
        // Filter by read status
        if ($request->has('read_status') && $request->read_status !== 'all') {
            if ($request->read_status === 'read') {
                $query->whereNotNull('read_at');
            } elseif ($request->read_status === 'unread') {
                $query->whereNull('read_at');
            }
        }

        $notifications = $query->take(50)->get()
            ->map(function($notification) {
                $data = $notification->data;
                if (is_string($data)) {
                    try {
                        $data = json_decode($data, true);
                    } catch (\Exception $e) {
                        $data = ['error' => 'Invalid JSON'];
                    }
                }

                $formatted = $this->formatNotification($data, $notification);

                return [
                    'id' => $notification->id,
                    'type' => $formatted['type'],
                    'data' => $formatted,
                    'read_at' => $notification->read_at,
                    'created_at' => $notification->created_at->format('Y-m-d H:i:s'),
                    'created_at_human' => $notification->created_at->diffForHumans(),
                ];
            });

        $unreadCount = $user->unreadNotifications()->count();

        return response()->json([
            'success' => true,
            'notifications' => $notifications,
            'unread_count' => $unreadCount,
            'total_count' => $notifications->count(),
            'filters' => [
                'type' => $request->type ?? 'all',
                'read_status' => $request->read_status ?? 'all'
            ]
        ]);
    }
}