<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class CourseController
{
    public function __invoke(): JsonResponse
    {
        $courses = DB::table('courses')
            ->whereRaw('published_at <= CURRENT_TIMESTAMP')
            ->orderByDesc('published_at')
            ->orderBy('id')
            ->get(['slug', 'title', 'summary']);

        return response()->json(['data' => $courses]);
    }
}
