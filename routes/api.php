<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Autentikasi SPA berbasis cookie (Laravel Sanctum)
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Kompatibilitas endpoint bawaan Laravel
    Route::get('/user', function (Request $request) {
        return response()->json($request->user()->toFrontendAuthArray());
    });

    // Pembatas akses per role (admin, mahasiswa, dosen, orangtua)
    Route::middleware('role:mahasiswa')->prefix('student')->group(function () {
        Route::get('/access-check', fn (Request $request) => response()->json([
            'ok' => true,
            'role' => $request->user()->frontendRole(),
        ]));
    });

    Route::middleware('role:dosen')->prefix('lecturer')->group(function () {
        Route::get('/access-check', fn (Request $request) => response()->json([
            'ok' => true,
            'role' => $request->user()->frontendRole(),
        ]));
    });

    Route::middleware('role:orangtua')->prefix('parent')->group(function () {
        Route::get('/access-check', fn (Request $request) => response()->json([
            'ok' => true,
            'role' => $request->user()->frontendRole(),
        ]));
    });

    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/access-check', fn (Request $request) => response()->json([
            'ok' => true,
            'role' => $request->user()->frontendRole(),
        ]));
    });
});
