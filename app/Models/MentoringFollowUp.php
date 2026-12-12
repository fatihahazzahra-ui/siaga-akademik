<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MentoringFollowUp extends Model
{
    use HasFactory;

    protected $fillable = [
        'mentoring_session_id',
        'rincian_tindak_lanjut',
        'tenggat',
        'status',
        'selesai_at',
    ];

    protected $casts = [
        'tenggat' => 'date',
        'selesai_at' => 'datetime',
    ];

    public function mentoringSession(): BelongsTo
    {
        return $this->belongsTo(MentoringSession::class);
    }
}
