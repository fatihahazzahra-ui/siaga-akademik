<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdvisorInfoResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'nama' => $this->user?->name ?? '-',
            'nip' => $this->nip ?? '-',
            'email' => $this->user?->email ?? '-',
            'office' => $this->alamat ?? '-',
            'jam' => 'Selasa & Kamis, 09.00–11.30',
        ];
    }
}
