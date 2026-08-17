/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimize for production
  reactStrictMode: true,
  poweredByHeader: false,

  // Allow images from external sources if needed
  images: {
    remotePatterns: [],
  },

  // Environment variable validation
  env: {
    NEXT_PUBLIC_APP_NAME: "DigitalWill",
    NEXT_PUBLIC_APP_VERSION: "1.0.0",
  },
};

export default nextConfig;
