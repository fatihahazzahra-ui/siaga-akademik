<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AcademicSemesterResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $semesterLabel = $this->semester
            ? "{$this->semester->tahun_ajaran} {$this->semester->ganjil_genap}"
            : '-';

        $ips = $this->getAttribute('computed_ips');
        $ipk = $this->getAttribute('computed_ipk');

        return [
            'semester' => $semesterLabel,
            'ips' => $ips !== null ? (float) $ips : null,
            'ipk' => (float) ($ipk ?? 0.0),
            'sks' => (int) $this->sks_diambil,
            'status' => $this->status === 'berjalan' ? 'Berjalan' : 'Selesai',
        ];
    }
}
