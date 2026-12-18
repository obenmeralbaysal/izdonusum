<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('branding', function (Blueprint $table) {
            $table->id();
            $table->string('display_name');
            $table->string('primary_color', 7);
            $table->string('accent_color', 7);
            foreach (['logo', 'favicon'] as $asset) {
                $table->text($asset.'_data')->nullable();
                $table->string($asset.'_type')->nullable();
                $table->string($asset.'_hash', 64)->nullable();
            }
        });
        DB::table('branding')->insert(['id' => 1, 'display_name' => 'İz Dönüşüm', 'primary_color' => '#694326', 'accent_color' => '#c5a17a']);
        Schema::create('brand_admin', function (Blueprint $table) {
            $table->id();
            $table->string('password_hash');
            $table->uuid('version');
        });
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('brand_admin');
        Schema::dropIfExists('branding');
    }
};
