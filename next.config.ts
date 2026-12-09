import path from "path";
import { fileURLToPath } from "url";

import type { NextConfig } from "next";

/** Raíz explícita del proyecto para Turbopack (evita resolver un lockfile fuera del repo). */
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: projectRoot,
  },
  serverExternalPackages: ["exceljs"],
  async redirects() {
    return [
      {
        source: "/tme",
        destination: "/electronic-components/tme",
        permanent: false,
      },
      {
        source: "/tme/:path*",
        destination: "/electronic-components/tme/:path*",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          // Sin CSP estricto (rompe Turnstile/OAuth). COOP permisivo para popups OAuth.
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.licdn.com",
        pathname: "/dms/image/**",
      },
      {
        protocol: "https",
        hostname: "dms.licdn.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i1.ytimg.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i2.ytimg.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i3.ytimg.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i4.ytimg.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.tme.eu",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.tme.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "logo.clearbit.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "ce8dc832c.cloudimg.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.public.blob.vercel-storage.com",
        pathname: "/**",
      },
    ],
  },
  experimental: {
    agentUpgrade: "security",
    optimizePackageImports: ["lucide-react", "framer-motion"],
    optimizeCss: true,
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
};

export default nextConfig;
