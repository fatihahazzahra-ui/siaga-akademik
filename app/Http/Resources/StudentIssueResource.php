<?php

namespace App\Http\Resources;

use App\Support\IndonesianDate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentIssueResource extends JsonResource
{
    public const STATUS_MAP = [
        'baru' => 'Menunggu',
        'ditinjau' => 'Diproses',
        'ditindaklanjuti' => 'Diproses',
        'selesai' => 'Selesai',
    ];

    public static function formatCategory(?string $name): string
    {
        if (! $name) {
            return 'Lain-lain';
        }

        return ucfirst($name);
    }

    public static function formatCode(int $id): string
    {
        return sprintf('LRP-%04d', $id);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => self::formatCode((int) $this->id),
            'judul' => $this->judul,
            'kategori' => self::formatCategory($this->issueCategory?->nama),
            'tanggal' => IndonesianDate::shortDate($this->created_at),
            'status' => self::STATUS_MAP[$this->status] ?? 'Menunggu',
            'deskripsi' => $this->isi,
            'lampiran' => $this->getAttribute('lampiran_nama'),
        ];
    }
}
