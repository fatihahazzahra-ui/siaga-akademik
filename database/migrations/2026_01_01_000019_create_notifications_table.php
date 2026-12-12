<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('penerima_user_id')
                ->constrained('users')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
            $table->string('judul', 150);
            $table->text('pesan');
            $table->string('tipe', 50);
            $table->timestamp('dibaca_at')->nullable();
            $table->timestamps();

            $table->index('penerima_user_id', 'idx_notifications_penerima');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
