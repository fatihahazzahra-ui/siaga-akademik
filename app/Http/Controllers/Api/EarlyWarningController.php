<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EarlyWarning;
use App\Support\IndonesianDate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Early Warning: peringatan dini akademik.
 * Bentuk data disamakan dengan EARLY_WARNING_LIST (dosen/admin) dan EARLY_WARNING_MAHASISWA (mahasiswa).
 */
class EarlyWarningController extends Controller
{
    private const KATEGORI = [
        'ips_turun' => 'IPS Turun',
        'ipk_turun' => 'IPK Turun',
        'kehadiran_dibawah_batas' => 'Kehadiran Rendah',
        'tugas_belum_dikumpulkan' => 'Tugas Belum Dikumpulkan',
        'sks_terlambat' => 'SKS Terlambat',
        'laporan_kendala' => 'Laporan Kendala',
    ];

    private const PRIORITAS = [
        'rendah' => 'Rendah',
        'sedang' => 'Sedang',
        'tinggi' => 'Tinggi',
        'kritis' => 'Tinggi',
    ];

    /** Status tampilan dosen/admin <- status database. */
    private const STATUS_DOSEN = [
        'baru' => 'Belum Ditindaklanjuti',
        'dilihat' => 'Belum Ditindaklanjuti',
        'ditindaklanjuti' => 'Diproses',
        'selesai' => 'Selesai',
    ];

    /** Status tampilan mahasiswa <- status database. */
    private const STATUS_MAHASISWA = [
        'baru' => 'Dipantau',
        'dilihat' => 'Dipantau',
        'ditindaklanjuti' => 'Diproses',
        'selesai' => 'Selesai',
    ];

    /** Status database <- status tampilan. */
    private const STATUS_KE_DB = [
        'Belum Ditindaklanjuti' => 'baru',
        'Diproses' => 'ditindaklanjuti',
        'Selesai' => 'selesai',
    ];

    private const REKOMENDASI = [
        'ips_turun' => [
            'Jadwalkan konsultasi dengan dosen wali untuk mengevaluasi penyebab penurunan IPS.',
            'Atur ulang manajemen waktu dan beban belajar semester berikutnya.',
        ],
        'ipk_turun' => [
            'Jadwalkan konsultasi segera dengan dosen wali.',
            'Evaluasi ulang beban SKS semester depan dan ikuti program pendampingan belajar.',
        ],
        'kehadiran_dibawah_batas' => [
            'Hadir pada seluruh pertemuan tersisa.',
            'Konsultasi dengan dosen wali.',
            'Manfaatkan kelas pengganti bila tersedia.',
        ],
        'tugas_belum_dikumpulkan' => [
            'Selesaikan tugas yang tertunda secepatnya.',
            'Minta perpanjangan waktu kepada dosen pengampu bila ada kendala.',
        ],
        'sks_terlambat' => [
            'Susun rencana studi untuk mengejar target SKS kumulatif.',
            'Konsultasikan pengambilan mata kuliah semester depan dengan dosen wali.',
        ],
        'laporan_kendala' => [
            'Tindak lanjuti laporan kendala yang masih terbuka.',
            'Jadwalkan pendampingan untuk membahas solusinya.',
        ],
    ];

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = EarlyWarning::with(['warningRule', 'student.user']);

        if ($user->frontendRole() === 'dosen') {
            $lecturer = $user->lecturerProfile()->first();
            if (! $lecturer) {
                return response()->json(['message' => 'Profil dosen wali tidak ditemukan.'], 404);
            }
            $query->where('lecturer_id', $lecturer->id);
        }

        $rows = $query->orderByDesc('created_at')->orderByDesc('id')->get()
            ->map(fn (EarlyWarning $w): array => $this->toLecturerRow($w))
            ->values();

        return response()->json(['data' => $rows]);
    }

    public function mine(Request $request): JsonResponse
    {
        $student = $request->user()->studentProfile()->first();
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        $rows = EarlyWarning::with('warningRule')
            ->where('student_id', $student->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (EarlyWarning $w): array => $this->toStudentRow($w))
            ->values();

        return response()->json(['data' => $rows]);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string'],
        ]);

        $dbStatus = self::STATUS_KE_DB[$validated['status']] ?? null;
        if (! $dbStatus) {
            return response()->json(['message' => 'Status tidak valid.'], 422);
        }

        $numericId = (int) preg_replace('/\D+/', '', $id);
        $warning = EarlyWarning::with(['warningRule', 'student.user'])->find($numericId);
        if (! $warning) {
            return response()->json(['message' => 'Peringatan tidak ditemukan.'], 404);
        }

        $user = $request->user();
        if ($user->frontendRole() === 'dosen') {
            $lecturer = $user->lecturerProfile()->first();
            if (! $lecturer || (int) $warning->lecturer_id !== (int) $lecturer->id) {
                return response()->json(['message' => 'Anda tidak berhak mengubah peringatan ini.'], 403);
            }
        }

        $warning->status = $dbStatus;
        $warning->save();

        return response()->json(['data' => $this->toLecturerRow($warning)]);
    }

    /**
     * @return array<string, mixed>
     */
    private function toLecturerRow(EarlyWarning $w): array
    {
        $jenis = (string) $w->warningRule?->jenis;
        $rekomendasi = self::REKOMENDASI[$jenis] ?? ['Jadwalkan konsultasi dengan dosen wali.'];

        return [
            'id' => 'ew' . $w->id,
            'nim' => $w->student?->nim,
            'nama' => $w->student?->user?->name,
            'kategori' => self::KATEGORI[$jenis] ?? 'Peringatan Akademik',
            'prioritas' => self::PRIORITAS[$w->warningRule?->tingkat_prioritas] ?? 'Sedang',
            'alasan' => $w->deskripsi,
            'tanggal' => IndonesianDate::shortDate($w->created_at),
            'status' => self::STATUS_DOSEN[$w->status] ?? 'Belum Ditindaklanjuti',
            'rekomendasi' => $rekomendasi[0],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function toStudentRow(EarlyWarning $w): array
    {
        $jenis = (string) $w->warningRule?->jenis;

        return [
            'id' => 'ewm' . $w->id,
            'kategori' => self::KATEGORI[$jenis] ?? 'Peringatan Akademik',
            'prioritas' => self::PRIORITAS[$w->warningRule?->tingkat_prioritas] ?? 'Sedang',
            'mataKuliah' => $w->warningRule?->nama ?? '-',
            'alasan' => $w->deskripsi,
            'tanggal' => IndonesianDate::shortDate($w->created_at),
            'status' => self::STATUS_MAHASISWA[$w->status] ?? 'Dipantau',
            'rekomendasi' => self::REKOMENDASI[$jenis] ?? ['Konsultasikan dengan dosen wali.'],
        ];
    }
}
