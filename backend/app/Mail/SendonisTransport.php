<?php

namespace App\Mail;

use Illuminate\Support\Facades\Http;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;

final class SendonisTransport extends AbstractTransport
{
    public function __construct(#[\SensitiveParameter] private readonly string $key)
    {
        parent::__construct();
    }

    public function __toString(): string
    {
        return 'sendonis';
    }

    protected function doSend(SentMessage $message): void
    {
        $email = $message->getOriginalMessage();
        if ($this->key === '') {
            throw new TransportException('Sendonis API anahtarı eksik.');
        }
        if (!$email instanceof Email || $email->getAttachments() || count($email->getFrom()) !== 1 || count($email->getReplyTo()) > 1) {
            throw new TransportException('Sendonis tek gönderici, en fazla bir yanıt adresi ve eksiz ileti gerektirir.');
        }

        $address = static fn (Address $item) => $item->getAddress();
        $response = Http::withToken($this->key)->acceptJson()->withoutRedirecting()
            ->connectTimeout(5)->timeout(20)
            ->withHeaders(['Idempotency-Key' => hash('sha256', $message->getMessageId())])
            ->post('https://api.sendonis.com/v1/messages', [
                'from' => $email->getFrom()[0]->toString(),
                'to' => array_map($address, $email->getTo()),
                'cc' => array_map($address, $email->getCc()),
                'bcc' => array_map($address, $email->getBcc()),
                'reply_to' => ($email->getReplyTo()[0] ?? null)?->toString(),
                'subject' => $email->getSubject(),
                'text' => $email->getTextBody(),
                'html' => $email->getHtmlBody(),
                'type' => 'transactional',
            ]);
        if (!$response->successful()) {
            throw new TransportException('Sendonis gönderimi reddetti. HTTP '.$response->status());
        }
    }
}
