import { formatCurrency, repairMojibake } from "@/lib/format";
import {
  brandFallbacks,
  categoryAliases,
  categoryLabels,
  copyReplacements,
  tagLabels
} from "@/data/catalog";
import { whatsappNumber } from "@/lib/whatsapp";
import { normalizeText } from "@/lib/text";
import type { CartItem, Product, ProductCategory } from "@/types/product";

export { menuGroups, productCategories, quickUseLinks } from "@/data/catalog";

export const youtubeUrl = "https://www.youtube.com/@scannertecsolucoesautomoti6957";
export const businessCity = "São José do Rio Preto - SP";
export const businessHours = "Seg. a sex., 08h às 18h";
export const whatsappDisplayNumber = process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY_NUMBER || "WhatsApp";
export const whatsappIntlNumber = process.env.NEXT_PUBLIC_WHATSAPP_E164 || (whatsappNumber ? "+" + whatsappNumber : "");
export const businessStreetAddress = "Av. Nívea Dulce Tedeschi Conforti, 2505 - Conforti";
export const businessPostalCode = "15063-190";
export const businessPriceRange = "R$ 1.000 - R$ 20.000";
export const productionUrl = "https://scannertec.com";
export const transparentLogoUrl = "/assets/scannertec-logo-transparent.png";
export const shareLogoUrl = `${productionUrl}/assets/scannertec-logo.jpeg`;
export const aboutPageUrl = "/sobre";

function normalizeCatalogText(value: string) {
  return normalizeText(repairMojibake(value));
}

export function normalizeProductCategory(value?: string | null, fallback: ProductCategory = "equipamentos") {
  const normalized = normalizeCatalogText(value || "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/(^_|_$)+/g, "");

  return categoryAliases[normalized] || fallback;
}

export function sanitizeCopy(value?: string | null) {
  if (!value) return "";

  const repaired = repairMojibake(value);
  return copyReplacements.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), repaired);
}

export function sanitizeProductCopy(product: Product): Product {
  return {
    ...product,
    sku: product.sku ? sanitizeCopy(product.sku) : product.sku,
    brand: product.brand ? sanitizeCopy(product.brand) : product.brand,
    fullName: product.fullName ? sanitizeCopy(product.fullName) : product.fullName,
    commercialSummary: product.commercialSummary ? sanitizeCopy(product.commercialSummary) : product.commercialSummary,
    applications: product.applications ? sanitizeCopy(product.applications) : product.applications,
    benefits: product.benefits?.map(sanitizeCopy),
    compatibility: product.compatibility ? sanitizeCopy(product.compatibility) : product.compatibility,
    priceOrCondition: product.priceOrCondition ? sanitizeCopy(product.priceOrCondition) : product.priceOrCondition,
    imageAlt: product.imageAlt ? sanitizeCopy(product.imageAlt) : product.imageAlt,
    name: sanitizeCopy(product.name),
    description: sanitizeCopy(product.description),
    detail: product.detail ? sanitizeCopy(product.detail) : product.detail,
    stockStatus: sanitizeCopy(product.stockStatus),
    paymentNote: product.paymentNote ? sanitizeCopy(product.paymentNote) : product.paymentNote,
    paymentInfo: product.paymentInfo ? sanitizeCopy(product.paymentInfo) : product.paymentInfo,
    tags: product.tags?.map(sanitizeCopy),
    useTags: product.useTags?.map(sanitizeCopy),
    specs: product.specs
      ? Object.fromEntries(
          Object.entries(product.specs).map(([key, value]) => [sanitizeCopy(key), sanitizeCopy(value)])
        )
      : product.specs
  };
}

export function formatCategoryLabel(category: ProductCategory) {
  return categoryLabels[category];
}

export function formatTagLabel(tag: string) {
  const normalizedTag = normalizeCatalogText(tag).replace(/-/g, " ");
  return tagLabels[normalizedTag] || sanitizeCopy(tag);
}

function normalizeUseTag(tag: string) {
  const normalizedTag = normalizeCatalogText(tag).replace(/-/g, " ").trim();
  if (normalizedTag === "recalibracao" || normalizedTag === "recalibracoes") return "recalibracao";
  return sanitizeCopy(tag);
}

export function productBrand(product: Product) {
  if (product.brand) return sanitizeCopy(product.brand);

  const normalizedName = normalizeCatalogText(product.name);
  return brandFallbacks.find((brand) => normalizedName.includes(normalizeCatalogText(brand))) || "ScannerTec";
}

