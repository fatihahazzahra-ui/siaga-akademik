<?php

namespace App\Http\Resources;

use App\Support\IndonesianDate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MentoringHistoryResource extends JsonResource
{
    private const FOLLOW_UP_STATUS_MAP = [
        'menunggu' => 'Menunggu',
        'dikerjakan' => 'Dikerjakan',
        'selesai' => 'Selesai',
    ];

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $followUp = $this->followUps->first();

        return [
            'id' => $this->id,
            'tanggal' => IndonesianDate::shortDate($this->jadwal),
            'topik' => $this->topik ?? 'Konsultasi Akademik',
            'status' => StudentMentoringScheduleResource::STATUS_MAP[$this->status] ?? 'Selesai',
            'catatan' => $this->hasil_pembahasan ?? 'Belum ada catatan pembahasan.',
            'arahan' => $followUp?->rincian_tindak_lanjut ?? 'Ikuti arahan dosen wali pada sesi konsultasi.',
            'tindakLanjut' => self::FOLLOW_UP_STATUS_MAP[$followUp?->status ?? 'selesai'] ?? 'Selesai',
        ];
    }
}
