<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

Artisan::command('brand:password {--stdin}', function () {
    $password = $this->option('stdin') ? rtrim((string) fgets(STDIN), "\r\n") : $this->secret('Yeni yönetici parolası');
    if (!is_string($password) || strlen($password) < 14 || strlen($password) > 72) {
        $this->error('14–72 bayt uzunluğunda bir parola girin.');
        return 1;
    }
    DB::table('brand_admin')->updateOrInsert(['id' => 1], ['password_hash' => Hash::make($password), 'version' => (string) Str::uuid()]);
    $this->info('Yönetici parolası güncellendi.');
});
