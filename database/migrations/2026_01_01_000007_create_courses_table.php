<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->string('kode', 15)->unique('uq_courses_kode');
            $table->string('nama', 150);
            $table->unsignedTinyInteger('sks');
            $table->unsignedTinyInteger('semester_tingkat');
            $table->enum('program_studi', ['Ilmu Komputer', 'Pendidikan Ilmu Komputer']);
            $table->enum('jenis', ['wajib', 'pilihan'])->default('wajib');
            $table->text('deskripsi')->nullable();
            $table->timestamps();

            $table->index('semester_tingkat', 'idx_courses_tingkat');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
