<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'nim',
        'angkatan',
        'program_studi',
        'status',
        'jenis_kelamin',
        'tanggal_lahir',
        'telepon',
        'alamat',
        'supervisor_lecturer_id',
    ];

    protected $casts = [
        'angkatan' => 'integer',
        'tanggal_lahir' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function supervisorLecturer(): BelongsTo
    {
        return $this->belongsTo(LecturerProfile::class, 'supervisor_lecturer_id');
    }

    public function parents(): BelongsToMany
    {
        return $this->belongsToMany(ParentProfile::class, 'student_parents', 'student_id', 'parent_id')
            ->withPivot('hubungan')
            ->withTimestamps();
    }

    public function studentParents(): HasMany
    {
        return $this->hasMany(StudentParent::class, 'student_id');
    }

    public function academicRecords(): HasMany
    {
        return $this->hasMany(AcademicRecord::class, 'student_id');
    }

    public function attendanceRecords(): HasMany
    {
        return $this->hasMany(AttendanceRecord::class, 'student_id');
    }

    public function assignmentSubmissions(): HasMany
    {
        return $this->hasMany(AssignmentSubmission::class, 'student_id');
    }

    public function studentIssues(): HasMany
    {
        return $this->hasMany(StudentIssue::class, 'student_id');
    }

    public function earlyWarnings(): HasMany
    {
        return $this->hasMany(EarlyWarning::class, 'student_id');
    }

    public function mentoringSessions(): HasMany
    {
        return $this->hasMany(MentoringSession::class, 'student_id');
    }

    public function parentAccessConsents(): HasMany
    {
        return $this->hasMany(ParentAccessConsent::class, 'student_id');
    }
}
