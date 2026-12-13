<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\LecturerProfile;
use App\Models\ParentAccessConsent;
use App\Models\ParentProfile;
use App\Models\Semester;
use App\Models\StudentParent;
use App\Models\StudentProfile;
use App\Models\User;
use App\Services\AcademicCalculationService;
use App\Support\IndonesianDate;
use Carbon\Carbon;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Kelola Data (Admin): mahasiswa, dosen wali, orang tua, semester, dan mata kuliah.
 * Bentuk data disamakan dengan ADMIN_MAHASISWA, ADMIN_DOSEN, ADMIN_ORANGTUA, ADMIN_SEMESTER, ADMIN_MATAKULIAH.
 */
class AdminMasterController extends Controller
{
    private const PRODI = ['Ilmu Komputer', 'Pendidikan Ilmu Komputer'];

    private const DEFAULT_PASSWORD = 'password';

    public function __construct(
        private readonly AcademicCalculationService $calc
    ) {
    }

    // =====================================================================
    // MAHASISWA
    // =====================================================================

    public function studentsIndex(): JsonResponse
    {
        $students = StudentProfile::with($this->studentRelations())->orderBy('nim')->get();

        return response()->json([
            'data' => $students->map(fn (StudentProfile $s): array => $this->studentRow($s))->values(),
        ]);
    }

