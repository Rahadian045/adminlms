<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AdminAccountController extends Controller
{
    public function index()
    {
        $admins = DB::table('admin')->get();
        return response()->json([
            'success' => true,
            'data' => $admins
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:admin,email',
            'password' => 'required|min:6',
        ]);

        $id = DB::table('admin')->insertGetId([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'prodi' => 'Teknik Informatika', // Default prodi
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Admin created',
            'id' => $id
        ]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:admin,email,' . $id . ',id_admin',
        ]);

        $data = [
            'name' => $request->name,
            'email' => $request->email,
            'updated_at' => now(),
        ];

        if ($request->has('password') && !empty($request->password)) {
            $data['password'] = Hash::make($request->password);
        }

        DB::table('admin')->where('id_admin', $id)->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Admin updated'
        ]);
    }

    public function destroy($id)
    {
        DB::table('admin')->where('id_admin', $id)->delete();
        return response()->json([
            'success' => true,
            'message' => 'Admin deleted'
        ]);
    }
}
