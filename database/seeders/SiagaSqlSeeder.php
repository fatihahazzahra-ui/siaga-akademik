<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use RuntimeException;

class SiagaSqlSeeder extends Seeder
{
    public function run(): void
    {
        $sqlPath = database_path('sql/siaga_akademik.sql');

        if (! File::exists($sqlPath)) {
            throw new RuntimeException("File SQL tidak ditemukan: {$sqlPath}");
        }

        $sql = File::get($sqlPath);

        preg_match_all(
            '/^INSERT\s+INTO\s+`[^`]+`\s*\([^)]+\)\s+VALUES\s*[\s\S]*?\);\s*$/m',
            $sql,
            $matches
        );

        $statements = $matches[0] ?? [];

        if (count($statements) !== 20) {
            throw new RuntimeException(
                'Jumlah blok INSERT di siaga_akademik.sql tidak sesuai (ditemukan: ' . count($statements) . ', diharapkan: 20).'
            );
        }

        DB::transaction(function () use ($statements) {
            foreach ($statements as $statement) {
                DB::unprepared($statement);
            }
        });
    }
}
