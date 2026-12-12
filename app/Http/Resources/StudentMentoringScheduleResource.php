<?php

namespace App\Http\Resources;

use App\Support\IndonesianDate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentMentoringScheduleResource extends JsonResource
{
    public const METODE_MAP = [
        'tatap-muka' => 'Tatap Muka',
        'daring' => 'Daring',
        'telepon' => 'Telepon',
    ];

    public const STATUS_MAP = [
        'terjadwal' => 'Dijadwalkan',
        'selesai' => 'Selesai',
        'dibatalkan' => 'Dibatalkan',
    ];

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'hari' => IndonesianDate::dayName($this->jadwal),
            'tanggal' => IndonesianDate::shortDate($this->jadwal),
            'jam' => IndonesianDate::sessionTimeRange($this->jadwal),
            'topik' => $this->topik ?? 'Konsultasi Akademik',
            'status' => self::STATUS_MAP[$this->status] ?? 'Dijadwalkan',
            'via' => self::METODE_MAP[$this->metode] ?? 'Tatap Muka',
        ];
    }
}
