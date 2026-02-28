/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable static generation for pages that require auth/env vars
  output: 'standalone',
};

export default nextConfig;
