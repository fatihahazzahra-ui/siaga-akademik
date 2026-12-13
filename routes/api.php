<?php

use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminMasterController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EarlyWarningController;
use App\Http\Controllers\Api\LecturerProgressController;
use App\Http\Controllers\Api\LecturerStudentController;
use App\Http\Controllers\Api\MentoringController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ParentConsentController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\StudentAcademicController;
use App\Http\Controllers\Api\StudentIssueController;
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

    // Notifikasi milik user login (semua role)
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

    // Akademik: Dashboard/Monitoring Mahasiswa dan Riwayat Akademik Orang Tua.
    // Untuk orang tua, data dibatasi sesuai persetujuan akses yang diberikan mahasiswa.
    Route::middleware('role:mahasiswa,orangtua')->prefix('academic')->group(function () {
        Route::get('/semesters', [StudentAcademicController::class, 'semesters']);
        Route::get('/courses', [StudentAcademicController::class, 'courses']);
        Route::get('/assignments', [StudentAcademicController::class, 'assignments']);
    });

    // Monitoring Mahasiswa Bimbingan (role dosen & admin)
    Route::middleware('role:dosen,admin')->get('/lecturer/students', [LecturerStudentController::class, 'index']);

    // Profil (semua role)
    Route::put('/profile', [ProfileController::class, 'update']);

    // Laporan Kendala
    Route::middleware('role:mahasiswa')->group(function () {
        Route::get('/issue-categories', [StudentIssueController::class, 'categories']);
        Route::get('/issues/me', [StudentIssueController::class, 'myIssues']);
        Route::post('/issues', [StudentIssueController::class, 'store']);
    });
    Route::middleware('role:dosen,admin')->group(function () {
        Route::get('/issues', [StudentIssueController::class, 'index']);
        Route::patch('/issues/{id}', [StudentIssueController::class, 'updateStatus']);
    });

    // Pendampingan
    Route::prefix('mentoring')->group(function () {
        Route::middleware('role:mahasiswa')->group(function () {
            Route::get('/advisor', [MentoringController::class, 'advisor']);
            Route::get('/schedules', [MentoringController::class, 'studentSchedules']);
            Route::post('/schedules', [MentoringController::class, 'storeStudentSchedule']);
            Route::delete('/schedules/{id}', [MentoringController::class, 'cancelStudentSchedule']);
            Route::get('/history', [MentoringController::class, 'studentHistory']);
        });
        Route::middleware('role:dosen,admin')->get('/lecturer-schedules', [MentoringController::class, 'lecturerSchedules']);
        Route::middleware('role:dosen')->group(function () {
            Route::post('/lecturer-schedules', [MentoringController::class, 'storeLecturerSchedule']);
            Route::patch('/lecturer-schedules/{id}/confirm', [MentoringController::class, 'confirmSchedule']);
            Route::patch('/lecturer-schedules/{id}/complete', [MentoringController::class, 'completeSchedule']);
            Route::post('/lecturer-schedules/{id}/notes', [MentoringController::class, 'saveNotes']);
        });
    });

    // Early Warning
    Route::middleware('role:mahasiswa')->get('/early-warnings/me', [EarlyWarningController::class, 'mine']);
    Route::middleware('role:dosen,admin')->group(function () {
        Route::get('/early-warnings', [EarlyWarningController::class, 'index']);
        Route::patch('/early-warnings/{id}', [EarlyWarningController::class, 'updateStatus']);
        Route::get('/lecturer/progress', [LecturerProgressController::class, 'index']);
    });

    // Persetujuan akses orang tua (diatur oleh mahasiswa)
    Route::middleware('role:mahasiswa')->group(function () {
        Route::get('/parent-consents', [ParentConsentController::class, 'index']);
        Route::put('/parent-consents', [ParentConsentController::class, 'update']);
    });

    // Admin: dashboard & master data
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', AdminDashboardController::class);

        Route::get('/students', [AdminMasterController::class, 'studentsIndex']);
        Route::post('/students', [AdminMasterController::class, 'studentsStore']);
        Route::put('/students/{key}', [AdminMasterController::class, 'studentsUpdate']);
        Route::delete('/students/{key}', [AdminMasterController::class, 'studentsDestroy']);

        Route::get('/lecturers', [AdminMasterController::class, 'lecturersIndex']);
        Route::post('/lecturers', [AdminMasterController::class, 'lecturersStore']);
        Route::put('/lecturers/{key}', [AdminMasterController::class, 'lecturersUpdate']);
        Route::delete('/lecturers/{key}', [AdminMasterController::class, 'lecturersDestroy']);

        Route::get('/parents', [AdminMasterController::class, 'parentsIndex']);
        Route::post('/parents', [AdminMasterController::class, 'parentsStore']);
        Route::put('/parents/{key}', [AdminMasterController::class, 'parentsUpdate']);
        Route::delete('/parents/{key}', [AdminMasterController::class, 'parentsDestroy']);

        Route::get('/semesters', [AdminMasterController::class, 'semestersIndex']);
        Route::post('/semesters', [AdminMasterController::class, 'semestersStore']);
        Route::put('/semesters/{key}', [AdminMasterController::class, 'semestersUpdate']);
        Route::delete('/semesters/{key}', [AdminMasterController::class, 'semestersDestroy']);

        Route::get('/courses', [AdminMasterController::class, 'coursesIndex']);
        Route::post('/courses', [AdminMasterController::class, 'coursesStore']);
        Route::put('/courses/{key}', [AdminMasterController::class, 'coursesUpdate']);
        Route::delete('/courses/{key}', [AdminMasterController::class, 'coursesDestroy']);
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
