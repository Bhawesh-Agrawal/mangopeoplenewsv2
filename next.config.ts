import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ['192.168.101.5', '192.168.101.7'],
  poweredByHeader: false,

  experimental: {
    inlineCss: true,
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },

  async redirects() {
    return [
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/terms-and-conditions", destination: "/terms", permanent: true },
      { source: "/auth/verify-email", destination: "/verify-email", permanent: true },
      { source: "/auth/magic", destination: "/magic-verify", permanent: true },
      { source: "/short-stories", destination: "/mango-bites", permanent: true },
      { source: "/stories", destination: "/mango-bites", permanent: true },
      { source: "/story/:slug", destination: "/mango-bite/:slug", permanent: true },
      { source: "/admin/short-stories", destination: "/admin/mango-bites", permanent: true },
    ]
  },

  async rewrites() {
    return [
      {
        source: "/sitemap-google-news.xml",
        destination: "/sitemap-google-news",
      },
      {
        source: "/sitemap-mango-bites.xml",
        destination: "/sitemap-mango-bites",
      },
      {
        source: "/sitemap-stories.xml",
        destination: "/sitemap-mango-bites",
      },
      {
        source: "/sitemap-:slug.xml",
        destination: "/sitemap-category/:slug",
      },
    ]
  },

  // Security headers
  async headers() {
    return [
      {
        source: "/((?!admin|account|saved|login|register|forgot-password|reset-password|verify-email|magic-verify|search).*)",
        headers: [
          { key: "X-Robots-Tag", value: "index, follow, max-image-preview:large, max-snippet:-1" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "0" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ]
  },
}

export default nextConfig
