<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_grades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_record_id')
                ->constrained('academic_records')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('course_id')
                ->constrained('courses')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->enum('nilai_huruf', ['A', 'AB', 'B', 'BC', 'C', 'D', 'E'])->nullable();
            $table->decimal('bobot_nilai', 3, 2)->nullable();
            $table->enum('status', ['berjalan', 'lulus', 'tidak_lulus'])->default('berjalan');
            $table->timestamps();

            $table->unique(['academic_record_id', 'course_id'], 'uq_course_grades_record_course');
            $table->index('course_id', 'idx_course_grades_course');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('course_grades');
    }
};
