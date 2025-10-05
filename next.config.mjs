/** @type {import('next').NextConfig} */
const nextConfig = {
  // ... other configuration settings
  allowedDevOrigins: [
    'http://localhost:3000',// Default localhost
    'http://localhost:3001', // Your Next.js server
    'http://10.5.28.8',      // Your detected IP address
    // Add any other local development origins here
  ],
};
export default nextConfig;
