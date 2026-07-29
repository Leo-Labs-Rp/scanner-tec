import { unstable_cache } from "next/cache";
import { buildGoogleMerchantFeed } from "@/lib/google-merchant-feed";
import {
  listProductsWithSource,
  type ProductListResult
} from "@/lib/supabase-products";

export const revalidate = 3600;

class GoogleMerchantCatalogUnavailableError extends Error {
  constructor(readonly sourceResult: ProductListResult) {
    super("The live product catalog is unavailable.");
    this.name = "GoogleMerchantCatalogUnavailableError";
  }
}

const getCachedLiveCatalog = unstable_cache(
  async () => {
    const result = await listProductsWithSource(true);

    if (result.source !== "supabase" || result.degraded) {
      throw new GoogleMerchantCatalogUnavailableError(result);
    }

    return result;
  },
  ["google-merchant-live-catalog-v1"],
  { revalidate: 3600 }
);

export async function GET() {
  try {
    const catalog = await getCachedLiveCatalog();
    const feed = buildGoogleMerchantFeed(catalog.products, {
      missingBrandProductIds: catalog.missingBrandProductIds
    });

    console.info(
      JSON.stringify({
        event: "google_merchant_feed_generated",
        source: catalog.source,
        ...feed.report
      })
    );

    return new Response(feed.xml, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "Content-Type": "application/xml; charset=utf-8",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    const catalog =
      error instanceof GoogleMerchantCatalogUnavailableError
        ? error.sourceResult
        : null;

    console.error(
      JSON.stringify({
        event: "google_merchant_feed_failed",
        source: catalog?.source || null,
        degraded: catalog?.degraded ?? null,
        reason: catalog?.reason || null,
        error:
          error instanceof Error
            ? { name: error.name, message: error.message.slice(0, 500) }
            : null
      })
    );

    return new Response("Catálogo temporariamente indisponível.", {
      status: 503,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff"
      }
    });
  }
}
