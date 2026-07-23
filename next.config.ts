import type { NextConfig } from "next";

const configuredSupabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseUrl = configuredSupabaseUrl ? new URL(configuredSupabaseUrl) : null;
const supabaseStoragePatterns = supabaseUrl
  ? ["/storage/v1/object/public/**", "/storage/v1/render/image/public/**"].map((pathname) => ({
      protocol: supabaseUrl.protocol.replace(":", "") as "http" | "https",
      hostname: supabaseUrl.hostname,
      port: supabaseUrl.port,
      pathname
    }))
  : [];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24,
    remotePatterns: supabaseStoragePatterns
  },
  async redirects() {
    return [
      {
        source: "/produto/atualizacao-carga-brasil",
        destination: "/produto/recalibracao-carga-brasil",
        permanent: true
      },
      {
        source: "/produto/atualizacao-ds808-mp208-1-ano",
        destination: "/produto/recalibracao-tecnica-ds808-mp208",
        permanent: true
      },
      {
        source: "/produto/diagrama-eletrico",
        destination: "/produto/consulta-tecnica-circuitos-eletricos-ecu",
        permanent: true
      }
    ];
  }
};

export default nextConfig;
