<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\EarlyWarning;
use App\Models\MentoringSession;
use App\Models\Notification;
use App\Models\StudentIssue;
use App\Models\User;
use App\Support\IndonesianDate;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

/**
 * Data Dashboard Admin: aktivitas sistem, aktivitas terbaru, dan statistik pengguna.
 */
class AdminDashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'data' => [
                'aktivitasSistem' => $this->aktivitasSistem(),
                'aktivitasTerbaru' => $this->aktivitasTerbaru(),
                'statistikPengguna' => $this->statistikPengguna(),
            ],
        ]);
    }

    /**
     * Jumlah aktivitas (laporan, pendampingan, peringatan, notifikasi) per hari selama 7 hari terakhir.
     *
     * @return array<int, int>
     */
    private function aktivitasSistem(): array
    {
        $values = [];

        for ($i = 6; $i >= 0; $i--) {
            $day = Carbon::today()->subDays($i);
            $range = [$day->copy()->startOfDay(), $day->copy()->endOfDay()];

            $values[] = StudentIssue::whereBetween('created_at', $range)->count()
                + MentoringSession::whereBetween('created_at', $range)->count()
                + EarlyWarning::whereBetween('created_at', $range)->count()
                + Notification::whereBetween('created_at', $range)->count();
        }

        return $values;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function aktivitasTerbaru(): array
    {
        $items = collect();

        StudentIssue::with('student.user')->latest()->limit(5)->get()->each(function (StudentIssue $i) use ($items): void {
            $items->push([
                'at' => $i->created_at,
                'icon' => 'doc',
                'color' => 'gold',
                'title' => 'Laporan kendala baru',
                'desc' => ($i->student?->user?->name ?? 'Mahasiswa') . ' melaporkan: ' . $i->judul . '.',
            ]);
        });

        MentoringSession::with('student.user')->latest()->limit(5)->get()->each(function (MentoringSession $s) use ($items): void {
            $items->push([
                'at' => $s->created_at,
                'icon' => 'user',
                'color' => 'green',
                'title' => 'Jadwal pendampingan',
                'desc' => ($s->student?->user?->name ?? 'Mahasiswa') . ' memiliki jadwal pendampingan.',
            ]);
        });

        EarlyWarning::with('student.user')->latest()->limit(5)->get()->each(function (EarlyWarning $w) use ($items): void {
            $items->push([
                'at' => $w->created_at,
                'icon' => 'db',
                'color' => 'blue',
                'title' => 'Peringatan dini baru',
                'desc' => ($w->student?->user?->name ?? 'Mahasiswa') . ' masuk daftar peringatan dini.',
            ]);
        });

        return $items
            ->sortByDesc('at')
            ->take(5)
            ->values()
            ->map(static fn (array $row, int $index): array => [
                'id' => 'act' . ($index + 1),
                'icon' => $row['icon'],
                'color' => $row['color'],
                'title' => $row['title'],
                'desc' => $row['desc'],
                'time' => $row['at'] ? $row['at']->copy()->locale('id')->diffForHumans() : '-',
            ])
            ->all();
    }

    /**
     * Pertumbuhan jumlah pengguna per role selama 6 bulan terakhir (kumulatif).
     *
     * @return array<string, array<int, int|string>>
     */
    private function statistikPengguna(): array
    {
        $labels = [];
        $mahasiswa = [];
        $dosen = [];
        $orangTua = [];

        for ($i = 5; $i >= 0; $i--) {
            $month = Carbon::today()->startOfMonth()->subMonths($i);
            $end = $month->copy()->endOfMonth();

            $labels[] = IndonesianDate::BULAN[$month->month] ?? $month->format('M');
            $mahasiswa[] = User::where('role', 'mahasiswa')->where('created_at', '<=', $end)->count();
            $dosen[] = User::where('role', 'dosen_wali')->where('created_at', '<=', $end)->count();
            $orangTua[] = User::where('role', 'orang_tua')->where('created_at', '<=', $end)->count();
        }

        return [
            'labels' => $labels,
            'mahasiswa' => $mahasiswa,
            'dosen' => $dosen,
            'orangTua' => $orangTua,
        ];
    }
}
