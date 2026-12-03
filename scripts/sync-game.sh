#!/usr/bin/env sh
# Runs scripts/sync-game.mjs in a throwaway node:22-alpine container, so it uses the same
# node_modules (musl build of sharp) as the dev container.
#   FLAGRUM_REPO=/path/to/flagrum scripts/sync-game.sh
set -eu
cd "$(dirname "$0")/.."
REPO="${FLAGRUM_REPO:-$(cd ../../flagrum && pwd)}"
docker run --rm -u "$(id -u):$(id -g)" \
  -v "$PWD:/app" -v "$REPO:/flagrum:ro" -w /app \
  -e FLAGRUM_REPO=/flagrum -e HOME=/tmp \
  node:22-alpine node scripts/sync-game.mjs
