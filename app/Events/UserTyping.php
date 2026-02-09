<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class UserTyping implements ShouldBroadcast
{
    use Dispatchable, SerializesModels;

    public $user;
    public $kodeMatkul;

    public function __construct($user, $kodeMatkul)
    {
        $this->user = [
            'id'   => $user->id,
            'name' => $user->name,
        ];

        $this->kodeMatkul = $kodeMatkul;
    }

    public function broadcastOn()
    {
        return new Channel('chat.' . $this->kodeMatkul);
    }

    public function broadcastAs()
    {
        return 'typing';
    }
}
