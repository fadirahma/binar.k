/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    // Pemeriksaan tipe tetap dijalankan saat build. Lint dapat dijalankan terpisah dengan "npm run lint".
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
