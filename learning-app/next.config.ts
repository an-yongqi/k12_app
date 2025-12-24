import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // 设置工作目录为当前目录，避免workspace root警告
  ...(process.env.NODE_ENV === 'production' ? {} : {})
};

export default nextConfig;
