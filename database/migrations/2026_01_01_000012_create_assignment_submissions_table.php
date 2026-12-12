<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assignment_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assignment_id')
                ->constrained('assignments')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
            $table->foreignId('student_id')
                ->constrained('student_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->enum('status', ['belum_dikumpulkan', 'dikumpulkan', 'terlambat', 'dinilai'])->default('belum_dikumpulkan');
            $table->dateTime('dikumpulkan_at')->nullable();
            $table->string('file_path', 255)->nullable();
            $table->decimal('nilai', 5, 2)->nullable();
            $table->text('umpan_balik')->nullable();
            $table->timestamps();

            $table->unique(['assignment_id', 'student_id'], 'uq_assignment_submissions_pair');
            $table->index('student_id', 'idx_submissions_student');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assignment_submissions');
    }
};
