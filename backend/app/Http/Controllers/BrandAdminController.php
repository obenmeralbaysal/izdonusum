<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class BrandAdminController
{
    private function signedIn(Request $request): bool
    {
        $version = $request->session()->get('brand_admin_version');
        return is_string($version) && $version === DB::table('brand_admin')->where('id', 1)->value('version');
    }

    public function sessionInfo(Request $request)
    {
        return response()->json(['authenticated' => $this->signedIn($request), 'csrf' => $request->session()->token()])->header('Cache-Control', 'no-store');
    }

    public function login(Request $request)
    {
        $request->validate(['password' => 'required|string|max:72']);
        $admin = DB::table('brand_admin')->where('id', 1)->first();
        abort_unless($admin && Hash::check($request->string('password')->toString(), $admin->password_hash), 401, 'Giriş bilgisi geçersiz.');
        $request->session()->regenerate();
        $request->session()->put('brand_admin_version', $admin->version);
        return $this->sessionInfo($request);
    }

    public function logout(Request $request)
    {
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return $this->sessionInfo($request);
    }

    public function save(Request $request)
    {
        abort_unless($this->signedIn($request), 401);
        $input = $request->validate([
            'name' => 'required|string|max:80', 'primary' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'accent' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'logo' => 'nullable|file|mimetypes:image/png,image/jpeg,image/webp|max:512|dimensions:max_width=2400,max_height=2400',
            'favicon' => 'nullable|file|mimetypes:image/png,image/webp|max:128|dimensions:ratio=1,max_width=512,max_height=512',
            'remove_logo' => 'sometimes|boolean', 'remove_favicon' => 'sometimes|boolean',
        ]);
        $changes = ['display_name' => $input['name'], 'primary_color' => strtolower($input['primary']), 'accent_color' => strtolower($input['accent'])];
        foreach (['logo', 'favicon'] as $kind) {
            $file = $request->file($kind);
            $remove = $request->boolean('remove_'.$kind);
            if ($file && $remove) throw ValidationException::withMessages([$kind => 'Yeni görsel yükleme veya kaldırma seçeneklerinden birini seçin.']);
            if ($file || $remove) {
                $bytes = $file ? file_get_contents($file->getRealPath()) : null;
                $changes[$kind.'_data'] = $file ? base64_encode($bytes) : null;
                $changes[$kind.'_type'] = $file?->getMimeType();
                $changes[$kind.'_hash'] = $file ? hash('sha256', $bytes) : null;
            }
        }
        DB::table('branding')->where('id', 1)->update($changes);
        return (new BrandController)->show();
    }
}
