#!/usr/bin/env bash
# Run on the origin after the registrar delegates izbutuncul.com to Cloudflare.
set -euo pipefail
cd "$(dirname "$0")/.."
certbot certonly --non-interactive --webroot -w /var/www/izbutuncul-acme \
  --cert-name izbutuncul.com -d izbutuncul.com -d www.izbutuncul.com -d randevu.izbutuncul.com \
  --keep-until-expiring --deploy-hook 'systemctl reload nginx'

site=/etc/nginx/sites-available/izbutuncul
backup=$(mktemp)
trap 'rm -f "$backup"' EXIT
cp "$site" "$backup"
cat infra/nginx/uygulamalar.conf infra/nginx/https.conf > "$site.next"
mv "$site.next" "$site"
if ! nginx -t || ! systemctl reload nginx; then
  cp "$backup" "$site"
  nginx -t && systemctl reload nginx
  exit 1
fi
# Reload returns before the new Nginx workers have taken over the listening socket.
probe=(curl --fail --silent --show-error --retry 5 --retry-all-errors --retry-delay 1 --connect-timeout 4 --max-time 12)
"${probe[@]}" --resolve izbutuncul.com:443:127.0.0.1 https://izbutuncul.com/api/health >/dev/null
"${probe[@]}" --resolve randevu.izbutuncul.com:443:127.0.0.1 https://randevu.izbutuncul.com/kurum-oturumu \
  | python3 -c 'import json,sys; session=json.load(sys.stdin); sys.exit(0 if session.get("authenticated") is False and session.get("csrf") else 1)'
if grep -q '^BOOKING_URL=' .env; then
  sed -i 's|^BOOKING_URL=.*|BOOKING_URL=https://randevu.izbutuncul.com/|' .env
else
  echo 'BOOKING_URL=https://randevu.izbutuncul.com/' >> .env
fi
docker compose up -d --wait --no-deps web
