# aads.aama.lk on Roar AI: the static site, plus /blog proxied to the AADS CMS.
# CMS_HOST (env) is the CMS's address; it defaults to its Roar address.
FROM nginx:1.30-alpine
COPY deploy/nginx.conf.template /etc/aads/nginx.conf.template
COPY deploy/start.sh /usr/local/bin/aads-start
COPY . /usr/share/nginx/html
RUN rm -rf /usr/share/nginx/html/deploy /usr/share/nginx/html/Dockerfile \
 && chown -R nginx:nginx /var/cache/nginx
USER nginx
ENV PORT=8080
EXPOSE 8080
CMD ["/usr/local/bin/aads-start"]
