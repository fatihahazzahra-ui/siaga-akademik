<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AdvisorInfoResource;
use App\Http\Resources\LecturerMentoringScheduleResource;
use App\Http\Resources\MentoringHistoryResource;
use App\Http\Resources\StudentMentoringScheduleResource;
use App\Models\LecturerProfile;
use App\Models\MentoringSession;
use App\Models\Notification;
use App\Models\StudentProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;

class MentoringController extends Controller
{
    public function advisor(Request $request): AdvisorInfoResource|JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        $advisor = $student->supervisorLecturer()->with('user')->first();
        if (! $advisor) {
            return response()->json(['message' => 'Dosen wali belum ditetapkan.'], 404);
        }

        return new AdvisorInfoResource($advisor);
    }

    public function studentSchedules(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        $sessions = MentoringSession::where('student_id', $student->id)
            ->where('status', 'terjadwal')
            ->orderBy('jadwal')
            ->get();

        return StudentMentoringScheduleResource::collection($sessions);
    }

    public function storeStudentSchedule(Request $request): JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        if (! $student->supervisor_lecturer_id) {
            return response()->json(['message' => 'Dosen wali belum ditetapkan.'], 422);
        }

        $validated = $request->validate([
            'tanggal' => ['required', 'date'],
            'jam' => ['required', 'string', 'max:30'],
            'topik' => ['required', 'string', 'max:150'],
            'via' => ['required', 'string', 'max:30'],
        ]);

        $session = MentoringSession::create([
            'student_id' => $student->id,
            'lecturer_id' => $student->supervisor_lecturer_id,
            'jadwal' => $this->parseScheduleDateTime($validated['tanggal'], $validated['jam']),
            'metode' => $this->mapMetodeToDb($validated['via']),
            'topik' => trim($validated['topik']),
            'status' => 'terjadwal',
        ]);

        if ($student->supervisorLecturer?->user_id) {
            Notification::create([
                'penerima_user_id' => $student->supervisorLecturer->user_id,
                'judul' => 'Pengajuan jadwal konsultasi',
                'pesan' => "{$request->user()->name} mengajukan konsultasi: {$session->topik}.",
                'tipe' => 'jadwal',
            ]);
        }

        return (new StudentMentoringScheduleResource($session))
            ->response()
            ->setStatusCode(201);
    }

    public function cancelStudentSchedule(Request $request, int $id): JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        $session = MentoringSession::where('id', $id)
            ->where('student_id', $student->id)
            ->first();

        if (! $session) {
            return response()->json(['message' => 'Jadwal konsultasi tidak ditemukan.'], 404);
        }

        $session->forceFill(['status' => 'dibatalkan'])->save();

        return response()->json([
            'message' => 'Jadwal konsultasi dibatalkan.',
        ]);
    }

    public function studentHistory(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        $sessions = MentoringSession::with('followUps')
            ->where('student_id', $student->id)
            ->where('status', 'selesai')
            ->orderByDesc('jadwal')
            ->get();

        return MentoringHistoryResource::collection($sessions);
    }

    public function lecturerSchedules(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $user = $request->user();
        $query = MentoringSession::with('student.user')->where('status', 'terjadwal');

        if ($user->frontendRole() === 'dosen') {
            $lecturer = $this->resolveLecturerProfile($request);
            if (! $lecturer) {
                return response()->json(['message' => 'Profil dosen wali tidak ditemukan.'], 404);
            }
            $query->where('lecturer_id', $lecturer->id);
        }

        $sessions = $query->orderBy('jadwal')->get();

        return LecturerMentoringScheduleResource::collection($sessions);
    }

    public function storeLecturerSchedule(Request $request): JsonResponse
    {
        $user = $request->user();
        $lecturer = $this->resolveLecturerProfile($request);

        if ($user->frontendRole() === 'dosen' && ! $lecturer) {
            return response()->json(['message' => 'Profil dosen wali tidak ditemukan.'], 404);
        }

        $validated = $request->validate([
            'nama' => ['nullable', 'string', 'max:150'],
            'nim' => ['nullable', 'string', 'max:30'],
            'tanggal' => ['required', 'date'],
            'jam' => ['required', 'string', 'max:30'],
            'topik' => ['required', 'string', 'max:150'],
            'via' => ['required', 'string', 'max:30'],
        ]);

        $studentQuery = StudentProfile::with('user');
        if ($lecturer) {
            $studentQuery->where('supervisor_lecturer_id', $lecturer->id);
        }

        if (! empty($validated['nim'])) {
            $studentQuery->where('nim', trim($validated['nim']));
        } elseif (! empty($validated['nama'])) {
            $name = trim($validated['nama']);
            $studentQuery->whereHas('user', static fn ($q) => $q->where('name', $name));
        }

        $student = $studentQuery->first();
        if (! $student) {
            return response()->json(['message' => 'Mahasiswa bimbingan tidak ditemukan.'], 422);
        }

        $targetLecturerId = $lecturer?->id ?? $student->supervisor_lecturer_id;
        if (! $targetLecturerId) {
            return response()->json(['message' => 'Dosen wali mahasiswa belum ditetapkan.'], 422);
        }

        $session = MentoringSession::create([
            'student_id' => $student->id,
            'lecturer_id' => $targetLecturerId,
            'jadwal' => $this->parseScheduleDateTime($validated['tanggal'], $validated['jam']),
            'metode' => $this->mapMetodeToDb($validated['via']),
            'topik' => trim($validated['topik']),
            'status' => 'terjadwal',
        ]);

        $session->load('student.user');

        if ($student->user_id) {
            Notification::create([
                'penerima_user_id' => $student->user_id,
                'judul' => 'Jadwal konsultasi baru',
                'pesan' => "Dosen wali menjadwalkan konsultasi: {$session->topik}.",
                'tipe' => 'jadwal',
            ]);
        }

        return (new LecturerMentoringScheduleResource($session))
            ->response()
            ->setStatusCode(201);
    }

    public function confirmSchedule(Request $request, int $id): LecturerMentoringScheduleResource|JsonResponse
    {
        $session = $this->findAuthorizedLecturerSession($request, $id);
        if ($session instanceof JsonResponse) {
            return $session;
        }

        $session->forceFill(['status' => 'terjadwal'])->save();

        return new LecturerMentoringScheduleResource($session);
    }

    public function completeSchedule(Request $request, int $id): LecturerMentoringScheduleResource|JsonResponse
    {
        $session = $this->findAuthorizedLecturerSession($request, $id);
        if ($session instanceof JsonResponse) {
            return $session;
        }

        $session->forceFill(['status' => 'selesai'])->save();

        return new LecturerMentoringScheduleResource($session);
    }

    public function saveNotes(Request $request, int $id): JsonResponse
    {
        $session = $this->findAuthorizedLecturerSession($request, $id);
        if ($session instanceof JsonResponse) {
            return $session;
        }

        $validated = $request->validate([
            'catatan' => ['required', 'string'],
        ]);

        $session->forceFill([
            'hasil_pembahasan' => trim($validated['catatan']),
        ])->save();

        if ($session->student?->user_id) {
            Notification::create([
                'penerima_user_id' => $session->student->user_id,
                'judul' => 'Dosen wali memberikan catatan',
                'pesan' => "Catatan baru pada sesi konsultasi \"{$session->topik}\".",
                'tipe' => 'jadwal',
            ]);
        }

        return response()->json([
            'data' => [
                'id' => $session->id,
                'catatan' => $session->hasil_pembahasan,
            ],
        ]);
    }

    private function resolveStudentProfile(Request $request): ?StudentProfile
    {
        return $request->user()
            ?->studentProfile()
            ->with('supervisorLecturer')
            ->first();
    }

    private function resolveLecturerProfile(Request $request): ?LecturerProfile
    {
        return $request->user()?->lecturerProfile()->first();
    }

    private function findAuthorizedLecturerSession(Request $request, int $id): MentoringSession|JsonResponse
    {
        $session = MentoringSession::with('student.user')->find($id);
        if (! $session) {
            return response()->json(['message' => 'Jadwal konsultasi tidak ditemukan.'], 404);
        }

        $user = $request->user();
        if ($user->frontendRole() === 'dosen') {
            $lecturer = $this->resolveLecturerProfile($request);
            if (! $lecturer || (int) $session->lecturer_id !== (int) $lecturer->id) {
                return response()->json(['message' => 'Anda tidak berhak mengelola jadwal konsultasi ini.'], 403);
            }
        }

        return $session;
    }

    private function parseScheduleDateTime(string $tanggal, string $jam): Carbon
    {
        $hour = 10;
        $minute = 0;

        if (preg_match('/(\d{1,2})[:.](\d{2})/', $jam, $matches)) {
            $hour = max(0, min(23, (int) $matches[1]));
            $minute = max(0, min(59, (int) $matches[2]));
        }

        return Carbon::parse($tanggal)->setTime($hour, $minute, 0);
    }

    private function mapMetodeToDb(string $via): string
    {
        $normalized = strtolower(trim($via));

        return match ($normalized) {
            'daring' => 'daring',
            'telepon' => 'telepon',
            default => 'tatap-muka',
        };
    }
}
