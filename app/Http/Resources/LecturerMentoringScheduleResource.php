<?php

namespace App\Http\Resources;

use App\Support\IndonesianDate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LecturerMentoringScheduleResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'mahasiswa' => $this->student?->user?->name ?? '-',
            'nim' => $this->student?->nim ?? '-',
            'tanggal' => IndonesianDate::dayAndShortDate($this->jadwal),
            'jam' => IndonesianDate::sessionTimeRange($this->jadwal),
            'topik' => $this->topik ?? 'Konsultasi Akademik',
            'status' => StudentMentoringScheduleResource::STATUS_MAP[$this->status] ?? 'Dijadwalkan',
        ];
    }
}
