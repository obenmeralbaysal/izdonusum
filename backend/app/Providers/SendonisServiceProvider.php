<?php

namespace App\Providers;

use App\Mail\SendonisTransport;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\ServiceProvider;

class SendonisServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        config([
            'mail.default' => 'sendonis',
            'mail.from' => ['address' => 'bildirim@izbutuncul.com', 'name' => 'İz Bütüncül'],
            'mail.mailers.sendonis' => [
                'transport' => 'sendonis',
                'key' => env('SENDONIS_API_KEY'),
            ],
        ]);
    }

    public function boot(): void
    {
        Mail::extend('sendonis', fn (array $config) => new SendonisTransport((string) $config['key']));
    }
}
