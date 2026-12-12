<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_parents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('student_profiles')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
            $table->foreignId('parent_id')
                ->constrained('parent_profiles')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
            $table->enum('hubungan', ['ayah', 'ibu', 'wali']);
            $table->timestamps();

            $table->unique(['student_id', 'parent_id'], 'uq_student_parents_pair');
            $table->index('parent_id', 'idx_student_parents_parent');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_parents');
    }
};
