<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('warning_rules', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 150);
            $table->enum('jenis', [
                'ips_turun',
                'ipk_turun',
                'kehadiran_dibawah_batas',
                'tugas_belum_dikumpulkan',
                'sks_terlambat',
                'laporan_kendala',
            ]);
            $table->decimal('ambang_batas', 6, 2);
            $table->string('deskripsi', 255)->nullable();
            $table->enum('tingkat_prioritas', ['rendah', 'sedang', 'tinggi', 'kritis'])->default('sedang');
            $table->boolean('is_aktif')->default(true);
            $table->timestamps();

            $table->index('jenis', 'idx_warning_rules_jenis');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('warning_rules');
    }
};
