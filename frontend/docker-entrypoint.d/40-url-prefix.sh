#!/bin/sh
set -eu

URL_PREFIX="${URL_PREFIX:-}"
if ! printf '%s\n' "$URL_PREFIX" | grep -Eq '^(/[A-Za-z0-9_-]+)*$'; then
  echo 'URL_PREFIX must be empty or a path such as /feedtrack, without a trailing slash.' >&2
  exit 1
fi

# Keep the original build so a container restart can safely change the prefix.
cp -R /opt/frontend-template/. /usr/share/nginx/html/
find /usr/share/nginx/html -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' \) \
  -exec sed -i "s|/__INVENTORY_URL_PREFIX__/|$URL_PREFIX/|g" {} +

# Local Compose reaches Nginx directly; Caddy already strips the prefix in production.
: > /etc/nginx/url-prefix.conf
if [ -n "$URL_PREFIX" ]; then
  printf 'location = %s { return 308 %s/; }\nlocation %s/ { rewrite ^%s/(.*)$ /$1 last; }\n' \
    "$URL_PREFIX" "$URL_PREFIX" "$URL_PREFIX" "$URL_PREFIX" > /etc/nginx/url-prefix.conf
fi
