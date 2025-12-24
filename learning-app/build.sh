#!/usr/bin/env sh
set -e

# 启用详细输出以调试构建过程
echo "Starting build process..."
echo "Node version: $(node --version)"
echo "NPM version: $(npm --version)"
echo "Working directory: $(pwd)"

# 清理之前的构建文件
echo "Cleaning previous build files..."
rm -rf .next out

# 设置 Node.js 内存限制
export NODE_OPTIONS="--max-old-space-size=2048"

# 运行构建
echo "Running Next.js build..."
npm run build

echo "Build completed successfully!"