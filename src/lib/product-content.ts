import { formatCategoryLabel, formatPaymentInfo, productBrand, sanitizeCopy } from "@/lib/catalog";
import type { Product } from "@/types/product";

export type ProductAuditRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  description: string;
  duplicatedDescription: boolean;
  draft: {
    status: "rascunho - revisar";
    full_name: string;
    commercial_summary: string;
    applications: string;
    benefits: string[];
    compatibility: string;
    brand: string;
    price_or_condition: string;
    video_url: string;
  };
};

export function normalizeComparableCopy(value?: string | null) {
  return sanitizeCopy(value || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function isDescriptionDuplicated(name?: string | null, description?: string | null) {
  const normalizedName = normalizeComparableCopy(name);
  const normalizedDescription = normalizeComparableCopy(description);

  if (!normalizedName || !normalizedDescription) return false;
  return normalizedName === normalizedDescription;
}

function compactProductSummary(value: string, maxLength = 180) {
  const compact = sanitizeCopy(value).replace(/\s+/g, " ").trim();
  if (compact.length <= maxLength) return compact;

  const candidate = compact.slice(0, maxLength - 3);
  const lastSpace = candidate.lastIndexOf(" ");
  const trimmed = lastSpace >= Math.floor(maxLength * 0.7) ? candidate.slice(0, lastSpace) : candidate;
  return `${trimmed}...`;
}

export function getProductDisplayName(product: Product) {
  return sanitizeCopy(product.fullName || product.name);
}

export function getProductCommercialSummary(product: Product) {
  const preferredSummary = sanitizeCopy(product.commercialSummary || product.description);
  if (!isDescriptionDuplicated(product.name, preferredSummary)) return preferredSummary;

  const technicalDetail = sanitizeCopy(product.detail || "");
  if (technicalDetail && !isDescriptionDuplicated(product.name, technicalDetail)) {
    return compactProductSummary(technicalDetail);
  }

  return preferredSummary;
}

export function getProductApplications(product: Product) {
  return sanitizeCopy(product.applications || product.detail || product.description);
}

export function getProductBenefits(product: Product) {
  const benefits = (product.benefits || []).map((item) => sanitizeCopy(item)).filter(Boolean);
  if (benefits.length) return benefits;

  return [
    `Categoria: ${formatCategoryLabel(product.category)}`,
    `Marca ou linha: ${productBrand(product)}`,
    `Condição comercial: ${getProductPriceOrCondition(product)}`
  ];
}

export function getProductCompatibility(product: Product) {
  return sanitizeCopy(
    product.compatibility || product.tags?.map(sanitizeCopy).join(", ") || "Confirmar aplicação com a equipe ScannerTec."
  );
}

export function getProductPriceOrCondition(product: Product) {
  return sanitizeCopy(product.priceOrCondition || formatPaymentInfo(product));
}

export function getProductImageAlt(product: Product) {
  return sanitizeCopy(
    product.imageAlt || `${getProductDisplayName(product)} - ${formatCategoryLabel(product.category)} - ScannerTec`
  );
}

export function buildProductAuditRow(product: Product): ProductAuditRow {
  return {
    id: product.id,
    slug: product.slug,
    name: sanitizeCopy(product.name),
    category: formatCategoryLabel(product.category),
    brand: productBrand(product),
    description: sanitizeCopy(product.description),
    duplicatedDescription: isDescriptionDuplicated(product.name, product.description),
    draft: {
      status: "rascunho - revisar",
      full_name: sanitizeCopy(product.fullName || product.name),
      commercial_summary: sanitizeCopy(product.commercialSummary || ""),
      applications: sanitizeCopy(product.applications || ""),
      benefits: (product.benefits || []).map((item) => sanitizeCopy(item)),
      compatibility: sanitizeCopy(product.compatibility || ""),
      brand: productBrand(product),
      price_or_condition: sanitizeCopy(product.priceOrCondition || formatPaymentInfo(product)),
      video_url: sanitizeCopy(product.youtubeUrl || "")
    }
  };
}
