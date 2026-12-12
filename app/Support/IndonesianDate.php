<?php

namespace App\Support;

use Carbon\CarbonInterface;

class IndonesianDate
{
    private const BULAN = [
        1 => 'Jan',
        2 => 'Feb',
        3 => 'Mar',
        4 => 'Apr',
        5 => 'Mei',
        6 => 'Jun',
        7 => 'Jul',
        8 => 'Agu',
        9 => 'Sep',
        10 => 'Okt',
        11 => 'Nov',
        12 => 'Des',
    ];

    private const HARI = [
        0 => 'Minggu',
        1 => 'Senin',
        2 => 'Selasa',
        3 => 'Rabu',
        4 => 'Kamis',
        5 => 'Jumat',
        6 => 'Sabtu',
    ];

    public static function shortDate(?CarbonInterface $date): string
    {
        if (! $date) {
            return '-';
        }

        $bulan = self::BULAN[$date->month] ?? $date->format('M');

        return "{$date->day} {$bulan} {$date->year}";
    }

    public static function dayName(?CarbonInterface $date): string
    {
        if (! $date) {
            return '-';
        }

        return self::HARI[$date->dayOfWeek] ?? '-';
    }

    public static function dayAndShortDate(?CarbonInterface $date): string
    {
        if (! $date) {
            return '-';
        }

        return self::dayName($date) . ', ' . self::shortDate($date);
    }

    public static function sessionTimeRange(?CarbonInterface $date): string
    {
        if (! $date) {
            return '-';
        }

        $start = $date->format('H.i');
        $end = $date->copy()->addHour()->format('H.i');

        return "{$start} – {$end}";
    }
}
