/** @type {import('next').NextConfig} */
const nextConfig = {
  // Remove standalone output for better Vercel compatibility
  experimental: {
    serverComponentsExternalPackages: ['@supabase/supabase-js'],
  },
};

export default nextConfig;
