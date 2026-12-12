<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mentoring_follow_ups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mentoring_session_id')
                ->constrained('mentoring_sessions')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
            $table->text('rincian_tindak_lanjut');
            $table->date('tenggat')->nullable();
            $table->enum('status', ['menunggu', 'dikerjakan', 'selesai'])->default('menunggu');
            $table->dateTime('selesai_at')->nullable();
            $table->timestamps();

            $table->index('mentoring_session_id', 'idx_followups_session');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mentoring_follow_ups');
    }
};
