<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WarningRule extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama',
        'jenis',
        'ambang_batas',
        'deskripsi',
        'tingkat_prioritas',
        'is_aktif',
    ];

    protected $casts = [
        'ambang_batas' => 'decimal:2',
        'is_aktif' => 'boolean',
    ];

    public function earlyWarnings(): HasMany
    {
        return $this->hasMany(EarlyWarning::class);
    }
}
