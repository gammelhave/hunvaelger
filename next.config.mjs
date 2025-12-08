/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  // Tillad billeder fra Vercel Blob (profilbilleder)
  images: {
    // Det domæne du ser i fejlen
    domains: ["tfyqzq1l3arbalnk.public.blob.vercel-storage.com"],

    // Alternativt kan du bruge remotePatterns (ikke nødvendigt hvis domains virker fint)
    // remotePatterns: [
    //   {
    //     protocol: "https",
    //     hostname: "tfyqzq1l3arbalnk.public.blob.vercel-storage.com",
    //     pathname: "/**",
    //   },
    // ],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
