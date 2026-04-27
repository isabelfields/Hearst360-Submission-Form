/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow large file uploads (images + PDFs)
  experimental: {
    serverActions: {
      bodySizeLimit: '15mb',
    },
  },
};

export default nextConfig;
