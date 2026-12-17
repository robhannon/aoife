#!/usr/bin/env bash
# Run once on a fresh Ubuntu server, from the repo folder: sudo ./deploy/setup.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f deploy/server.env ]; then
  echo "Missing deploy/server.env. Copy deploy/server.env.example to it and fill it in first." >&2
  exit 1
fi

if ! command -v docker >/dev/null; then
  apt-get update
  apt-get install -y docker.io docker-compose-v2
  systemctl enable --now docker
fi

docker compose --env-file deploy/server.env up -d --build
docker compose --env-file deploy/server.env ps
