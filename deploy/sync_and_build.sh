#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
git pull --ff-only
cd frontend
npm ci --include=dev
NODE_OPTIONS="--max-old-space-size=1024" npm run build
sudo systemctl restart personal-showcase.service
sudo systemctl is-active personal-showcase.service
