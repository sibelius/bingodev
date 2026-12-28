import type { NextConfig } from 'next';

const config: NextConfig = {
  // The share image reads its fonts from disk at runtime
  outputFileTracingIncludes: { '/api/**': ['./assets/fonts/*.woff'] },
};
export default config;
