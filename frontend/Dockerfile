FROM node:25-bookworm-slim@sha256:81db02c4b671288a03915da9534dbd54f96d0e7c24d80ccc54f5b36b2e684370 AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . ./
# Render this build-time marker from URL_PREFIX when the container starts.
RUN URL_PREFIX=/__INVENTORY_URL_PREFIX__ npm run build

FROM nginx:stable-alpine@sha256:caf4e1e032a20f9c3c5e28fc7f25ffd768ad8677b4975c54193075997b3a97e3 AS production
RUN apk upgrade --no-cache

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /opt/frontend-template
COPY docker-entrypoint.d/40-url-prefix.sh /docker-entrypoint.d/40-url-prefix.sh
RUN chmod +x /docker-entrypoint.d/40-url-prefix.sh

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
