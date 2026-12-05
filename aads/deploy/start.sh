#!/bin/sh
# Fills in the nginx config and starts nginx in the foreground.
set -e
RESOLVER=$(awk '/^nameserver/ { print $2; exit }' /etc/resolv.conf)
sed -e "s/__PORT__/${PORT:-8080}/" \
    -e "s/__RESOLVER__/${RESOLVER:-1.1.1.1}/" \
    -e "s/__CMS__/${CMS_HOST:-aama-aads-cms-9dca.roarai.app}/" \
    -e "s/__SCHEME__/${CMS_SCHEME:-https}/g" \
    ${TEMPLATE:-/etc/aads/nginx.conf.template} > /tmp/nginx.conf
exec nginx -c /tmp/nginx.conf -g 'daemon off;'
