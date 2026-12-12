<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->unique('uq_student_profiles_user_id')
                ->constrained('users')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
            $table->string('nim', 20)->unique('uq_student_profiles_nim');
            $table->unsignedSmallInteger('angkatan');
            $table->enum('program_studi', ['Ilmu Komputer', 'Pendidikan Ilmu Komputer']);
            $table->enum('status', ['aktif', 'cuti', 'nonaktif', 'lulus'])->default('aktif');
            $table->enum('jenis_kelamin', ['L', 'P'])->nullable();
            $table->date('tanggal_lahir')->nullable();
            $table->string('telepon', 20)->nullable();
            $table->string('alamat', 255)->nullable();
            $table->foreignId('supervisor_lecturer_id')
                ->constrained('lecturer_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->timestamps();

            $table->index('supervisor_lecturer_id', 'idx_student_profiles_supervisor');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_profiles');
    }
};
