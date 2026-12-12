<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SupervisedStudentResource;
use App\Models\AcademicRecord;
use App\Models\StudentProfile;
use App\Services\AcademicCalculationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class LecturerStudentController extends Controller
{
    public function __construct(
        private readonly AcademicCalculationService $calc
    ) {
    }

    public function index(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $user = $request->user();
        $query = StudentProfile::with([
            'user',
            'academicRecords.semester',
            'academicRecords.courseGrades.course',
            'attendanceRecords',
            'earlyWarnings.warningRule',
        ]);

        if ($user->frontendRole() === 'dosen') {
            $lecturer = $user->lecturerProfile()->first();
            if (! $lecturer) {
                return response()->json(['message' => 'Profil dosen wali tidak ditemukan.'], 404);
            }
            $query->where('supervisor_lecturer_id', $lecturer->id);
        }

        $students = $query->orderBy('nim')->get();

        foreach ($students as $student) {
            $ipk = $this->calc->calculateStudentIpkFromLoadedRecords($student);

            $records = $student->academicRecords
                ->sortByDesc(static fn (AcademicRecord $r): string => $r->semester?->tanggal_mulai?->format('Y-m-d') ?? '0000-01-01')
                ->values();

            $activeRecord = $records->firstWhere('status', 'berjalan');
            $latestCompleted = $records->firstWhere('status', 'selesai');
            $sksTempuh = (int) ($activeRecord?->sks_diambil ?? $latestCompleted?->sks_diambil ?? 0);

            $student->setAttribute('computed_ipk', $ipk);
            $student->setAttribute('computed_sks_tempuh', $sksTempuh);
            $student->setAttribute('computed_sks_total', max($sksTempuh, 24));
            $student->setAttribute('computed_kehadiran', $this->calc->calculateAttendancePercentage($student));
            $student->setAttribute('computed_status', $this->calc->resolveStudentStatus($student, $ipk));
        }

        return SupervisedStudentResource::collection($students);
    }
}
