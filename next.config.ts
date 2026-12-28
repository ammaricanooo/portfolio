import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none';",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "bfpzvenoqaspsrpuoaxq.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/", destination: "/en", permanent: false },
      { source: "/about", destination: "/en/about", permanent: false },
      { source: "/work", destination: "/en/work", permanent: false },
      { source: "/projects", destination: "/en/work", permanent: false },
      { source: "/blog", destination: "/en/blog", permanent: false },
      { source: "/dashboard", destination: "/en/dashboard", permanent: false },
      { source: "/cv", destination: "/en/cv", permanent: false },
      { source: "/guestbook", destination: "/en/guestbook", permanent: false },
      { source: "/contact", destination: "/en/contact", permanent: false },
      { source: "/openhire", destination: "/en/openhire", permanent: false },
      { source: "/changelog", destination: "/en/changelog", permanent: false },
      { source: "/privacy", destination: "/en/privacy", permanent: false },
      { source: "/terms", destination: "/en/terms", permanent: false },
      { source: "/admin", destination: "/en/admin", permanent: false },
      { source: "/signin", destination: "/en/signin", permanent: false },
    ];
  },
};

export default nextConfig;
