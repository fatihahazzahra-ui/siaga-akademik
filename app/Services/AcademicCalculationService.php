<?php

namespace App\Services;

use App\Models\AcademicRecord;
use App\Models\StudentProfile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AcademicCalculationService
{
    /**
     * Hitung IPS/IPK dari kumpulan CourseGrade menggunakan rumus berbobot SKS:
     * SUM(bobot_nilai * sks) / SUM(sks) untuk mata kuliah yang sudah bernilai.
     *
     * @param  Collection<int, \App\Models\CourseGrade>  $grades
     */
    public function calculateIpFromGrades(Collection $grades): ?float
    {
        $graded = $grades->filter(
            static fn ($grade): bool => $grade->bobot_nilai !== null
                && $grade->course !== null
                && (int) $grade->course->sks > 0
        );

        if ($graded->isEmpty()) {
            return null;
        }

        $totalSks = (int) $graded->sum(static fn ($grade): int => (int) $grade->course->sks);
        if ($totalSks <= 0) {
            return null;
        }

        $totalWeighted = (float) $graded->sum(
            static fn ($grade): float => (float) $grade->bobot_nilai * (int) $grade->course->sks
        );

        return round($totalWeighted / $totalSks, 2);
    }

    /**
     * Hitung IPK kumulatif mahasiswa langsung dari nilai mata kuliah (bukan kolom tersimpan).
     */
    public function calculateStudentIpk(StudentProfile $student): float
    {
        $row = DB::table('course_grades as cg')
            ->join('courses as c', 'c.id', '=', 'cg.course_id')
            ->join('academic_records as ar', 'ar.id', '=', 'cg.academic_record_id')
            ->where('ar.student_id', $student->id)
            ->whereNotNull('cg.bobot_nilai')
            ->selectRaw('SUM(cg.bobot_nilai * c.sks) as total_bobot, SUM(c.sks) as total_sks')
            ->first();

        if (! $row || ! $row->total_sks || (float) $row->total_sks <= 0) {
            return 0.0;
        }

        return round((float) $row->total_bobot / (float) $row->total_sks, 2);
    }

    /**
     * Hitung IPK kumulatif dari relasi academicRecords yang sudah di-eager-load.
     */
    public function calculateStudentIpkFromLoadedRecords(StudentProfile $student): float
    {
        $allGrades = $student->academicRecords->flatMap(
            static fn (AcademicRecord $record): Collection => $record->courseGrades
        );

        return $this->calculateIpFromGrades($allGrades) ?? 0.0;
    }

    /**
     * Bangun riwayat semester terurut kronologis beserta IPS dan IPK kumulatif per semester.
     *
     * @return Collection<int, AcademicRecord>
     */
    public function buildSemesterHistory(StudentProfile $student): Collection
    {
        $records = $student->academicRecords()
            ->with(['semester', 'courseGrades.course'])
            ->get()
            ->sortBy(static fn (AcademicRecord $record): string => $record->semester?->tanggal_mulai?->format('Y-m-d') ?? '9999-12-31')
            ->values();

        $cumWeighted = 0.0;
        $cumSks = 0;

        foreach ($records as $record) {
            $graded = $record->courseGrades->filter(
                static fn ($grade): bool => $grade->bobot_nilai !== null
                    && $grade->course !== null
                    && (int) $grade->course->sks > 0
            );

            $semSks = (int) $graded->sum(static fn ($grade): int => (int) $grade->course->sks);
            $semWeighted = (float) $graded->sum(
                static fn ($grade): float => (float) $grade->bobot_nilai * (int) $grade->course->sks
            );

            $record->setAttribute('computed_ips', $semSks > 0 ? round($semWeighted / $semSks, 2) : null);

            $cumWeighted += $semWeighted;
            $cumSks += $semSks;

            $record->setAttribute('computed_ipk', $cumSks > 0 ? round($cumWeighted / $cumSks, 2) : 0.0);
        }

        return $records;
    }

    /**
     * Hitung persentase kehadiran mahasiswa (keseluruhan atau per mata kuliah & semester).
     */
    public function calculateAttendancePercentage(
        StudentProfile $student,
        ?int $courseId = null,
        ?int $semesterId = null
    ): int {
        if ($student->relationLoaded('attendanceRecords')) {
            $filtered = $student->attendanceRecords->filter(function ($item) use ($courseId, $semesterId): bool {
                if ($courseId !== null && (int) $item->course_id !== $courseId) {
                    return false;
                }
                if ($semesterId !== null && (int) $item->semester_id !== $semesterId) {
                    return false;
                }
                return true;
            });

            $total = $filtered->count();
            if ($total === 0) {
                return 96;
            }
            $present = $filtered->where('status_kehadiran', 'hadir')->count();

            return (int) round(($present / $total) * 100);
        }

        $query = $student->attendanceRecords();
        if ($courseId !== null) {
            $query->where('course_id', $courseId);
        }
        if ($semesterId !== null) {
            $query->where('semester_id', $semesterId);
        }

        $total = $query->count();
        if ($total === 0) {
            return 96;
        }

        $present = (clone $query)->where('status_kehadiran', 'hadir')->count();

        return (int) round(($present / $total) * 100);
    }

    /**
     * Tentukan status akademik mahasiswa (Aman / Perlu Perhatian / Kritis).
     */
    public function resolveStudentStatus(StudentProfile $student, ?float $ipk = null): string
    {
        $activeWarnings = $student->relationLoaded('earlyWarnings')
            ? $student->earlyWarnings->where('status', '!=', 'selesai')
            : $student->earlyWarnings()->with('warningRule')->where('status', '!=', 'selesai')->get();

        if ($activeWarnings->isEmpty()) {
            return 'Aman';
        }

        $hasCritical = $activeWarnings->contains(function ($warning) use ($ipk): bool {
            $priority = $warning->warningRule?->tingkat_prioritas;
            if ($priority === 'kritis') {
                return true;
            }

            return $priority === 'tinggi' && $ipk !== null && $ipk < 3.0;
        });

        return $hasCritical ? 'Kritis' : 'Perlu Perhatian';
    }
}
