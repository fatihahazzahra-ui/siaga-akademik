<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lecturer_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->unique('uq_lecturer_profiles_user_id')
                ->constrained('users')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
            $table->string('nip', 30)->unique('uq_lecturer_profiles_nip');
            $table->enum('jabatan_akademik', ['Asisten Ahli', 'Lektor', 'Lektor Kepala', 'Profesor'])->nullable();
            $table->enum('program_studi', ['Ilmu Komputer', 'Pendidikan Ilmu Komputer']);
            $table->string('telepon', 20)->nullable();
            $table->string('alamat', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lecturer_profiles');
    }
};
