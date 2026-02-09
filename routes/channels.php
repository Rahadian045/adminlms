<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('chat.{kodeMatkul}', function ($user, $kodeMatkul) {
    return [
        'id'   => $user->id,
        'name' => $user->name,
    ];
});

