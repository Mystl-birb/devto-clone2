import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // let Next compile our shared package
  transpilePackages: ['@devto/contract'],
  experimental: {
    // the /api rewrite only forwards the first 10 MB of a request by default; images may be up to 25 MB
    proxyClientMaxBodySize: '26mb',
  },
  // the browser calls /api/... on THIS site and Next forwards it to NestJS.
  // Same site = login cookies will just work later (no CORS problems).
  async rewrites() {
        return [{ source: '/api/:path*', destination: `${process.env.API_URL ?? 'http://localhost:4000'}/api/:path*` }];
  },
};
export default nextConfig;

//ts.config.json : tạo file trống có mỗi {}, Next sẽ điền vào file khi chạy lệnh dev
