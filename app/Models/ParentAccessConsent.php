<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ParentAccessConsent extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'parent_id',
        'cakupan_data',
        'status',
        'disetujui_at',
        'dicabut_at',
    ];

    protected $casts = [
        'disetujui_at' => 'datetime',
        'dicabut_at' => 'datetime',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class, 'student_id');
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(ParentProfile::class, 'parent_id');
    }
}