export function productTags(product: Product) {
  if (product.useTags?.length) return Array.from(new Set(product.useTags.map(normalizeUseTag)));
  if (product.tags?.length) return Array.from(new Set(product.tags.map(normalizeUseTag)));

  const source = normalizeCatalogText(`${product.name} ${product.description}`);
  const tags = new Set<string>();

  if (source.includes("scanner") || source.includes("diagnostico")) tags.add("diagnostico");
  if (source.includes("recalibracao")) tags.add("recalibracao");
  if (source.includes("maquina") || source.includes("bico") || source.includes("fumaca") || source.includes("fluido")) tags.add("maquinas");
  if (source.includes("manometro") || source.includes("compressao") || source.includes("pressao") || source.includes("cilindro")) tags.add("manometros");
  if (source.includes("combustivel")) tags.add("combustivel");
  if (source.includes("arrefecimento")) tags.add("arrefecimento");
  if (source.includes("bateria") || source.includes("eletric")) tags.add("bateria");
  if (source.includes("freio")) tags.add("freios");
  if (source.includes("mola") || source.includes("suspens")) tags.add("suspensao");
  if (source.includes("elevador") || source.includes("rampa") || source.includes("pneu")) tags.add("auto center");
  if (source.includes("moto")) tags.add("motos");
  if (source.includes("chave")) tags.add("chaves");
  if (source.includes("motor")) tags.add("motor");
  if (source.includes("chave") || source.includes("impacto") || source.includes("parafusadeira") || source.includes("catraca")) tags.add("ferramentas");
  if (source.includes("arla") || source.includes("dnox")) tags.add("arla 32");

  return Array.from(tags);
}

export function matchesProductUse(product: Product, use: string) {
  const expected = normalizeCatalogText(use).replace(/-/g, " ");
  const directMatch = productTags(product).some(
    (tag) => normalizeCatalogText(tag).replace(/-/g, " ") === expected
  );

  if (directMatch) return true;

  const inferredCategory = inferCategoryFromUse(use);
  return Boolean(inferredCategory && product.category === inferredCategory);
}

export function inferCategoryFromUse(use?: string | null): ProductCategory | null {
  if (!use) return null;

  const normalized = normalizeCatalogText(use).replace(/-/g, " ").trim();

  if (
    normalized === "diagnostico" ||
    normalized === "recalibracao" ||
    normalized === "chaves" ||
    normalized === "motos" ||
    normalized === "arla 32"
  ) {
    return "scanners";
  }

  if (normalized === "maquinas" || normalized === "motor") {
    return "maquinas";
  }

  if (normalized === "manometros" || normalized === "combustivel" || normalized === "arrefecimento") {
    return "manometros";
  }

  if (
    normalized === "bateria" ||
    normalized === "freios" ||
    normalized === "suspensao" ||
    normalized === "auto center" ||
    normalized === "elevadores" ||
    normalized === "ferramentas"
  ) {
    return "equipamentos";
  }

  return null;
}

export function needsConsultation(product: Product) {
  const stock = normalizeCatalogText(product.stockStatus);
  const payment = normalizeCatalogText(product.paymentNote || product.paymentInfo || "");
  return (
    product.price === null ||
    stock.includes("consulta") ||
    stock.includes("disponibilidade") ||
    payment.includes("consulta")
  );
}

export function formatPaymentInfo(product: Product) {
  const raw = normalizeCatalogText(product.paymentInfo || product.paymentNote || "");

  if (raw.includes("10x")) return "em até 10x no cartão";
  if (raw.includes("a vista") || raw.includes("avista")) return "à vista";
  if (!raw || raw.includes("consulta") || raw.includes("consultar")) return "consulte condições";

  return sanitizeCopy(product.paymentInfo || product.paymentNote || "consulte condições");
}

function productUrl(product: Product) {
  return `${productionUrl}/produto/${product.slug}`;
}

export function discountPercent(product: Product) {
  if (!product.oldPrice || !product.price || product.oldPrice <= product.price) return null;
  return Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
}

export function primaryProductActionLabel(product?: Product) {
  void product;
  return "Adicionar à lista de orçamento";
}

export function whatsappCtaLabel() {
  return "Falar no WhatsApp";
}

function buildProductInquiryMessage(product: Product) {
  const priceLine = product.price === null ? "Preço exibido: sob consulta." : `Preço exibido: ${formatCurrency(product.price)}.`;

  return [
    "Olá, vim pelo site da ScannerTec.",
    `Tenho interesse no produto: ${sanitizeCopy(product.name)}.`,
    `Marca/linha: ${productBrand(product)}.`,
    priceLine,
    `Link: ${productUrl(product)}`,
    "Pode confirmar disponibilidade, pagamento, frete e retirada?"
  ].join("\n");
}

export function buildProductFloatingMessage(productOrName: Product | string) {
  if (typeof productOrName === "string") {
    return `Olá, tenho interesse no produto ${sanitizeCopy(productOrName)}. Pode confirmar disponibilidade, pagamento, frete e retirada?`;
  }

  return buildProductInquiryMessage(productOrName);
}

export function buildDefaultBudgetMessage() {
  return "Olá, vim pelo site e gostaria de um orçamento.";
}

export function buildQuoteRequestMessage(items: CartItem[]) {
  const pricedItems = items.filter((item) => item.price !== null);
  const total = pricedItems.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);

  return [
    "Olá, vim pelo site da ScannerTec.",
    "Quero solicitar um orçamento para estes itens:",
    ...items.map(
      (item) =>
        `- ${item.quantity}x ${sanitizeCopy(item.name)} (${productBrand(item)}): ${
          item.price === null ? "sob consulta" : formatCurrency(item.price)
        }`
    ),
    "",
    pricedItems.length ? `Total estimado dos itens com preço: ${formatCurrency(total)}.` : "Total estimado: sob consulta.",
    "",
    "Minha oficina/cidade:",
    "Pode confirmar disponibilidade, condições de pagamento, frete e opção de retirada?"
  ].join("\n");
}

