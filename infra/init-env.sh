#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
if [ -e .env ]; then
    echo "Mevcut .env kullanılıyor."
    exit 0
fi
umask 077
temp_file=$(mktemp .env.tmp.XXXXXXXX)
trap 'rm -f "$temp_file"' EXIT
app_key=$(openssl rand -base64 32)
db_password=$(openssl rand -hex 32)
cat > "$temp_file" <<EOF
APP_KEY=base64:$app_key
DB_PASSWORD=$db_password
APP_URL=http://localhost:8080
WEB_BIND=127.0.0.1
WEB_PORT=8080
BOOKING_URL=
EOF
ln "$temp_file" .env
echo ".env hazır."
