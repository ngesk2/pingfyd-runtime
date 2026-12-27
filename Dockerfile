# pingfyd-runtime: commit service image
# Rewritten 2026-12-27 (repo presence audit cure). The previous version
# copied a root package.json and a runtime/replay tree that do not exist
# in this repository, so it could not build. This image builds the one
# runnable Node surface the repo actually carries: kernel/commit-service,
# run the way its own package.json runs it (ts-node src/server.ts).

FROM node:20.11.1-alpine

WORKDIR /app

# Immutable install from the commit service's own lockfile.
COPY kernel/commit-service/package.json kernel/commit-service/package-lock.json ./
RUN npm ci

# Service source and its own TypeScript configuration.
COPY kernel/commit-service/tsconfig.json ./tsconfig.json
COPY kernel/commit-service/src ./src

CMD ["npx", "ts-node", "src/server.ts"]
