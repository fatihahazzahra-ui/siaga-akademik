<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('student_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('semester_id')
                ->constrained('semesters')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->decimal('ips', 4, 2)->nullable();
            $table->unsignedTinyInteger('sks_diambil');
            $table->unsignedTinyInteger('sks_lulus')->nullable();
            $table->enum('status', ['berjalan', 'selesai'])->default('berjalan');
            $table->timestamps();

            $table->unique(['student_id', 'semester_id'], 'uq_academic_records_student_semester');
            $table->index('semester_id', 'idx_academic_records_semester');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('academic_records');
    }
};
