import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/api",
          "/api/",
          "/ferramentas",
          "/ferramentas/",
          "/pagamento",
          "/pagamento/"
        ]
      }
    ],
    sitemap: absoluteUrl("/sitemap.xml")
  };
}
