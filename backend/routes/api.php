<?php

use App\Http\Controllers\CourseController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    DB::select('select 1');
    return response()->json(['status' => 'ok'])->header('Cache-Control', 'no-store');
});

Route::get('/akademi/egitimler', CourseController::class);
