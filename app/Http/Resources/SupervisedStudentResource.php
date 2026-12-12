<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SupervisedStudentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $sksTempuh = (int) ($this->getAttribute('computed_sks_tempuh') ?? 0);
        $sksTotal = (int) ($this->getAttribute('computed_sks_total') ?? 24);

        return [
            'nim' => $this->nim,
            'nama' => $this->user?->name ?? '-',
            'ipk' => (float) ($this->getAttribute('computed_ipk') ?? 0.0),
            'sks' => "{$sksTempuh}/{$sksTotal}",
            'kehadiran' => (int) ($this->getAttribute('computed_kehadiran') ?? 96),
            'status' => (string) ($this->getAttribute('computed_status') ?? 'Aman'),
            'angkatan' => (string) $this->angkatan,
        ];
    }
}
