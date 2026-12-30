FROM node:26.15.1-trixie-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM scratch AS source
COPY --chmod=644 package.json pnpm-lock.yaml pnpm-workspace.yaml /
COPY --chmod=644 next.config.ts postcss.config.mjs tsconfig.json /
COPY --chmod=u=rwX,go=rX app /app
COPY --chmod=u=rwX,go=rX components /components
COPY --chmod=u=rwX,go=rX lib /lib

FROM base AS deps
RUN npm install --global pnpm@11.29.1 --no-audit --no-fund
COPY --from=source /package.json /pnpm-lock.yaml /pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY --from=source / ./
RUN pnpm build

FROM base AS packaged
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
USER node
RUN node -e "require('pg')"

FROM packaged AS migration
COPY --chown=root:node --chmod=u=rX,g=rX,o= migrations/bootstrap.mjs migrations/run.mjs migrations/*.sql ./migrations/
CMD ["node", "migrations/run.mjs"]

FROM packaged AS runtime
COPY --chown=node:node public ./public
COPY --from=build --chown=node:node /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
