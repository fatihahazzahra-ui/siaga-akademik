<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ParentAccessConsent;
use App\Models\StudentProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Persetujuan akses orang tua (diatur oleh mahasiswa).
 * Setiap item tampilan dipetakan ke satu nilai "cakupan_data" pada tabel parent_access_consents.
 * Hanya item yang memiliki cakupan di database yang ditampilkan pada mode "api".
 */
class ParentConsentController extends Controller
{
    /** id item tampilan => [cakupan database, ikon, label, deskripsi] */
    private const ITEMS = [
        'iz1' => ['ringkasan_akademik', 'chart', 'IPK & IPS', 'Menampilkan indeks prestasi semester dan kumulatif'],
        'iz2' => ['kehadiran', 'check', 'Kehadiran', 'Menampilkan persentase kehadiran tiap mata kuliah'],
        'iz3' => ['nilai', 'book', 'Daftar Nilai Mata Kuliah', 'Menampilkan nilai mata kuliah semester berjalan'],
        'iz4' => ['tugas', 'clipboard', 'Tugas & Deadline', 'Menampilkan daftar tugas dan tenggat pengumpulan'],
        'iz6' => ['laporan_kendala', 'alert', 'Laporan Kendala', 'Menampilkan laporan kendala yang Anda ajukan'],
        'iz7' => ['pendampingan', 'calendar', 'Jadwal & Catatan Pendampingan', 'Menampilkan jadwal konsultasi dan catatan dosen wali'],
    ];

    public function index(Request $request): JsonResponse
    {
        $student = $this->student($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        return response()->json(['data' => $this->items($student)]);
    }

    public function update(Request $request): JsonResponse
    {
        $student = $this->student($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        $validated = $request->validate([
            'items' => ['required', 'array'],
            'items.*.id' => ['required', 'string'],
            'items.*.allowed' => ['required', 'boolean'],
        ]);

        $parentIds = $student->studentParents()->pluck('parent_id');
        $now = now();

        foreach ($validated['items'] as $item) {
            $scope = self::ITEMS[$item['id']][0] ?? null;
            if ($scope === null) {
                continue;
            }

            foreach ($parentIds as $parentId) {
                ParentAccessConsent::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'parent_id' => $parentId,
                        'cakupan_data' => $scope,
                    ],
                    $item['allowed']
                        ? ['status' => 'disetujui', 'disetujui_at' => $now, 'dicabut_at' => null]
                        : ['status' => 'dicabut', 'dicabut_at' => $now]
                );
            }
        }

        return response()->json(['data' => $this->items($student->fresh())]);
    }

    private function student(Request $request): ?StudentProfile
    {
        return $request->user()->studentProfile()->first();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function items(StudentProfile $student): array
    {
        $parentId = $student->studentParents()->value('parent_id');

        $status = $parentId
            ? ParentAccessConsent::where('student_id', $student->id)
                ->where('parent_id', $parentId)
                ->pluck('status', 'cakupan_data')
            : collect();

        $rows = [];
        foreach (self::ITEMS as $id => [$scope, $icon, $label, $desc]) {
            $rows[] = [
                'id' => $id,
                'icon' => $icon,
                'label' => $label,
                'desc' => $desc,
                'allowed' => ($status[$scope] ?? null) === 'disetujui',
            ];
        }

        return $rows;
    }
}
