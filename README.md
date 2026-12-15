# İz Bütüncül

Kurumsal site, Akademi ve KaçtaNerde randevu bağlantısı için Docker Compose projesi. Next.js arayüzü ve Tailwind CSS, Laravel API ve PostgreSQL ile birlikte çalışır.

## Başlatma

Docker Compose v2 veya üstü ve OpenSSL gerekir.

```sh
sh infra/init-env.sh
docker compose up -d --build --wait
```

Kurulum her ortam için ayrı bir Laravel anahtarı ve veritabanı parolası üretir. Bunlar Git dışında kalan `.env` dosyasındadır. Kurulum komutunu tekrar çalıştırdığınızda mevcut değerler korunur. PostgreSQL verileri `pgdata` biriminde saklanır. Başlangıçta `migrate` servisi bekleyen veritabanı geçişlerini uygular.

Ana sayfa [localhost:8080](http://localhost:8080) adresinde açılır.

| Yol | İşlev |
| --- | --- |
| `/` | Yapım aşamasında sayfası |
| `/akademi` | PostgreSQL’de yayın tarihi gelmiş eğitimlerin listesi |
| `/randevu` | Kuruma ait randevu adresi ayarlandığında yönlendirme |
| `/admin` | Logo, favicon, marka adı ve renk yönetimi |
| `/api/akademi/egitimler` | Yayımlanmış eğitimlerin başlığı, kısa açıklaması ve kalıcı adı |
| `/api/health` | Laravel’den PostgreSQL’e bağlantı kontrolü |

## Alan adı ve randevu bağlantısı

Sunucuda `APP_URL=https://izbutuncul.com` olarak ayarlanır. `web` servisi varsayılan olarak `127.0.0.1:8080` üzerinde dinler. Alan adının HTTPS trafiği sunucudaki ters vekil üzerinden bu porta iletilmelidir. Gerekirse port `WEB_PORT` ile değiştirilebilir. API ve veritabanı Docker ağındadır. Arayüz `/api/` isteklerini Laravel’e iletir.

Randevu adresi `https://randevu.izbutuncul.com` olarak ayrılmıştır. KaçtaNerde tarafında bu alan adı için HTTPS, İz Bütüncül markası ve kurum erişimi doğrulandıktan sonra `.env` içinde `BOOKING_URL=https://randevu.izbutuncul.com/` ayarlanır ve `docker compose up -d web` çalıştırılır. Ana sayfadaki randevu düğmesi ile `/randevu` aynı adresi kullanır. Alan boşken ana sayfa yapım aşamasında kalır ve randevu sayfası açılış durumunu gösterir.

## Geliştirme kapsamı

Marka yöneticisinin parolasını sunucuda `docker compose exec api php artisan brand:password` ile ayarlayın. Parola komutta gizli olarak sorulur. Değişiklik mevcut yönetim oturumlarını kapatır. Üretimde `SESSION_SECURE_COOKIE=true` kullanılır. Yönetim paneli ana alan adında, danışan portalı randevu alt alanındadır. İki ekran aynı marka kaydını okur.

Web sunucusunda Nginx ve Certbot kullanılır. İlk alan adı doğrulaması sırasında `infra/nginx/uygulamalar.conf` ve `infra/nginx/sertifika-oncesi.conf` birlikte yüklenir. Üç alan adı yeni sunucuya çözüldüğünde sunucuda `bash infra/enable-https.sh` sertifikayı alır, HTTPS yapılandırmasını etkinleştirir ve randevu hizmeti yanıt verdiğinde ana sayfadaki randevu bağlantısını açar. Sertifika yenilemelerini Certbot yönetir.

Markalı randevu portalı ortak KaçtaNerde sistemindeki kurum üyeliğiyle çalışır. Kurumun danışanları kendi randevularını, paketlerini ve KaçtaNerde’nin sunduğu ofis iletişim bilgilerini görür. Yerleşik danışan akışı ofis üzerinden randevu talebine yönlendirir. Ana sitedeki marka yöneticisi yalnızca görünümü yönetir.

Bu sürüm kurumsal girişi, Akademi kataloğunu ve randevu yönlendirmesini içerir. Ortak giriş, tek paket ve hak bakiyesi, korumalı video oynatma, ders ilerlemesi ve videodan ilgili uzmana randevu alma sonraki geliştirme adımlarıdır.

GitHub Actions her gönderimde Docker imajlarını derler ve uygulamayı boş bir PostgreSQL veritabanıyla çalıştırır. Testler web sayfalarını, sağlık kontrolünü, eğitimlerin yayın kurallarını ve randevu yönlendirmesini kapsar.
