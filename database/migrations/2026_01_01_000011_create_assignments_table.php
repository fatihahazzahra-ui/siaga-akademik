<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')
                ->constrained('courses')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('semester_id')
                ->constrained('semesters')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->string('judul', 150);
            $table->text('deskripsi')->nullable();
            $table->dateTime('deadline');
            $table->foreignId('dibuat_oleh')
                ->constrained('users')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->timestamps();

            $table->index('course_id', 'idx_assignments_course');
            $table->index('semester_id', 'idx_assignments_semester');
            $table->index('dibuat_oleh', 'idx_assignments_dibuat');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assignments');
    }
};
