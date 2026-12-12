<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parent_access_consents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('student_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('parent_id')
                ->constrained('parent_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->enum('cakupan_data', [
                'ringkasan_akademik',
                'nilai',
                'kehadiran',
                'tugas',
                'laporan_kendala',
                'pendampingan',
            ]);
            $table->enum('status', ['disetujui', 'ditolak', 'dicabut'])->default('disetujui');
            $table->timestamp('disetujui_at')->nullable();
            $table->timestamp('dicabut_at')->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'parent_id', 'cakupan_data'], 'uq_consents_scope');
            $table->index('parent_id', 'idx_consents_parent');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parent_access_consents');
    }
};
