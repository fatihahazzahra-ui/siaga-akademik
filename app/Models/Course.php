<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Course extends Model
{
    use HasFactory;

    protected $fillable = [
        'kode',
        'nama',
        'sks',
        'semester_tingkat',
        'program_studi',
        'jenis',
        'deskripsi',
    ];

    protected $casts = [
        'sks' => 'integer',
        'semester_tingkat' => 'integer',
    ];

    public function courseGrades(): HasMany
    {
        return $this->hasMany(CourseGrade::class);
    }

    public function attendanceRecords(): HasMany
    {
        return $this->hasMany(AttendanceRecord::class);
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(Assignment::class);
    }
}
