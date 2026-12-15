#!/usr/bin/env bash
set -euo pipefail
origin=${1:-http://127.0.0.1:8080}
tmpdir=$(mktemp -d)
trap 'rm -rf "$tmpdir"' EXIT
cookie="$tmpdir/cookies"
csrf() { curl -fsS -c "$cookie" -b "$cookie" "$origin/api/yonetim/oturum" | jq -er '.csrf'; }
token=$(csrf)
curl -fsS "$origin/admin" -o "$tmpdir/admin"
grep -Fq 'Marka yönetimi' "$tmpdir/admin"
status=$(curl -sS -o /dev/null -w '%{http_code}' -b "$cookie" -H "X-CSRF-TOKEN: $token" -H 'Accept: application/json' -d 'name=Test' "$origin/api/yonetim/marka")
test "$status" = 401
pw=$(openssl rand -hex 18)
echo "$pw" | docker compose exec -T api php artisan brand:password --stdin
token=$(curl -fsS -b "$cookie" -c "$cookie" -H "X-CSRF-TOKEN: $token" -H 'Accept: application/json' --data-urlencode "password=$pw" "$origin/api/yonetim/giris" | jq -er 'select(.authenticated).csrf')
printf %s 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/Z5kAAAAASUVORK5CYII=' | base64 -d > "$tmpdir/mark.png"
curl -fsS -b "$cookie" -c "$cookie" -H "X-CSRF-TOKEN: $token" -H 'Accept: application/json' -F 'name=Test Kurumu' -F 'primary=#123456' -F 'accent=#ffaa00' -F "logo=@$tmpdir/mark.png;type=image/png" -F "favicon=@$tmpdir/mark.png;type=image/png" "$origin/api/yonetim/marka" > "$tmpdir/brand.json"
asset=$(jq -er 'select(.primary=="#123456" and .name=="Test Kurumu").logo' "$tmpdir/brand.json")
curl -fsS "$origin$asset" -o "$tmpdir/saved.png"
cmp "$tmpdir/saved.png" "$tmpdir/mark.png"
for path in / /kurum-randevu; do
  curl -fsS "$origin$path" -o "$tmpdir/page"
  grep -Fq 'Test Kurumu' "$tmpdir/page"
  grep -Fq "$asset" "$tmpdir/page"
done
curl -fsS -b "$cookie" -H "X-CSRF-TOKEN: $token" -X POST "$origin/api/yonetim/cikis" | jq -e '.authenticated == false'
