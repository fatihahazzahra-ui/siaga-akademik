<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('early_warnings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('warning_rule_id')
                ->constrained('warning_rules')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('student_id')
                ->constrained('student_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('lecturer_id')
                ->constrained('lecturer_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('semester_id')
                ->nullable()
                ->constrained('semesters')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->decimal('nilai_terukur', 6, 2)->nullable();
            $table->string('deskripsi', 255);
            $table->enum('status', ['baru', 'dilihat', 'ditindaklanjuti', 'selesai'])->default('baru');
            $table->timestamps();

            $table->index('warning_rule_id', 'idx_early_warnings_rule');
            $table->index('student_id', 'idx_early_warnings_student');
            $table->index('lecturer_id', 'idx_early_warnings_lecturer');
            $table->index('semester_id', 'idx_early_warnings_semester');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('early_warnings');
    }
};
