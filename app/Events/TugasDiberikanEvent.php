<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TugasDiberikanEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $data;
    public $kelasId;

    public function __construct($data, $kelasId)
    {
        $this->data = $data;
        $this->kelasId = $kelasId;
    }

    public function broadcastOn()
    {
        // Broadcast ke channel khusus kelas
        return new PrivateChannel('kelas.' . $this->kelasId . '.tugas');
    }

    public function broadcastAs()
    {
        return 'tugas.diberikan';
    }

    public function broadcastWith()
    {
        return [
            'data' => $this->data,
            'timestamp' => now()->toISOString()
        ];
    }
}