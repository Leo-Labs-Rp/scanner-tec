import { googleMerchantCategoryAssignments } from "@/data/google-merchant-categories";
import { productBrand } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/seo";
import type { Product } from "@/types/product";

const maxDescriptionLength = 5000;
const maxAdditionalImages = 10;
const maxMerchantIdLength = 50;

export type GoogleMerchantExclusionReason =
  | "inactive"
  | "invalid_price"
  | "missing_main_image"
  | "duplicate_merchant_id";

type GoogleMerchantExcludedProduct = {
  id: string;
  slug: string;
  name: string;
  reasons: GoogleMerchantExclusionReason[];
};

type GoogleMerchantMissingBrandProduct = {
  id: string;
  slug: string;
  name: string;
  feedBrand: string;
};

export type GoogleMerchantFeedReport = {
  totalProducts: number;
  includedCount: number;
  excludedCount: number;
  exclusionCounts: Record<GoogleMerchantExclusionReason, number>;
  excludedProducts: GoogleMerchantExcludedProduct[];
  missingBrandProducts: GoogleMerchantMissingBrandProduct[];
  categoryMappingsPendingReview: string[];
};

export type GoogleMerchantFeedResult = {
  xml: string;
  report: GoogleMerchantFeedReport;
};

type BuildGoogleMerchantFeedOptions = {
  missingBrandProductIds?: string[];
};

const htmlEntities: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: "\""
};

function decodeHtmlEntities(value: string) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, key: string) => {
    const normalizedKey = key.toLowerCase();

    if (normalizedKey.startsWith("#x")) {
      const codePoint = Number.parseInt(normalizedKey.slice(2), 16);
      return Number.isFinite(codePoint) && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : entity;
    }

    if (normalizedKey.startsWith("#")) {
      const codePoint = Number.parseInt(normalizedKey.slice(1), 10);
      return Number.isFinite(codePoint) && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : entity;
    }

    return htmlEntities[normalizedKey] ?? entity;
  });
}

function removeInvalidXmlCharacters(value: string) {
  return Array.from(value)
    .filter((character) => {
      const codePoint = character.codePointAt(0) || 0;
      return (
        codePoint === 0x09 ||
        codePoint === 0x0a ||
        codePoint === 0x0d ||
        (codePoint >= 0x20 && codePoint <= 0xd7ff) ||
        (codePoint >= 0xe000 && codePoint <= 0xfffd) ||
        (codePoint >= 0x10000 && codePoint <= 0x10ffff)
      );
    })
    .join("");
}

export function escapeXml(value: string) {
  return removeInvalidXmlCharacters(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&apos;"
      })[character] || character
  );
}

