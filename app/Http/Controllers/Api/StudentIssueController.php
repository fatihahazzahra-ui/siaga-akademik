<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\IncomingIssueResource;
use App\Http\Resources\StudentIssueResource;
use App\Models\IssueCategory;
use App\Models\Notification;
use App\Models\StudentIssue;
use App\Models\StudentProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class StudentIssueController extends Controller
{
    public function categories(): JsonResponse
    {
        $categories = IssueCategory::where('is_aktif', true)
            ->orderBy('id')
            ->get()
            ->map(static fn (IssueCategory $cat): string => StudentIssueResource::formatCategory($cat->nama))
            ->values();

        return response()->json([
            'data' => $categories,
        ]);
    }

    public function myIssues(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        $issues = StudentIssue::with('issueCategory')
            ->where('student_id', $student->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        return StudentIssueResource::collection($issues);
    }

    public function store(Request $request): JsonResponse
    {
        $student = $this->resolveStudentProfile($request);
        if (! $student) {
            return response()->json(['message' => 'Profil mahasiswa tidak ditemukan.'], 404);
        }

        $validated = $request->validate([
            'kategori' => ['required', 'string', 'max:60'],
            'judul' => ['required', 'string', 'max:150'],
            'deskripsi' => ['required', 'string', 'min:20'],
            'lampiran' => ['nullable'],
        ]);

        $categoryName = strtolower(trim($validated['kategori']));
        $category = IssueCategory::where('is_aktif', true)
            ->whereRaw('LOWER(nama) = ?', [$categoryName])
            ->first();

        if (! $category) {
            return response()->json([
                'message' => 'Kategori kendala tidak valid.',
                'errors' => ['kategori' => ['Kategori kendala tidak ditemukan.']],
            ], 422);
        }

        $issue = StudentIssue::create([
            'student_id' => $student->id,
            'issue_category_id' => $category->id,
            'judul' => trim($validated['judul']),
            'isi' => trim($validated['deskripsi']),
            'status' => 'baru',
        ]);

        $issue->load('issueCategory');

        $lampiranName = null;
        if ($request->hasFile('lampiran')) {
            $lampiranName = $request->file('lampiran')->getClientOriginalName();
        } elseif (is_string($validated['lampiran'] ?? null) && trim($validated['lampiran']) !== '') {
            $lampiranName = trim($validated['lampiran']);
        }
        $issue->setAttribute('lampiran_nama', $lampiranName);

        if ($student->supervisorLecturer?->user_id) {
            Notification::create([
                'penerima_user_id' => $student->supervisorLecturer->user_id,
                'judul' => 'Laporan kendala baru',
                'pesan' => "{$request->user()->name} mengirim laporan kendala kategori " . StudentIssueResource::formatCategory($category->nama) . '.',
                'tipe' => 'laporan',
            ]);
        }

        return (new StudentIssueResource($issue))
            ->response()
            ->setStatusCode(201);
    }

    public function index(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $user = $request->user();
        $query = StudentIssue::with(['student.user', 'issueCategory']);

        if ($user->frontendRole() === 'dosen') {
            $lecturer = $user->lecturerProfile()->first();
            if (! $lecturer) {
                return response()->json(['message' => 'Profil dosen wali tidak ditemukan.'], 404);
            }
            $query->whereHas('student', static fn ($q) => $q->where('supervisor_lecturer_id', $lecturer->id));
        }

        $issues = $query
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        return IncomingIssueResource::collection($issues);
    }

    public function updateStatus(Request $request, string $id): IncomingIssueResource|JsonResponse
    {
        $issueId = $this->parseIssueId($id);
        $issue = StudentIssue::with(['student.user', 'issueCategory'])->find($issueId);

        if (! $issue) {
            return response()->json(['message' => 'Laporan kendala tidak ditemukan.'], 404);
        }

        $user = $request->user();
        if ($user->frontendRole() === 'dosen') {
            $lecturer = $user->lecturerProfile()->first();
            if (! $lecturer || (int) $issue->student?->supervisor_lecturer_id !== (int) $lecturer->id) {
                return response()->json(['message' => 'Anda tidak berhak mengubah laporan mahasiswa ini.'], 403);
            }
        }

        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in([
                'Menunggu', 'Diproses', 'Selesai',
                'baru', 'ditinjau', 'ditindaklanjuti', 'selesai',
            ])],
        ]);

        $dbStatus = match ($validated['status']) {
            'Menunggu', 'baru' => 'baru',
            'Diproses', 'ditinjau', 'ditindaklanjuti' => 'ditindaklanjuti',
            'Selesai', 'selesai' => 'selesai',
        };

        $issue->forceFill(['status' => $dbStatus])->save();

        return new IncomingIssueResource($issue);
    }

    private function resolveStudentProfile(Request $request): ?StudentProfile
    {
        return $request->user()
            ?->studentProfile()
            ->with('supervisorLecturer')
            ->first();
    }

    private function parseIssueId(string $rawId): int
    {
        if (preg_match('/^LRP-(\d+)$/i', trim($rawId), $m)) {
            return (int) $m[1];
        }

        return ctype_digit($rawId) ? (int) $rawId : 0;
    }
}
