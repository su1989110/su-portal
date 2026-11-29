import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 教材 HTML 檔要一起打包進伺服器
  outputFileTracingIncludes: { "/view/[slug]": ["./content/**/*"] },
};

export default nextConfig;
