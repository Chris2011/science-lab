# syntax=docker/dockerfile:1
#
# Science Lab in a container: the production build served by nginx.
#   docker build -t science-lab .      docker run --rm -p 127.0.0.1:8080:80 science-lab
# Or simply: docker compose up --build   (see compose.yaml)

FROM node:22-bookworm-slim AS deps
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
# --ignore-scripts: no git hooks inside the image
RUN npm ci --no-audit --no-fund --ignore-scripts

FROM deps AS build
COPY --chown=node:node . .
RUN npm run build

FROM nginx:1.29-alpine AS static
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -q --spider http://localhost/ || exit 1