export function toGoogleMerchantPlainText(value: string) {
  const decoded = decodeHtmlEntities(value || "");
  const text = decoded
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:div|h[1-6]|li|p|section|td|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`{1,3}([^`]+)`{1,3}/g, "$1")
    .replace(/(\*\*|__|~~)(.*?)\1/g, "$2")
    .replace(/^[#>]+\s*/gm, "")
    .replace(/[*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const characters = Array.from(removeInvalidXmlCharacters(text));
  if (characters.length <= maxDescriptionLength) return text;

  const truncated = characters.slice(0, maxDescriptionLength);
  const lastSpace = truncated.lastIndexOf(" ");

  return truncated
    .slice(0, lastSpace >= maxDescriptionLength - 200 ? lastSpace : maxDescriptionLength)
    .join("")
    .trimEnd();
}

function normalizeForComparison(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function productAvailability(product: Product) {
  const stockStatus = normalizeForComparison(product.stockStatus || "");
  const outOfStockTerms = [
    "esgotado",
    "fora de estoque",
    "indisponivel",
    "sem estoque"
  ];

  return outOfStockTerms.some((term) => stockStatus.includes(term))
    ? "out_of_stock"
    : "in_stock";
}

function stableHash(value: string) {
  let hash = 0x811c9dc5;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}

function merchantId(product: Product) {
  const source = product.slug.trim() || product.id.trim();
  const normalized = source
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "") || `produto-${stableHash(product.id)}`;

  if (normalized.length <= maxMerchantIdLength) return normalized;

  const suffix = `-${stableHash(`${product.id}|${product.slug}`)}`;
  return `${normalized.slice(0, maxMerchantIdLength - suffix.length)}${suffix}`;
}

function publicAbsoluteUrl(value: string) {
  const raw = value.trim();
  if (!raw || /^data:/i.test(raw)) return null;

  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : absoluteUrl(raw.startsWith("/") ? raw : `/${raw}`));
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function validPrice(product: Product): product is Product & { price: number } {
  return (
    typeof product.price === "number" &&
    Number.isFinite(product.price) &&
    product.price > 0
  );
}

function itemXml(
  product: Product,
  id: string,
  imageUrl: string,
  additionalImageUrls: string[],
  brand: string,
  price: number
) {
  const title = removeInvalidXmlCharacters(product.name.trim());
  const description =
    toGoogleMerchantPlainText(product.description) || title;
  const category = googleMerchantCategoryAssignments[product.category];
  const link = absoluteUrl(`/produto/${product.slug}`);

  return [
    "    <item>",
    `      <g:id>${escapeXml(id)}</g:id>`,
    `      <g:title>${escapeXml(title)}</g:title>`,
    `      <g:description>${escapeXml(description)}</g:description>`,
    `      <g:link>${escapeXml(link)}</g:link>`,
    `      <g:image_link>${escapeXml(imageUrl)}</g:image_link>`,
    ...additionalImageUrls.map(
      (url) => `      <g:additional_image_link>${escapeXml(url)}</g:additional_image_link>`
    ),
    `      <g:availability>${productAvailability(product)}</g:availability>`,
    `      <g:price>${price.toFixed(2)} BRL</g:price>`,
    "      <g:condition>new</g:condition>",
    `      <g:brand>${escapeXml(brand)}</g:brand>`,
    // When real GTIN/MPN fields exist, send them and omit identifier_exists.
    "      <g:identifier_exists>no</g:identifier_exists>",
    `      <g:google_product_category>${category.id}</g:google_product_category>`,
    "    </item>"
  ].join("\n");
}

export function buildGoogleMerchantFeed(
  products: Product[],
  options: BuildGoogleMerchantFeedOptions = {}
): GoogleMerchantFeedResult {
  const missingBrandProductIds = new Set(options.missingBrandProductIds || []);
  const usedMerchantIds = new Set<string>();
  const excludedProducts: GoogleMerchantExcludedProduct[] = [];
  const missingBrandProducts: GoogleMerchantMissingBrandProduct[] = [];
  const items: string[] = [];
  const exclusionCounts: Record<GoogleMerchantExclusionReason, number> = {
    inactive: 0,
    invalid_price: 0,
    missing_main_image: 0,
    duplicate_merchant_id: 0
  };

  products.forEach((product) => {
    const id = merchantId(product);
    const imageUrl = publicAbsoluteUrl(product.imageUrl);
    const reasons: GoogleMerchantExclusionReason[] = [];

    if (!product.active) reasons.push("inactive");
    if (!validPrice(product)) reasons.push("invalid_price");
    if (!imageUrl) reasons.push("missing_main_image");
    if (usedMerchantIds.has(id)) reasons.push("duplicate_merchant_id");

    if (reasons.length) {
      reasons.forEach((reason) => {
        exclusionCounts[reason] += 1;
      });
      excludedProducts.push({
        id: product.id,
        slug: product.slug,
        name: product.name,
        reasons
      });
      return;
    }

    if (!imageUrl || !validPrice(product)) return;

    usedMerchantIds.add(id);

    const brand = product.brand?.trim()
      ? productBrand(product)
      : productBrand({ ...product, brand: undefined });
    if (missingBrandProductIds.has(product.id) || !product.brand?.trim()) {
      missingBrandProducts.push({
        id: product.id,
        slug: product.slug,
        name: product.name,
        feedBrand: brand
      });
    }

    const additionalImageUrls = Array.from(
      new Set(
        (product.images || [])
          .map(publicAbsoluteUrl)
          .filter((url): url is string => Boolean(url) && url !== imageUrl)
      )
    ).slice(0, maxAdditionalImages);

    items.push(itemXml(product, id, imageUrl, additionalImageUrls, brand, product.price));
  });

  const channelUrl = absoluteUrl("/");
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "  <channel>",
    "    <title>ScannerTec - Equipamentos Automotivos</title>",
    `    <link>${escapeXml(channelUrl)}</link>`,
    "    <description>Catálogo de scanners, máquinas e equipamentos automotivos ScannerTec</description>",
    ...items,
    "  </channel>",
    "</rss>",
    ""
  ].join("\n");

  return {
    xml,
    report: {
      totalProducts: products.length,
      includedCount: items.length,
      excludedCount: excludedProducts.length,
      exclusionCounts,
      excludedProducts,
      missingBrandProducts,
      categoryMappingsPendingReview: Object.entries(googleMerchantCategoryAssignments)
        .filter(([, assignment]) => assignment.pendingManualReview)
        .map(([category]) => category)
    }
  };
}
