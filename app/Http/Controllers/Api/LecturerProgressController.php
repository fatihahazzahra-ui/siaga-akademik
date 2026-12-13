<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Semester;
use App\Models\StudentProfile;
use App\Services\AcademicCalculationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Grafik perkembangan mahasiswa bimbingan (PERKEMBANGAN_BIMBINGAN):
 * rata-rata IPK kumulatif serta jumlah mahasiswa aman/perlu perhatian per semester.
 */
class LecturerProgressController extends Controller
{
    private const BATAS_AMAN = 3.0;

    public function __construct(
        private readonly AcademicCalculationService $calc
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = StudentProfile::with(['academicRecords.semester', 'academicRecords.courseGrades.course']);

        if ($user->frontendRole() === 'dosen') {
            $lecturer = $user->lecturerProfile()->first();
            if (! $lecturer) {
                return response()->json(['message' => 'Profil dosen wali tidak ditemukan.'], 404);
            }
            $query->where('supervisor_lecturer_id', $lecturer->id);
        }

        $students = $query->get();

        $semesterIds = $students
            ->flatMap(static fn (StudentProfile $s) => $s->academicRecords->pluck('semester_id'))
            ->unique()
            ->values();

        $semesters = Semester::whereIn('id', $semesterIds)
            ->orderBy('tanggal_mulai')
            ->get()
            ->slice(-6)
            ->values();

        $labels = [];
        $rataIpk = [];
        $aman = [];
        $perhatian = [];

        foreach ($semesters as $semester) {
            $ipks = [];

            foreach ($students as $student) {
                $grades = $student->academicRecords
                    ->filter(static fn ($record): bool => $record->semester !== null
                        && $record->semester->tanggal_mulai <= $semester->tanggal_mulai)
                    ->flatMap(static fn ($record) => $record->courseGrades);

                $ipk = $this->calc->calculateIpFromGrades($grades);
                if ($ipk !== null) {
                    $ipks[] = $ipk;
                }
            }

            if ($ipks === []) {
                continue;
            }

            $labels[] = $this->label($semester);
            $rataIpk[] = round(array_sum($ipks) / count($ipks), 2);
            $aman[] = count(array_filter($ipks, static fn (float $v): bool => $v >= self::BATAS_AMAN));
            $perhatian[] = count(array_filter($ipks, static fn (float $v): bool => $v < self::BATAS_AMAN));
        }

        return response()->json([
            'data' => [
                'labels' => $labels,
                'rataIPK' => $rataIpk,
                'aman' => $aman,
                'perhatian' => $perhatian,
            ],
        ]);
    }

    private function label(Semester $semester): string
    {
        $tahun = substr((string) $semester->tahun_ajaran, 0, 4);

        return $tahun . '/' . ($semester->ganjil_genap === 'Ganjil' ? '1' : '2');
    }
}