    public function studentsStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nim' => ['required', 'string', 'max:20', 'unique:student_profiles,nim'],
            'nama' => ['required', 'string', 'max:100'],
            'angkatan' => ['required', 'integer', 'between:2000,2100'],
            'prodi' => ['required', Rule::in(self::PRODI)],
            'dosenWali' => ['required', 'string'],
        ]);

        $lecturer = $this->lecturerByName($data['dosenWali']);

        $student = DB::transaction(function () use ($data, $lecturer): StudentProfile {
            $user = User::create([
                'name' => $data['nama'],
                'email' => $this->uniqueEmail($data['nim'], 'student.ac.id'),
                'password' => self::DEFAULT_PASSWORD,
                'role' => 'mahasiswa',
            ]);

            return StudentProfile::create([
                'user_id' => $user->id,
                'nim' => $data['nim'],
                'angkatan' => (int) $data['angkatan'],
                'program_studi' => $data['prodi'],
                'status' => 'aktif',
                'supervisor_lecturer_id' => $lecturer->id,
            ]);
        });

        return response()->json(['data' => $this->studentRow($student->load($this->studentRelations()))], 201);
    }

    public function studentsUpdate(Request $request, string $key): JsonResponse
    {
        $student = StudentProfile::with('user')->where('nim', $key)->first();
        if (! $student) {
            return response()->json(['message' => 'Data mahasiswa tidak ditemukan.'], 404);
        }

        $data = $request->validate([
            'nim' => ['required', 'string', 'max:20', Rule::unique('student_profiles', 'nim')->ignore($student->id)],
            'nama' => ['required', 'string', 'max:100'],
            'angkatan' => ['required', 'integer', 'between:2000,2100'],
            'prodi' => ['required', Rule::in(self::PRODI)],
            'dosenWali' => ['required', 'string'],
        ]);

        $lecturer = $this->lecturerByName($data['dosenWali']);

        DB::transaction(function () use ($student, $data, $lecturer): void {
            $student->user->update(['name' => $data['nama']]);
            $student->update([
                'nim' => $data['nim'],
                'angkatan' => (int) $data['angkatan'],
                'program_studi' => $data['prodi'],
                'supervisor_lecturer_id' => $lecturer->id,
            ]);
        });

        return response()->json(['data' => $this->studentRow($student->fresh()->load($this->studentRelations()))]);
    }

    public function studentsDestroy(string $key): JsonResponse
    {
        $student = StudentProfile::with('user')->where('nim', $key)->first();
        if (! $student) {
            return response()->json(['message' => 'Data mahasiswa tidak ditemukan.'], 404);
        }

        return $this->safeDelete(
            fn () => $student->user->delete(),
            'Mahasiswa tidak dapat dihapus karena masih memiliki data akademik terkait.'
        );
    }

    // =====================================================================
    // DOSEN WALI
    // =====================================================================

    public function lecturersIndex(): JsonResponse
    {
        $rows = LecturerProfile::with('user')->withCount('students')->orderBy('nip')->get();

        return response()->json([
            'data' => $rows->map(fn (LecturerProfile $l): array => $this->lecturerRow($l))->values(),
        ]);
    }

    public function lecturersStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nip' => ['required', 'string', 'max:30', 'unique:lecturer_profiles,nip'],
            'nama' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'prodi' => ['required', Rule::in(self::PRODI)],
        ]);

        $lecturer = DB::transaction(function () use ($data): LecturerProfile {
            $user = User::create([
                'name' => $data['nama'],
                'email' => $data['email'],
                'password' => self::DEFAULT_PASSWORD,
                'role' => 'dosen_wali',
            ]);

            return LecturerProfile::create([
                'user_id' => $user->id,
                'nip' => $data['nip'],
                'program_studi' => $data['prodi'],
            ]);
        });

        return response()->json(['data' => $this->lecturerRow($lecturer->load('user')->loadCount('students'))], 201);
    }

    public function lecturersUpdate(Request $request, string $key): JsonResponse
    {
        $lecturer = LecturerProfile::with('user')->where('nip', $key)->first();
        if (! $lecturer) {
            return response()->json(['message' => 'Data dosen tidak ditemukan.'], 404);
        }

        $data = $request->validate([
            'nip' => ['required', 'string', 'max:30', Rule::unique('lecturer_profiles', 'nip')->ignore($lecturer->id)],
            'nama' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($lecturer->user_id)],
            'prodi' => ['required', Rule::in(self::PRODI)],
        ]);

        DB::transaction(function () use ($lecturer, $data): void {
            $lecturer->user->update(['name' => $data['nama'], 'email' => $data['email']]);
            $lecturer->update(['nip' => $data['nip'], 'program_studi' => $data['prodi']]);
        });

        return response()->json(['data' => $this->lecturerRow($lecturer->fresh()->load('user')->loadCount('students'))]);
    }

    public function lecturersDestroy(string $key): JsonResponse
    {
        $lecturer = LecturerProfile::with('user')->where('nip', $key)->first();
        if (! $lecturer) {
            return response()->json(['message' => 'Data dosen tidak ditemukan.'], 404);
        }

        return $this->safeDelete(
            fn () => $lecturer->user->delete(),
            'Dosen tidak dapat dihapus karena masih memiliki mahasiswa bimbingan atau data terkait.'
        );
    }

    // =====================================================================
    // ORANG TUA
    // =====================================================================

    public function parentsIndex(): JsonResponse
    {
        $rows = ParentProfile::with(['user', 'students.user'])->orderBy('id')->get();

        return response()->json([
            'data' => $rows->map(fn (ParentProfile $p): array => $this->parentRow($p))->values(),
        ]);
    }

    public function parentsStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'anak' => ['required', 'string', 'max:200'],
        ]);

        $student = $this->studentFromLabel($data['anak']);

        $parent = DB::transaction(function () use ($data, $student): ParentProfile {
            $user = User::create([
                'name' => $data['nama'],
                'email' => $data['email'],
                'password' => self::DEFAULT_PASSWORD,
                'role' => 'orang_tua',
            ]);

            $parent = ParentProfile::create(['user_id' => $user->id]);
            StudentParent::create([
                'student_id' => $student->id,
                'parent_id' => $parent->id,
                'hubungan' => 'wali',
            ]);

            return $parent;
        });

        return response()->json(['data' => $this->parentRow($parent->load(['user', 'students.user']))], 201);
    }

    public function parentsUpdate(Request $request, string $key): JsonResponse
    {
        $parent = ParentProfile::with(['user', 'students.user'])->find($this->numericKey($key));
        if (! $parent) {
            return response()->json(['message' => 'Data orang tua tidak ditemukan.'], 404);
        }

        $data = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($parent->user_id)],
            'anak' => ['required', 'string', 'max:200'],
        ]);

        $student = $this->studentFromLabel($data['anak']);

        DB::transaction(function () use ($parent, $data, $student): void {
            $parent->user->update(['name' => $data['nama'], 'email' => $data['email']]);

            $alreadyLinked = StudentParent::where('parent_id', $parent->id)
                ->where('student_id', $student->id)
                ->exists();

            if (! $alreadyLinked) {
                StudentParent::where('parent_id', $parent->id)->delete();
                StudentParent::create([
                    'student_id' => $student->id,
                    'parent_id' => $parent->id,
                    'hubungan' => 'wali',
                ]);
            }
        });

        return response()->json(['data' => $this->parentRow($parent->fresh()->load(['user', 'students.user']))]);
    }

    public function parentsDestroy(string $key): JsonResponse
    {
        $parent = ParentProfile::with('user')->find($this->numericKey($key));
        if (! $parent) {
            return response()->json(['message' => 'Data orang tua tidak ditemukan.'], 404);
        }

        return $this->safeDelete(function () use ($parent): void {
            DB::transaction(function () use ($parent): void {
                ParentAccessConsent::where('parent_id', $parent->id)->delete();
                $parent->user->delete();
            });
        }, 'Orang tua tidak dapat dihapus karena masih memiliki data terkait.');
    }

    // =====================================================================
    // SEMESTER
    // =====================================================================

    public function semestersIndex(): JsonResponse
    {
        $rows = Semester::orderByDesc('tanggal_mulai')->get();

        return response()->json([
            'data' => $rows->map(fn (Semester $s): array => $this->semesterRow($s))->values(),
        ]);
    }

    public function semestersStore(Request $request): JsonResponse
    {
        $payload = $this->validatedSemester($request);

        $exists = Semester::where('tahun_ajaran', $payload['tahun_ajaran'])
            ->where('ganjil_genap', $payload['ganjil_genap'])
            ->exists();
        if ($exists) {
            $this->fail('nama', 'Semester tersebut sudah terdaftar.');
        }

        $semester = DB::transaction(function () use ($payload): Semester {
            $semester = Semester::create($payload);
            if ($payload['is_aktif']) {
                Semester::where('id', '!=', $semester->id)->update(['is_aktif' => false]);
            }

            return $semester;
        });

        return response()->json(['data' => $this->semesterRow($semester)], 201);
    }

    public function semestersUpdate(Request $request, string $key): JsonResponse
    {
        $semester = Semester::find($this->numericKey($key));
        if (! $semester) {
            return response()->json(['message' => 'Data semester tidak ditemukan.'], 404);
        }

        $payload = $this->validatedSemester($request);

        $duplicate = Semester::where('tahun_ajaran', $payload['tahun_ajaran'])
            ->where('ganjil_genap', $payload['ganjil_genap'])
            ->where('id', '!=', $semester->id)
            ->exists();
        if ($duplicate) {
            $this->fail('nama', 'Semester tersebut sudah terdaftar.');
        }

        DB::transaction(function () use ($semester, $payload): void {
            $semester->update($payload);
            if ($payload['is_aktif']) {
                Semester::where('id', '!=', $semester->id)->update(['is_aktif' => false]);
            }
        });

        return response()->json(['data' => $this->semesterRow($semester->fresh())]);
    }

    public function semestersDestroy(string $key): JsonResponse
    {
        $semester = Semester::find($this->numericKey($key));
        if (! $semester) {
            return response()->json(['message' => 'Data semester tidak ditemukan.'], 404);
        }

        return $this->safeDelete(
            fn () => $semester->delete(),
            'Semester tidak dapat dihapus karena sudah dipakai oleh data akademik.'
        );
    }

    // =====================================================================
    // MATA KULIAH
    // =====================================================================

    public function coursesIndex(): JsonResponse
    {
        $rows = Course::orderBy('semester_tingkat')->orderBy('kode')->get();

        return response()->json([
            'data' => $rows->map(fn (Course $c): array => $this->courseRow($c))->values(),
        ]);
    }

    public function coursesStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'kode' => ['required', 'string', 'max:15', 'unique:courses,kode'],
            'nama' => ['required', 'string', 'max:150'],
            'sks' => ['required', 'integer', 'between:1,9'],
            'semester' => ['required', 'integer', 'between:1,14'],
            'prodi' => ['required', Rule::in(self::PRODI)],
        ]);

        $course = Course::create([
            'kode' => $data['kode'],
            'nama' => $data['nama'],
            'sks' => (int) $data['sks'],
            'semester_tingkat' => (int) $data['semester'],
            'program_studi' => $data['prodi'],
            'jenis' => 'wajib',
        ]);

        return response()->json(['data' => $this->courseRow($course)], 201);
    }

    public function coursesUpdate(Request $request, string $key): JsonResponse
    {
        $course = Course::where('kode', $key)->first();
        if (! $course) {
            return response()->json(['message' => 'Data mata kuliah tidak ditemukan.'], 404);
        }

        $data = $request->validate([
            'kode' => ['required', 'string', 'max:15', Rule::unique('courses', 'kode')->ignore($course->id)],
            'nama' => ['required', 'string', 'max:150'],
            'sks' => ['required', 'integer', 'between:1,9'],
            'semester' => ['required', 'integer', 'between:1,14'],
            'prodi' => ['required', Rule::in(self::PRODI)],
        ]);

        $course->update([
            'kode' => $data['kode'],
            'nama' => $data['nama'],
            'sks' => (int) $data['sks'],
            'semester_tingkat' => (int) $data['semester'],
            'program_studi' => $data['prodi'],
        ]);

        return response()->json(['data' => $this->courseRow($course->fresh())]);
    }

    public function coursesDestroy(string $key): JsonResponse
    {
        $course = Course::where('kode', $key)->first();
        if (! $course) {
            return response()->json(['message' => 'Data mata kuliah tidak ditemukan.'], 404);
        }

        return $this->safeDelete(
            fn () => $course->delete(),
            'Mata kuliah tidak dapat dihapus karena sudah dipakai oleh data akademik.'
        );
    }

    // =====================================================================
    // PEMBANTU
    // =====================================================================

    /**
     * @return array<int, string>
     */
    private function studentRelations(): array
    {
        return [
            'user',
            'supervisorLecturer.user',
            'academicRecords.semester',
            'academicRecords.courseGrades.course',
            'attendanceRecords',
            'earlyWarnings.warningRule',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function studentRow(StudentProfile $s): array
    {
        $ipk = $this->calc->calculateStudentIpkFromLoadedRecords($s);

        return [
            'nim' => $s->nim,
            'nama' => $s->user?->name,
            'angkatan' => (string) $s->angkatan,
            'prodi' => $s->program_studi,
            'dosenWali' => $s->supervisorLecturer?->user?->name ?? '-',
            'ipk' => $ipk,
            'status' => $this->calc->resolveStudentStatus($s, $ipk),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function lecturerRow(LecturerProfile $l): array
    {
        return [
            'nip' => $l->nip,
            'nama' => $l->user?->name,
            'email' => $l->user?->email,
            'prodi' => $l->program_studi,
            'mahasiswa' => (int) ($l->students_count ?? $l->students()->count()),
            'status' => 'Aktif',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function parentRow(ParentProfile $p): array
    {
        $child = $p->students->first();

        return [
            'id' => 'ORT-' . str_pad((string) $p->id, 3, '0', STR_PAD_LEFT),
            'nama' => $p->user?->name,
            'email' => $p->user?->email,
            'anak' => $child ? ($child->user?->name . ' (' . $child->nim . ')') : '-',
            'status' => $child ? 'Terhubung' : 'Menunggu Verifikasi',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function semesterRow(Semester $s): array
    {
        return [
            'id' => 'SEM-' . str_pad((string) $s->id, 2, '0', STR_PAD_LEFT),
            'nama' => 'Semester ' . $s->ganjil_genap . ' ' . $s->tahun_ajaran,
            'mulai' => IndonesianDate::shortDate($s->tanggal_mulai),
            'selesai' => IndonesianDate::shortDate($s->tanggal_selesai),
            'status' => $s->is_aktif ? 'Aktif' : 'Selesai',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function courseRow(Course $c): array
    {
        return [
            'kode' => $c->kode,
            'nama' => $c->nama,
            'sks' => (int) $c->sks,
            'semester' => (int) $c->semester_tingkat,
            'prodi' => $c->program_studi,
            'dosen' => '-',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedSemester(Request $request): array
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'mulai' => ['required', 'string'],
            'selesai' => ['required', 'string'],
            'status' => ['required', Rule::in(['Aktif', 'Selesai'])],
        ]);

        if (! preg_match('/(Ganjil|Genap)\s+(\d{4}\/\d{4})/i', $data['nama'], $m)) {
            $this->fail('nama', 'Gunakan format "Semester Ganjil 2026/2027" atau "Semester Genap 2026/2027".');
        }

        $mulai = $this->parseDate($data['mulai']);
        $selesai = $this->parseDate($data['selesai']);

        if (! $mulai) {
            $this->fail('mulai', 'Format tanggal tidak dikenali. Contoh: 7 Sep 2026.');
        }
        if (! $selesai) {
            $this->fail('selesai', 'Format tanggal tidak dikenali. Contoh: 23 Jan 2027.');
        }
        if ($selesai->lt($mulai)) {
            $this->fail('selesai', 'Tanggal selesai harus setelah tanggal mulai.');
        }

        return [
            'tahun_ajaran' => $m[2],
            'ganjil_genap' => ucfirst(strtolower($m[1])),
            'tanggal_mulai' => $mulai->toDateString(),
            'tanggal_selesai' => $selesai->toDateString(),
            'is_aktif' => $data['status'] === 'Aktif',
        ];
    }

    /**
     * Terima format "7 Sep 2026" (bulan Indonesia/Inggris, singkat atau lengkap) maupun "2026-09-07".
     */
    private function parseDate(string $value): ?Carbon
    {
        $value = trim($value);

        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
            try {
                return Carbon::createFromFormat('Y-m-d', $value)->startOfDay();
            } catch (\Throwable) {
                return null;
            }
        }

        if (! preg_match('/^(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})$/', $value, $m)) {
            return null;
        }

        $map = [
            'jan' => 1, 'feb' => 2, 'mar' => 3, 'apr' => 4, 'mei' => 5, 'may' => 5, 'jun' => 6,
            'jul' => 7, 'agu' => 8, 'ags' => 8, 'agt' => 8, 'aug' => 8, 'sep' => 9,
            'okt' => 10, 'oct' => 10, 'nov' => 11, 'des' => 12, 'dec' => 12,
        ];
        $month = $map[strtolower(substr($m[2], 0, 3))] ?? null;
        if (! $month || ! checkdate($month, (int) $m[1], (int) $m[3])) {
            return null;
        }

        return Carbon::create((int) $m[3], $month, (int) $m[1])->startOfDay();
    }

    private function lecturerByName(string $name): LecturerProfile
    {
        $lecturer = LecturerProfile::whereHas('user', static fn ($q) => $q->where('name', trim($name)))->first();
        if (! $lecturer) {
            $this->fail('dosenWali', 'Dosen wali tidak ditemukan. Pilih dosen yang terdaftar.');
        }

        return $lecturer;
    }

    /**
     * Cari mahasiswa dari label "Nama (NIM)" atau NIM saja.
     */
    private function studentFromLabel(string $label): StudentProfile
    {
        $nim = preg_match('/\((\d+)\)/', $label, $m) ? $m[1] : trim($label);
        $student = StudentProfile::where('nim', $nim)->first();
        if (! $student) {
            $this->fail('anak', 'Mahasiswa tidak ditemukan. Gunakan format "Nama (NIM)" dengan NIM yang terdaftar.');
        }

        return $student;
    }

    private function uniqueEmail(string $local, string $domain): string
    {
        $email = strtolower($local) . '@' . $domain;
        $i = 2;
        while (User::where('email', $email)->exists()) {
            $email = strtolower($local) . $i . '@' . $domain;
            $i++;
        }

        return $email;
    }

    private function numericKey(string $key): int
    {
        return (int) preg_replace('/\D+/', '', $key);
    }

    private function safeDelete(callable $callback, string $conflictMessage): JsonResponse
    {
        try {
            $callback();
        } catch (QueryException) {
            return response()->json(['message' => $conflictMessage], 409);
        }

        return response()->json(['message' => 'Data berhasil dihapus.']);
    }

    private function fail(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => [$message]]);
    }
}
