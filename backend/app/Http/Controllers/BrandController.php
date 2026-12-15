<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;

class BrandController
{
    public function show()
    {
        $row = DB::table('branding')->where('id', 1)->firstOrFail(['display_name', 'primary_color', 'accent_color', 'logo_hash', 'favicon_hash']);
        $assetUrl = fn ($kind, $hash) => $hash ? '/api/marka/'.$kind.'/'.$hash : null;
        return response()->json([
            'name' => $row->display_name, 'primary' => $row->primary_color, 'accent' => $row->accent_color,
            'logo' => $assetUrl('logo', $row->logo_hash), 'favicon' => $assetUrl('favicon', $row->favicon_hash),
        ])->header('Cache-Control', 'no-store');
    }

    public function asset(string $kind, string $hash)
    {
        abort_unless(in_array($kind, ['logo', 'favicon'], true), 404);
        $row = DB::table('branding')->where('id', 1)->where($kind.'_hash', $hash)->firstOrFail([$kind.'_data', $kind.'_type']);
        return response(base64_decode($row->{$kind.'_data'}, true), 200, [
            'Content-Type' => $row->{$kind.'_type'}, 'X-Content-Type-Options' => 'nosniff', 'Cache-Control' => 'public, max-age=31536000, immutable',
        ]);
    }
}
