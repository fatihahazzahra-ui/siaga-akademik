<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AcademicSemesterResource;
use App\Http\Resources\CourseGradeResource;
use App\Http\Resources\StudentAssignmentResource;
use App\Models\AcademicRecord;
use App\Models\Assignment;
use App\Models\ParentAccessConsent;
use App\Models\Semester;
use App\Models\StudentProfile;
use App\Services\AcademicCalculationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class StudentAcademicController extends Controller
{
    public function __construct(
        private readonly AcademicCalculationService $calc
    ) {
    }

    public function semesters(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        if ($this->parentBlocked($request, $student, 'ringkasan_akademik')) {
            return response()->json(['data' => []]);
        }

        $records = $this->calc->buildSemesterHistory($student);

        return AcademicSemesterResource::collection($records);
    }

    public function courses(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        if ($this->parentBlocked($request, $student, 'nilai')) {
            return response()->json(['data' => []]);
        }

        $semesterQuery = $request->query('semester');
        $record = $this->resolveAcademicRecord($student, is_string($semesterQuery) ? $semesterQuery : null);

        if (! $record) {
            return CourseGradeResource::collection(collect());
        }

        $student->load('attendanceRecords');

        $courseIds = $record->courseGrades->pluck('course_id')->filter()->values();
        $assignmentCreators = Assignment::with('creator')
            ->where('semester_id', $record->semester_id)
            ->whereIn('course_id', $courseIds)
            ->get()
            ->keyBy('course_id');

        $advisorName = $student->supervisorLecturer?->user?->name ?? 'Tim Dosen';

        $grades = $record->courseGrades->sortBy(
            static fn ($grade): string => $grade->course?->kode ?? ''
        )->values();

        foreach ($grades as $grade) {
            $grade->setAttribute(
                'computed_kehadiran',
                $this->calc->calculateAttendancePercentage($student, (int) $grade->course_id, (int) $record->semester_id)
            );
            $creatorName = $assignmentCreators->get($grade->course_id)?->creator?->name;
            $grade->setAttribute('computed_dosen', $creatorName ?? $advisorName);
        }

        return CourseGradeResource::collection($grades);
    }

    public function assignments(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        if ($this->parentBlocked($request, $student, 'tugas')) {
            return response()->json(['data' => []]);
        }

        $semesterQuery = $request->query('semester');
        $record = $this->resolveAcademicRecord($student, is_string($semesterQuery) ? $semesterQuery : null);

        $targetSemesterId = $record?->semester_id;
        if (! $targetSemesterId && is_string($semesterQuery) && trim($semesterQuery) !== '') {
            $targetSemesterId = $this->findSemesterByLabel($semesterQuery)?->id;
            if (! $targetSemesterId) {
                return StudentAssignmentResource::collection(collect());
            }
        }

        if (! $targetSemesterId) {
            $targetSemesterId = Semester::where('is_aktif', true)->value('id');
        }

        $enrolledCourseIds = $record
            ? $record->courseGrades->pluck('course_id')->filter()->values()
            : collect();

        $query = Assignment::with([
            'course',
            'submissions' => static fn ($q) => $q->where('student_id', $student->id),
        ]);

        if ($targetSemesterId) {
            $query->where('semester_id', $targetSemesterId);
        }

        $query->where(function ($subQuery) use ($student, $enrolledCourseIds): void {
            $subQuery->whereHas('submissions', static fn ($q) => $q->where('student_id', $student->id));
            if ($enrolledCourseIds->isNotEmpty()) {
                $subQuery->orWhereIn('course_id', $enrolledCourseIds);
            }
        });

        $assignments = $query->orderBy('deadline')->get();

        return StudentAssignmentResource::collection($assignments);
    }

    private function resolveStudentProfile(Request $request): ?StudentProfile
    {
        $user = $request->user();

        // Orang tua melihat data anak yang terhubung dengannya.
        if ($user?->frontendRole() === 'orangtua') {
            return $user->parentProfile()->first()
                ?->students()
                ->with(['supervisorLecturer.user'])
                ->first();
        }

        return $user
            ?->studentProfile()
            ->with(['supervisorLecturer.user'])
            ->first();
    }

    /**
     * Orang tua hanya boleh melihat cakupan data yang disetujui mahasiswa.
     */
    private function parentBlocked(Request $request, StudentProfile $student, string $scope): bool
    {
        $user = $request->user();
        if ($user?->frontendRole() !== 'orangtua') {
            return false;
        }

        $parent = $user->parentProfile()->first();
        if (! $parent) {
            return true;
        }

        return ! ParentAccessConsent::where('student_id', $student->id)
            ->where('parent_id', $parent->id)
            ->where('cakupan_data', $scope)
            ->where('status', 'disetujui')
            ->exists();
    }

    private function resolveAcademicRecord(StudentProfile $student, ?string $semesterLabel): ?AcademicRecord
    {
        $records = $student->academicRecords()
            ->with(['semester', 'courseGrades.course'])
            ->get()
            ->sortByDesc(static fn (AcademicRecord $r): string => $r->semester?->tanggal_mulai?->format('Y-m-d') ?? '0000-01-01')
            ->values();

        if ($records->isEmpty()) {
            return null;
        }

        if ($semesterLabel !== null && trim($semesterLabel) !== '') {
            $needle = strtolower(trim($semesterLabel));

            return $records->first(function (AcademicRecord $record) use ($needle): bool {
                if (! $record->semester) {
                    return false;
                }
                $fmt1 = strtolower("{$record->semester->tahun_ajaran} {$record->semester->ganjil_genap}");
                $fmt2 = strtolower("{$record->semester->ganjil_genap} {$record->semester->tahun_ajaran}");

                return $fmt1 === $needle || $fmt2 === $needle;
            });
        }

        return $records->firstWhere('status', 'berjalan') ?? $records->first();
    }

    private function findSemesterByLabel(string $label): ?Semester
    {
        $needle = strtolower(trim($label));

        return Semester::all()->first(function (Semester $semester) use ($needle): bool {
            $fmt1 = strtolower("{$semester->tahun_ajaran} {$semester->ganjil_genap}");
            $fmt2 = strtolower("{$semester->ganjil_genap} {$semester->tahun_ajaran}");

            return $fmt1 === $needle || $fmt2 === $needle;
        });
    }
}
