import type { NextConfig } from 'next';

const config: NextConfig = {
  env: { NEXT_PUBLIC_BUILD: process.env.VERCEL_GIT_COMMIT_SHA ?? 'local' },
  // The share image reads its fonts from disk at runtime
  outputFileTracingIncludes: { '/api/**': ['./assets/fonts/*.woff'] },
};
export default config;
