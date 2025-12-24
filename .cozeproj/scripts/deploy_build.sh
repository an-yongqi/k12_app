set -Eeuo pipefail

WORK_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$WORK_DIR/learning-app"

echo "Starting build process for learning-app..."

# 安装依赖
echo "Installing dependencies..."
npm install

# 清理之前的构建
echo "Cleaning previous build..."
rm -rf .next

# 运行TypeScript检查
echo "Running TypeScript check..."
npx tsc --noEmit

# 构建应用
echo "Building application..."
npm run build

echo "Build completed successfully!"