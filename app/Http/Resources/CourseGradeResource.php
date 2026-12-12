<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CourseGradeResource extends JsonResource
{
    private const STATUS_MAP = [
        'lulus' => 'Lulus',
        'berjalan' => 'Berjalan',
        'tidak_lulus' => 'Tidak Lulus',
    ];

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'kode' => $this->course?->kode ?? '-',
            'nama' => $this->course?->nama ?? '-',
            'sks' => (int) ($this->course?->sks ?? 0),
            'nilai' => $this->nilai_huruf ?? '-',
            'bobot' => $this->bobot_nilai !== null ? (float) $this->bobot_nilai : null,
            'kehadiran' => (int) ($this->getAttribute('computed_kehadiran') ?? 96),
            'dosen' => (string) ($this->getAttribute('computed_dosen') ?? '-'),
            'status' => self::STATUS_MAP[$this->status] ?? 'Berjalan',
        ];
    }
}
