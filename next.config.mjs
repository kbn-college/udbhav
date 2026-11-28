/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentFeedback: true,
    // Put the (small) CSS straight into the HTML so it doesn't block the first paint.
    inlineCss: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        // Images, videos and PDFs rarely change: let browsers and Vercel's CDN cache them.
        source: "/attachments/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
