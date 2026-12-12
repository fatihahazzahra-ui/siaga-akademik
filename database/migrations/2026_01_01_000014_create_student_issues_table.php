<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_issues', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('student_profiles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('issue_category_id')
                ->constrained('issue_categories')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->string('judul', 150);
            $table->text('isi');
            $table->enum('status', ['baru', 'ditinjau', 'ditindaklanjuti', 'selesai'])->default('baru');
            $table->timestamps();

            $table->index('student_id', 'idx_student_issues_student');
            $table->index('issue_category_id', 'idx_student_issues_category');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_issues');
    }
};
