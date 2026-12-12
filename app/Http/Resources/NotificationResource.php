<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    private const TIPE_META = [
        'peringatan' => ['kategori' => 'Peringatan', 'icon' => 'alert', 'color' => 'red'],
        'jadwal' => ['kategori' => 'Pendampingan', 'icon' => 'calendar', 'color' => 'purple'],
        'laporan' => ['kategori' => 'Laporan', 'icon' => 'doc', 'color' => 'gold'],
        'konsentasi' => ['kategori' => 'Sistem', 'icon' => 'check', 'color' => 'green'],
        'umum' => ['kategori' => 'Akademik', 'icon' => 'doc', 'color' => 'blue'],
    ];

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $meta = self::TIPE_META[$this->tipe] ?? self::TIPE_META['umum'];

        return [
            'id' => $this->id,
            'kategori' => $meta['kategori'],
            'icon' => $meta['icon'],
            'color' => $meta['color'],
            'title' => $this->judul,
            'desc' => $this->pesan,
            'time' => $this->created_at
                ? $this->created_at->locale('id')->diffForHumans()
                : '-',
            'unread' => $this->dibaca_at === null,
        ];
    }
}
