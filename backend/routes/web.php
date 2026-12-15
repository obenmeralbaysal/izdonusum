<?php

use App\Http\Controllers\BrandAdminController;
use Illuminate\Support\Facades\Route;

Route::prefix('api/yonetim')->group(function () {
    Route::get('oturum', [BrandAdminController::class, 'sessionInfo']);
    Route::post('giris', [BrandAdminController::class, 'login'])->middleware('throttle:8,1');
    Route::post('cikis', [BrandAdminController::class, 'logout']);
    Route::post('marka', [BrandAdminController::class, 'save']);
});
