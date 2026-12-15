<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::table('branding')->where('id', 1)->where('display_name', 'İz Dönüşüm')
            ->update(['display_name' => 'İz Bütüncül']);
    }

    public function down(): void
    {
        DB::table('branding')->where('id', 1)->where('display_name', 'İz Bütüncül')
            ->update(['display_name' => 'İz Dönüşüm']);
    }
};
