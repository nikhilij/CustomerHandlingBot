/** @type {import('next').NextConfig} */
const nextConfig = {
   output: "standalone", // Optimized for production deployment
   // Azure Static Web Apps specific configuration
   trailingSlash: true, // Adds trailing slashes to URLs
   // swcMinify was removed as it's no longer a valid option in Next.js 15.5.4
   poweredByHeader: false, // Removes the X-Powered-By header
   reactStrictMode: true, // Enable React strict mode for improved error handling
   // ESLint configuration for builds
   eslint: {
      // Warning: This allows production builds to successfully complete even if
      // your project has ESLint errors.
      ignoreDuringBuilds: true,
   },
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
// Special handling for OpenAI API during build
if (process.env.NODE_ENV === "production" && !process.env.OPENAI_API_KEY) {
   console.warn(
      "Warning: OPENAI_API_KEY is not set in production. " +
         "Using a placeholder key for build. " +
         "Make sure to set the actual key in your production environment."
   );
   process.env.OPENAI_API_KEY = "sk-1234567890abcdef1234567890abcdef1234567890abcdef1234";
}

export default nextConfig;
