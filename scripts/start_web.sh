#!/usr/bin/env bash
set -euo pipefail

PORT="${STOREFRONT_WEB_PORT:-3200}"

if [[ ! -f package.json ]]; then
  echo "storefront-web workspace is not available. Container stays alive for investigation."
  exec tail -f /dev/null
fi

corepack enable

if [[ -f pnpm-lock.yaml ]]; then
  if [[ ! -d node_modules/.pnpm ]]; then
    pnpm install --frozen-lockfile
  fi
  cd apps/web
  exec pnpm dev --hostname 0.0.0.0 --port "${PORT}"
fi

if [[ -f yarn.lock ]]; then
  yarn install --frozen-lockfile
  cd apps/web
  exec yarn dev --hostname 0.0.0.0 --port "${PORT}"
fi

npm install
cd apps/web
exec npm run dev -- --hostname 0.0.0.0 --port "${PORT}"
