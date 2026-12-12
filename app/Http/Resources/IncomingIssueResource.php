<?php

namespace App\Http\Resources;

use App\Support\IndonesianDate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IncomingIssueResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => StudentIssueResource::formatCode((int) $this->id),
            'mahasiswa' => $this->student?->user?->name ?? '-',
            'nim' => $this->student?->nim ?? '-',
            'kategori' => StudentIssueResource::formatCategory($this->issueCategory?->nama),
            'tanggal' => IndonesianDate::shortDate($this->created_at),
            'status' => StudentIssueResource::STATUS_MAP[$this->status] ?? 'Menunggu',
            'deskripsi' => $this->isi,
        ];
    }
}
