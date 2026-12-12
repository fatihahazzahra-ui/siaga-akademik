<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mentoring_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('student_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('lecturer_id')
                ->constrained('lecturer_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('early_warning_id')
                ->nullable()
                ->constrained('early_warnings')
                ->cascadeOnUpdate()
                ->nullOnDelete();
            $table->dateTime('jadwal');
            $table->enum('metode', ['tatap-muka', 'daring', 'telepon']);
            $table->string('topik', 150)->nullable();
            $table->text('hasil_pembahasan')->nullable();
            $table->enum('status', ['terjadwal', 'selesai', 'dibatalkan'])->default('terjadwal');
            $table->timestamps();

            $table->index('student_id', 'idx_mentoring_student');
            $table->index('lecturer_id', 'idx_mentoring_lecturer');
            $table->index('early_warning_id', 'idx_mentoring_warning');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mentoring_sessions');
    }
};
