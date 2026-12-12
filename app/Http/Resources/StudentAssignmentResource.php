<?php

namespace App\Http\Resources;

use App\Support\IndonesianDate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Carbon;

class StudentAssignmentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $submission = $this->submissions->first();
        $rawStatus = $submission?->status ?? 'belum_dikumpulkan';

        $status = match ($rawStatus) {
            'dinilai' => 'Selesai',
            'dikumpulkan' => 'Dikerjakan',
            default => 'Belum Dikerjakan',
        };

        $deadline = $this->deadline ? Carbon::parse($this->deadline) : null;
        $sisaHari = $deadline
            ? (int) Carbon::today()->diffInDays($deadline->copy()->startOfDay(), false)
            : 0;

        if ($status === 'Selesai') {
            $prioritas = 'Sedang';
        } elseif ($sisaHari <= 3) {
            $prioritas = 'Tinggi';
        } elseif ($sisaHari <= 7) {
            $prioritas = 'Sedang';
        } else {
            $prioritas = 'Rendah';
        }

        return [
            'id' => $this->id,
            'judul' => $this->judul,
            'mk' => $this->course?->nama ?? '-',
            'deadline' => IndonesianDate::shortDate($deadline),
            'sisaHari' => $sisaHari,
            'status' => $status,
            'prioritas' => $prioritas,
        ];
    }
}
