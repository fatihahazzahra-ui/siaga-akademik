<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserRole
{
    /**
     * Memastikan pengguna terautentikasi dan memiliki salah satu role yang diizinkan.
     * Mendukung nama role versi database (dosen_wali, orang_tua) maupun tampilan (dosen, orangtua).
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        $userFrontendRole = $user->frontendRole();
        $allowedFrontendRoles = array_map(
            static fn (string $role): string => User::toFrontendRole($role),
            $roles
        );

        if (! in_array($userFrontendRole, $allowedFrontendRoles, true)) {
            return response()->json([
                'message' => 'Anda tidak memiliki hak akses untuk fitur ini.',
            ], 403);
        }

        return $next($request);
    }
}
