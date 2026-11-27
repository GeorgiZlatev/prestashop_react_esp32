FROM nginx:alpine
COPY dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN date +%s > /usr/share/nginx/html/version.txt
EXPOSE 80
