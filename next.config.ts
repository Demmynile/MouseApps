import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Community is disabled for now. Remove this redirect (and re-add the
  // Community section/links) to turn it back on.
  async redirects() {
    return [
      { source: '/community', destination: '/', permanent: false },
      { source: '/community/:path*', destination: '/', permanent: false },
    ];
  },
};

export default nextConfig;
