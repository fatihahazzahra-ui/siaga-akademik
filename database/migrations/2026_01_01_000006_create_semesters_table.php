<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('semesters', function (Blueprint $table) {
            $table->id();
            $table->string('tahun_ajaran', 9);
            $table->enum('ganjil_genap', ['Ganjil', 'Genap']);
            $table->date('tanggal_mulai');
            $table->date('tanggal_selesai');
            $table->boolean('is_aktif')->default(false);
            $table->timestamps();

            $table->unique(['tahun_ajaran', 'ganjil_genap'], 'uq_semesters_term');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('semesters');
    }
};
