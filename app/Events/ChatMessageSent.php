<?php

namespace App\Events;

use App\Models\ChatMessage;
use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;

class ChatMessageSent implements ShouldBroadcast
{
    use SerializesModels;

    public $chat;

    public function __construct(ChatMessage $chat)
    {
        // 🔥 LOAD USER + FOTO SEKALI SAJA
        $this->chat = $chat->load('user:id,name,foto');
    }

    public function broadcastOn()
    {
        return [
            new Channel('chat.' . $this->chat->kode_matkul),
            new Channel('chat.global'),
        ];
    }

    public function broadcastAs()
    {
        return 'chat-message';
    }
}
