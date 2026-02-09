<?php

namespace App\Http\Controllers;

use App\Models\ChatMessage;
use App\Events\ChatMessageSent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ChatController extends Controller
{
    public function index($kodeMatkul)
    {
        return ChatMessage::with('user')
            ->where('kode_matkul', $kodeMatkul)
            ->orderBy('created_at')
            ->get();
    }

    public function send(Request $request)
    {
        $request->validate([
            'kode_matkul' => 'required',
            'message' => 'required|string',
        ]);

        $chat = ChatMessage::create([
            'user_id' => Auth::id(),
            'kode_matkul' => $request->kode_matkul,
            'message' => $request->message,
        ]);

        broadcast(new ChatMessageSent($chat))->toOthers();

        return response()->json(['status' => 'ok']);
    }
}
