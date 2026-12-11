import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Constraining build workers avoids over-reserving memory in CI and Workers builds.
    cpus: 1,
    workerThreads: false,
  },
};

export default nextConfig;
