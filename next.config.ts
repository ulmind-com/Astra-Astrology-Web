import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  // Allow the dev server to be opened from a phone on the LAN (QR workflow), or
  // through a Cloudflare quick tunnel (npm run tunnel) whose *.trycloudflare.com
  // host is random each run — the wildcard covers every run without edits.
  allowedDevOrigins: ["192.168.31.41", "*.trycloudflare.com"],
  // Hide the Next.js dev indicator (bottom-left "N" overlay).
  devIndicators: false,
  // `cacheComponents` (on by default in the scaffold) refuses to prerender any
  // route that reads request-time state. This app is signed-in and
  // client-rendered — `useSearchParams`, `useParams` and the auth context are
  // on nearly every page — so it only produced build failures. Off, those
  // routes simply render on demand, which is what they need anyway.
  turbopack: {
    root: path.resolve(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    unoptimized: true,
    qualities: [75, 80, 85, 90],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    // Profile pictures, Google OAuth avatars, course thumbnails, and CDN galleries.
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
      { protocol: "https", hostname: "*.googleusercontent.com", pathname: "/**" },
      { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/**" },
      { protocol: "https", hostname: "lh4.googleusercontent.com", pathname: "/**" },
      { protocol: "https", hostname: "lh5.googleusercontent.com", pathname: "/**" },
      { protocol: "https", hostname: "lh6.googleusercontent.com", pathname: "/**" },
      { protocol: "https", hostname: "*.gravatar.com", pathname: "/**" },
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "api.divinlink.com", pathname: "/**" },
      { protocol: "https", hostname: "astra-astrology-backend.onrender.com", pathname: "/**" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: "https://api.divinlink.com/api/v1/:path*",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/((?!_next/static|_next/image|images|banners|vastu|fonts|.*\\.(?:png|webp|jpg|jpeg|svg|ico|woff2|mp3|json|css|js)).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-cache, no-store, max-age=0, must-revalidate",
          },
        ],
      },
      {
        source: "/verify/certificate/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          },
        ],
      },
      {
        source: "/(images|banners|vastu|planets)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/:asset(logo\\.png|icon\\.png|apple-icon\\.png|celestial-wheel-gold\\.webp|zodiac-wheel-gold\\.webp|zodiac-chakra\\.png|meditating-guru\\.png|kundli-milan-report-cover\\.png|ulmind\\.png|video_call\\.mp3|notification\\.mp3)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // The astrologer and purohit pages moved into the partner portal.
      {
        source: "/account/purohit-desk",
        destination: "/partner/purohit",
        permanent: false,
      },
      {
        source: "/account/earnings",
        destination: "/partner/earnings",
        permanent: false,
      },
      {
        source: "/wallet",
        destination: "/account/wallet",
        permanent: true,
      },
      {
        source: "/horoscope",
        destination: "/daily-horoscope",
        permanent: true,
      },
      {
        source: "/tools/annual-horoscope",
        destination: "/annual-horoscope",
        permanent: true,
      },
      {
        source: "/tools/muhurat",
        destination: "/muhurat",
        permanent: true,
      },
      {
        source: "/tools/panchang",
        destination: "/panchang",
        permanent: true,
      },
      {
        source: "/tools/festivals",
        destination: "/festivals",
        permanent: true,
      },
      {
        source: "/tools/kundli",
        destination: "/kundli",
        permanent: true,
      },
      {
        source: "/tools/matching",
        destination: "/kundli-matching",
        permanent: true,
      },
      {
        source: "/tools/dasha",
        destination: "/dasha-calculator",
        permanent: true,
      },
      {
        source: "/tools/rashi",
        destination: "/rashi-calculator",
        permanent: true,
      },
      {
        source: "/tools/nakshatra",
        destination: "/nakshatra-calculator",
        permanent: true,
      },
      {
        source: "/tools/kp",
        destination: "/kp-calculator",
        permanent: true,
      },
      {
        source: "/tools/numerology",
        destination: "/numerology",
        permanent: true,
      },
      {
        source: "/tools/vastu",
        destination: "/vastu",
        permanent: true,
      },
      {
        source: "/tools/ai-astrologer",
        destination: "/ai-astrologer",
        permanent: true,
      },
      {
        source: "/reading/palm",
        destination: "/palm-reading",
        permanent: true,
      },
      {
        source: "/reading/face",
        destination: "/face-reading",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
