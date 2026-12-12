<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CourseGrade extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_record_id',
        'course_id',
        'nilai_huruf',
        'bobot_nilai',
        'status',
    ];

    protected $casts = [
        'bobot_nilai' => 'decimal:2',
    ];

    public function academicRecord(): BelongsTo
    {
        return $this->belongsTo(AcademicRecord::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }
}
