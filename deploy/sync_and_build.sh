#!/usr/bin/env bash
set -euo pipefail

# 在 VPS 上拉取最新代码并低内存构建前端静态文件（不常驻 Node 进程）
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FRONTEND_DIR="${REPO_DIR}/frontend"

echo "==> 同步仓库: ${REPO_DIR}"
cd "${REPO_DIR}"
git pull --ff-only

echo "==> 安装依赖并构建静态产物 (限制 Node 堆内存上限 1024MB)"
cd "${FRONTEND_DIR}"
if [ -f package-lock.json ]; then
  npm ci
else
  npm install
fi

NODE_OPTIONS="--max-old-space-size=1024" npm run build
echo "==> 构建完成，静态目录位于: ${FRONTEND_DIR}/dist"
