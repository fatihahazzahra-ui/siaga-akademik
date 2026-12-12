<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MentoringSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'lecturer_id',
        'early_warning_id',
        'jadwal',
        'metode',
        'topik',
        'hasil_pembahasan',
        'status',
    ];

    protected $casts = [
        'jadwal' => 'datetime',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class, 'student_id');
    }

    public function lecturer(): BelongsTo
    {
        return $this->belongsTo(LecturerProfile::class, 'lecturer_id');
    }

    public function earlyWarning(): BelongsTo
    {
        return $this->belongsTo(EarlyWarning::class);
    }

    public function followUps(): HasMany
    {
        return $this->hasMany(MentoringFollowUp::class);
    }
}
