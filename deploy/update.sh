#!/usr/bin/env bash
# Pull the latest code and restart. Uploads and edits are kept (they live in a volume).
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --ff-only
docker compose --env-file deploy/server.env up -d --build
