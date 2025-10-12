/** @type {import('next').NextConfig} */
const nextConfig = {
   output: "standalone", // Optimized for production deployment
   // Azure Static Web Apps specific configuration
   trailingSlash: true, // Adds trailing slashes to URLs
   swcMinify: true, // Use SWC for minification (faster builds)
   poweredByHeader: false, // Removes the X-Powered-By header
   reactStrictMode: true, // Enable React strict mode for improved error handling
   allowedDevOrigins: [
      "http://localhost:3000", // Default localhost
      "http://localhost:3001", // Your Next.js server
      "http://10.5.28.8", // Your detected IP address
      // Add any other local development origins here
   ],
   // Enable static image imports for better Azure Static Web Apps performance
   images: {
      unoptimized: true, // For Azure Static Web Apps compatibility
   },
};
export default nextConfig;
