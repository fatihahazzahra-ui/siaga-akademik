<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Pemetaan role database -> role tampilan frontend.
     *
     * @var array<string, string>
     */
    public const ROLE_TO_FRONTEND = [
        'admin' => 'admin',
        'mahasiswa' => 'mahasiswa',
        'dosen_wali' => 'dosen',
        'orang_tua' => 'orangtua',
    ];

    /**
     * Label tampilan per role frontend.
     *
     * @var array<string, string>
     */
    public const ROLE_LABELS = [
        'admin' => 'Admin',
        'mahasiswa' => 'Mahasiswa',
        'dosen' => 'Dosen Wali',
        'orangtua' => 'Orang Tua',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    public static function toFrontendRole(?string $role): string
    {
        return self::ROLE_TO_FRONTEND[$role] ?? (string) $role;
    }

    public function frontendRole(): string
    {
        return self::toFrontendRole($this->role);
    }

    public function roleLabel(): string
    {
        return self::ROLE_LABELS[$this->frontendRole()] ?? 'Pengguna';
    }

    public function shortName(): string
    {
        $role = $this->frontendRole();
        $name = trim((string) $this->name);
        $parts = preg_split('/\s+/', $name) ?: [];

        if ($role === 'admin') {
            return 'Admin';
        }

        if ($role === 'orangtua' && isset($parts[0])) {
            return 'Ibu ' . $parts[0];
        }

        if ($role === 'dosen' && count($parts) >= 2 && str_ends_with($parts[0], '.')) {
            return $parts[0] . ' ' . rtrim($parts[1], ',');
        }

        return $parts[0] ?? $name;
    }

    /**
     * Susun payload user terautentikasi agar bentuk datanya sama persis dengan mode mock.
     *
     * @return array<string, mixed>
     */
    public function toFrontendAuthArray(): array
    {
        $frontendRole = $this->frontendRole();
        $base = [
            'id' => $this->id,
            'role' => $frontendRole,
            'roleLabel' => $this->roleLabel(),
            'name' => $this->name,
            'shortName' => $this->shortName(),
            'email' => $this->email,
            'phone' => '-',
        ];

        if ($frontendRole === 'mahasiswa') {
            $student = $this->studentProfile()
                ->with(['supervisorLecturer.user'])
                ->first();

            if ($student) {
                $summary = $this->summarizeStudent($student);
                return array_merge($base, [
                    'phone' => $student->telepon ?? '-',
                ], $summary);
            }
        }

        if ($frontendRole === 'dosen') {
            $lecturer = $this->lecturerProfile()->first();
            if ($lecturer) {
                $studentIds = $lecturer->students()->pluck('id');
                $dalamPerhatian = $lecturer->earlyWarnings()
                    ->where('status', '!=', 'selesai')
                    ->distinct('student_id')
                    ->count('student_id');
                $laporanKendala = StudentIssue::whereIn('student_id', $studentIds)
                    ->where('status', '!=', 'selesai')
                    ->count();

                return array_merge($base, [
                    'nip' => $lecturer->nip,
                    'phone' => $lecturer->telepon ?? '-',
                    'prodi' => $lecturer->program_studi,
                    'jabatan' => trim(($lecturer->jabatan_akademik ?? 'Dosen Wali') . ' / Dosen Wali'),
                    'office' => $lecturer->alamat ?? '-',
                    'jamKonsultasi' => 'Selasa & Kamis, 09.00–11.30',
                    'totalMahasiswa' => $studentIds->count(),
                    'dalamPerhatian' => $dalamPerhatian,
                    'laporanKendala' => $laporanKendala,
                ]);
            }
        }

        if ($frontendRole === 'orangtua') {
            $parent = $this->parentProfile()
                ->with(['students.user', 'students.supervisorLecturer.user'])
                ->first();

            if ($parent) {
                $child = $parent->students->first();
                return array_merge($base, [
                    'phone' => $parent->telepon ?? '-',
                    'anak' => $child ? array_merge(
                        ['name' => $child->user?->name ?? '-'],
                        $this->summarizeStudent($child)
                    ) : null,
                ]);
            }
        }

        if ($frontendRole === 'admin') {
            return array_merge($base, [
                'phone' => '0811-0000-1234',
                'jabatan' => 'Administrator Sistem',
                'totalMahasiswa' => StudentProfile::count(),
                'totalDosen' => LecturerProfile::count(),
                'totalOrangTua' => ParentProfile::count(),
            ]);
        }

        return $base;
    }

    /**
     * @return array<string, mixed>
     */
    private function summarizeStudent(StudentProfile $student): array
    {
        $ipkRow = DB::table('course_grades as cg')
            ->join('courses as c', 'c.id', '=', 'cg.course_id')
            ->join('academic_records as ar', 'ar.id', '=', 'cg.academic_record_id')
            ->where('ar.student_id', $student->id)
            ->whereNotNull('cg.bobot_nilai')
            ->selectRaw('ROUND(SUM(cg.bobot_nilai * c.sks) / SUM(c.sks), 2) as ipk')
            ->first();

        $latestCompleted = $student->academicRecords()
            ->where('status', 'selesai')
            ->orderByDesc('semester_id')
            ->first();

        $activeRecord = $student->academicRecords()
            ->where('status', 'berjalan')
            ->orderByDesc('semester_id')
            ->first();

        $sksKumulatif = (int) $student->academicRecords()
            ->where('status', 'selesai')
            ->sum('sks_lulus');

        $attendanceTotal = $student->attendanceRecords()->count();
        $attendancePresent = $student->attendanceRecords()
            ->where('status_kehadiran', 'hadir')
            ->count();
        $kehadiran = $attendanceTotal > 0
            ? (int) round(($attendancePresent / $attendanceTotal) * 100)
            : 96;

        $activeWarnings = $student->earlyWarnings()
            ->where('status', '!=', 'selesai')
            ->count();

        $sksTempuh = (int) ($activeRecord?->sks_diambil ?? $latestCompleted?->sks_diambil ?? 0);

        return [
            'nim' => $student->nim,
            'prodi' => $student->program_studi,
            'angkatan' => (string) $student->angkatan,
            'dosenWali' => $student->supervisorLecturer?->user?->name ?? '-',
            'ipk' => $ipkRow && $ipkRow->ipk !== null ? (float) $ipkRow->ipk : 0.0,
            'ips' => $latestCompleted && $latestCompleted->ips !== null ? (float) $latestCompleted->ips : 0.0,
            'sksTempuh' => $sksTempuh,
            'sksTotal' => max($sksTempuh, 24),
            'sksKumulatif' => $sksKumulatif,
            'kehadiran' => $kehadiran,
            'status' => $activeWarnings > 0 ? 'Perlu Perhatian' : 'Aman',
        ];
    }

    public function lecturerProfile(): HasOne
    {
        return $this->hasOne(LecturerProfile::class);
    }

    public function studentProfile(): HasOne
    {
        return $this->hasOne(StudentProfile::class);
    }

    public function parentProfile(): HasOne
    {
        return $this->hasOne(ParentProfile::class);
    }

    public function createdAssignments(): HasMany
    {
        return $this->hasMany(Assignment::class, 'dibuat_oleh');
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class, 'penerima_user_id');
    }
}
