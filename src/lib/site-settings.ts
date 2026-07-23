import { defaultBannerSlides, defaultHomeBannerSettings } from "@/data/banner";
import { isSupabaseRestConfigured, supabaseRestFetch } from "@/lib/supabase-rest";
import type { HomeBannerSettings, HomeBannerSlide } from "@/types/site-settings";

const tableName = "site_settings";
const bannerKey = "home_banner";
const preferHeader = "return=representation,resolution=merge-duplicates";

type LegacyBannerSettings = {
  eyebrow?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  linkedProductSlug?: string;
};

type DbSiteSettings = {
  key: string;
  value: HomeBannerSettings | LegacyBannerSettings;
};

function normalizeSlide(slide: Partial<HomeBannerSlide> | undefined, index: number): HomeBannerSlide {
  const fallback = defaultBannerSlides[index] || defaultBannerSlides[0];
  const hasLinkedProductSlug = typeof slide?.linkedProductSlug === "string";

  return {
    id: slide?.id?.trim() || `banner-${index + 1}`,
    eyebrow: slide?.eyebrow?.trim() || fallback.eyebrow,
    title: slide?.title?.trim() || fallback.title,
    description: slide?.description?.trim() || fallback.description,
    imageUrl: slide?.imageUrl?.trim() || fallback.imageUrl,
    linkedProductSlug: hasLinkedProductSlug ? slide?.linkedProductSlug?.trim() || "" : fallback.linkedProductSlug
  };
}

function normalizeBannerSettings(
  value?: Partial<HomeBannerSettings> | LegacyBannerSettings | null
): HomeBannerSettings {
  if (value && "slides" in value && Array.isArray(value.slides)) {
    return {
      rotationMs:
        typeof value.rotationMs === "number" && value.rotationMs >= 1000 ? value.rotationMs : 4000,
      slides: value.slides.length
        ? value.slides.map((slide, index) => normalizeSlide(slide, index))
        : defaultBannerSlides
    };
  }

  if (value) {
    return {
      rotationMs: 4000,
      slides: [normalizeSlide(value as LegacyBannerSettings, 0)]
    };
  }

  return defaultHomeBannerSettings;
}

export async function getHomeBannerSettings(): Promise<HomeBannerSettings> {
  if (!isSupabaseRestConfigured()) {
    return defaultHomeBannerSettings;
  }

  try {
    const response = await supabaseRestFetch(
      `${tableName}?select=key,value&key=eq.${encodeURIComponent(bannerKey)}&limit=1`,
      undefined,
      preferHeader
    );
    const rows = (await response.json()) as DbSiteSettings[];
    return normalizeBannerSettings(rows[0]?.value);
  } catch {
    return defaultHomeBannerSettings;
  }
}

export async function updateHomeBannerSettings(input: HomeBannerSettings): Promise<HomeBannerSettings> {
  const value = normalizeBannerSettings(input);
  const response = await supabaseRestFetch(
    tableName,
    {
      method: "POST",
      body: JSON.stringify([{ key: bannerKey, value }])
    },
    preferHeader
  );
  const rows = (await response.json()) as DbSiteSettings[];
  return normalizeBannerSettings(rows[0]?.value || value);
}
