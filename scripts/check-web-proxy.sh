#!/bin/sh
set -eu

case "${WEB_PROXY_KEY:-}" in
    *[!a-zA-Z0-9_-]*|'') echo >&2 'WEB_PROXY_KEY must be a shared base64url or hexadecimal secret.'; exit 1 ;;
esac
if [ "${#WEB_PROXY_KEY}" -lt 32 ]; then
    echo >&2 'WEB_PROXY_KEY must be at least 32 characters.'
    exit 1
fi
