import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone server for the Docker image (frontend/Dockerfile)
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // product images come from the backend (/uploads) or any https host
    unoptimized: true,
  },
  modularizeImports: {
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
  },
  async rewrites() {
    if (process.env.NODE_ENV !== 'development') return [];
    const backend = process.env.BACKEND_URL || 'http://127.0.0.1:8080';
    return [
      { source: '/api/:path*', destination: `${backend}/api/:path*` },
      { source: '/uploads/:path*', destination: `${backend}/uploads/:path*` },
    ];
  },
};

export default withNextIntl(nextConfig);
