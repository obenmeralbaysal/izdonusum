<?php

use App\Http\Controllers\CourseController;
use App\Http\Controllers\BrandController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    DB::select('select 1');
    return response()->json(['status' => 'ok'])->header('Cache-Control', 'no-store');
});

Route::get('/akademi/egitimler', CourseController::class);
Route::get('/marka', [BrandController::class, 'show']);
Route::get('/marka/{kind}/{hash}', [BrandController::class, 'asset'])->whereIn('kind', ['logo', 'favicon'])->where('hash', '[0-9a-f]{64}');
