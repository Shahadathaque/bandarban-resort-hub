import type { NextConfig } from 'next';
import path from 'node:path';
const config: NextConfig = {
  output: 'export',
  env: { NEXT_PUBLIC_PORTAL: 'admin' },
  images: { unoptimized: true },
  turbopack: { root: path.resolve(__dirname, '..') },
};
export default config;
