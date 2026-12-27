# ADR-006: Docker image with nginx

- **Status:** accepted
- **Date:** 2026-12-26

## Context

The web version must run the same way on any server, without Node on that server.

## Decision

1. `Dockerfile` builds the app with Node in one stage and serves `dist/` with nginx in the last; nothing of Node or the sources is in the final image.
2. `docker/nginx.conf` sends `index.html` for unknown paths (client-side routes), caches the hashed assets for a year, never caches the app shell and sets security headers.
3. `compose.yaml` publishes the port only on `127.0.0.1`; on a server a reverse proxy in front does TLS.
4. `.dockerignore` keeps tests, docs, `node_modules` and the app shells out of the build context.

## Consequences

- `npm run docker:up` shows the production build locally the way the server runs it.
- A backend, if one comes, is a service of its own in `compose.yaml`, not part of this image.
