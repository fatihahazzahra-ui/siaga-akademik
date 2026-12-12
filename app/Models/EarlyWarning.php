<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EarlyWarning extends Model
{
    use HasFactory;

    protected $fillable = [
        'warning_rule_id',
        'student_id',
        'lecturer_id',
        'semester_id',
        'nilai_terukur',
        'deskripsi',
        'status',
    ];

    protected $casts = [
        'nilai_terukur' => 'decimal:2',
    ];

    public function warningRule(): BelongsTo
    {
        return $this->belongsTo(WarningRule::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class, 'student_id');
    }

    public function lecturer(): BelongsTo
    {
        return $this->belongsTo(LecturerProfile::class, 'lecturer_id');
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    public function mentoringSessions(): HasMany
    {
        return $this->hasMany(MentoringSession::class);
    }
}
