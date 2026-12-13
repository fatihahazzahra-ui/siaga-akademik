<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Pembaruan profil milik pengguna yang sedang login (nama, email, telepon).
 */
class ProfileController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
        ]);

        $user->fill(array_intersect_key($validated, array_flip(['name', 'email'])))->save();

        if (array_key_exists('phone', $validated)) {
            $phone = in_array($validated['phone'], [null, '', '-'], true) ? null : $validated['phone'];

            $profile = match ($user->frontendRole()) {
                'mahasiswa' => $user->studentProfile()->first(),
                'dosen' => $user->lecturerProfile()->first(),
                'orangtua' => $user->parentProfile()->first(),
                default => null,
            };

            if ($profile) {
                $profile->telepon = $phone;
                $profile->save();
            }
        }

        return response()->json(['user' => $user->fresh()->toFrontendAuthArray()]);
    }
}
