import type { Metadata } from "next";
import { categorySeoCopy, defaultSeoKeywords, organizationSeoData } from "@/data/seo";
import {
  businessCity,
  businessPostalCode,
  businessPriceRange,
  businessStreetAddress,
  formatCategoryLabel,
  productionUrl,
  shareLogoUrl,
  transparentLogoUrl,
  whatsappIntlNumber,
  youtubeUrl
} from "@/lib/catalog";
import {
  getProductCommercialSummary,
  getProductDisplayName,
  getProductImageAlt,
  getProductPriceOrCondition,
  isDescriptionDuplicated,
  normalizeComparableCopy
} from "@/lib/product-content";
import type { Product, ProductCategory } from "@/types/product";

type BreadcrumbItem = {
  name: string;
  url: string;
};

const baseUrl = process.env.PUBLIC_BASE_URL || productionUrl;

export function absoluteUrl(pathname = "/") {
  return pathname.startsWith("http") ? pathname : `${baseUrl}${pathname}`;
}

export function buildCanonicalMetadata(pathname: string) {
  return {
    alternates: {
      canonical: absoluteUrl(pathname)
    }
  } satisfies Partial<Metadata>;
}

export function isProductIndexable(product: Product) {
  if (!isDescriptionDuplicated(product.name, product.description)) return true;

  const summary = getProductCommercialSummary(product);
  return !isDescriptionDuplicated(product.name, summary) && normalizeComparableCopy(summary).length >= 80;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url)
    }))
  };
}

export function buildOrganizationSchema() {
  const imageUrl = absoluteUrl(transparentLogoUrl);

  return {
    "@context": "https://schema.org",
    "@type": organizationSeoData.type,
    name: organizationSeoData.name,
    url: absoluteUrl("/"),
    logo: shareLogoUrl,
    image: [imageUrl, shareLogoUrl],
    description: organizationSeoData.description,
    telephone: whatsappIntlNumber,
    priceRange: businessPriceRange,
    address: {
      "@type": "PostalAddress",
      streetAddress: businessStreetAddress,
      addressLocality: organizationSeoData.addressLocality,
      addressRegion: organizationSeoData.addressRegion,
      postalCode: businessPostalCode || undefined,
      addressCountry: organizationSeoData.addressCountry
    },
    areaServed: businessCity,
    openingHours: organizationSeoData.openingHours,
    sameAs: [youtubeUrl],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: organizationSeoData.contactType,
        telephone: whatsappIntlNumber,
        areaServed: organizationSeoData.contactAreaServed,
        availableLanguage: organizationSeoData.availableLanguages
      }
    ]
  };
}

export function buildWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ScannerTec",
    url: absoluteUrl("/"),
    potentialAction: {
      "@type": "SearchAction",
      target: `${absoluteUrl("/buscar")}?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };
}

export function buildProductSchema(product: Product) {
  const image = product.imageUrl.startsWith("http") ? product.imageUrl : absoluteUrl(product.imageUrl);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: getProductDisplayName(product),
    image: [image],
    description: getProductCommercialSummary(product),
    sku: product.sku || product.id,
    brand: {
      "@type": "Brand",
      name: product.brand || "ScannerTec"
    },
    category: formatCategoryLabel(product.category),
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Condição comercial",
        value: getProductPriceOrCondition(product)
      },
      {
        "@type": "PropertyValue",
        name: "Texto alternativo da imagem",
        value: getProductImageAlt(product)
      }
    ],
    ...(product.price !== null
      ? {
          offers: {
            "@type": "Offer",
            price: product.price,
            priceCurrency: "BRL",
            availability: "https://schema.org/InStock",
            url: absoluteUrl(`/produto/${product.slug}`)
          }
        }
      : {})
  };
}

export function buildHomeMetadataLegacy(): Metadata {
  const title = "Scanner automotivo e equipamentos para oficina em São José do Rio Preto | ScannerTec";
  const description =
    "ScannerTec em São José do Rio Preto com scanners automotivos, máquinas, manômetros e equipamentos para oficina com atendimento consultivo, lista inteligente e contato comercial rápido.";

  return {
    title,
    description,
    keywords: defaultSeoKeywords,
    alternates: {
      canonical: absoluteUrl("/")
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl("/"),
      siteName: "ScannerTec",
      locale: "pt_BR",
      images: [shareLogoUrl]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareLogoUrl]
    }
  };
}

export function buildHomeMetadata(): Metadata {
  const title = "ScannerTec | Scanner automotivo, máquinas e equipamentos para oficina";
  const description =
    "Scanners automotivos, máquinas, manômetros e equipamentos para oficina em São José do Rio Preto. Atendimento consultivo e orçamento rápido pelo WhatsApp.";

  return {
    title,
    description,
    keywords: defaultSeoKeywords,
    alternates: {
      canonical: absoluteUrl("/")
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl("/"),
      siteName: "ScannerTec",
      locale: "pt_BR",
      images: [shareLogoUrl]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareLogoUrl]
    }
  };
}

export function buildCategoryMetadata(category: ProductCategory): Metadata {
  const categoryInfo = categorySeoCopy[category];
  const title = `${categoryInfo.title} em ${businessCity} | ScannerTec`;

  return {
    title,
    description: categoryInfo.description,
    keywords: [...defaultSeoKeywords, categoryInfo.title],
    alternates: {
      canonical: absoluteUrl(`/categoria/${category}`)
    },
    openGraph: {
      title,
      description: categoryInfo.description,
      url: absoluteUrl(`/categoria/${category}`),
      siteName: "ScannerTec",
      locale: "pt_BR",
      images: [shareLogoUrl]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: categoryInfo.description,
      images: [shareLogoUrl]
    }
  };
}

export function buildProductMetadata(product: Product): Metadata {
  const title = `${getProductDisplayName(product)} | ScannerTec ${businessCity}`;
  const description = getProductCommercialSummary(product);
  const image = product.imageUrl.startsWith("http") ? product.imageUrl : absoluteUrl(product.imageUrl);
  const shouldIndex = isProductIndexable(product);

  return {
    title,
    description,
    keywords: [
      ...defaultSeoKeywords,
      getProductDisplayName(product),
      formatCategoryLabel(product.category),
      product.brand || "ScannerTec"
    ],
    alternates: {
      canonical: absoluteUrl(`/produto/${product.slug}`)
    },
    robots: shouldIndex
      ? undefined
      : {
          index: false,
          follow: true,
          googleBot: {
            index: false,
            follow: true
          }
        },
    openGraph: {
      title,
      description,
      url: absoluteUrl(`/produto/${product.slug}`),
      siteName: "ScannerTec",
      locale: "pt_BR",
      images: [image]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image]
    }
  };
}

export function buildAboutMetadata(): Metadata {
  const title = `Sobre a ScannerTec | Equipamentos automotivos em ${businessCity}`;
  const description =
    "Conheça a ScannerTec, empresa de scanners automotivos, máquinas, manômetros e equipamentos para oficina em São José do Rio Preto.";

  return {
    title,
    description,
    keywords: [...defaultSeoKeywords, "sobre a ScannerTec"],
    alternates: {
      canonical: absoluteUrl("/sobre")
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl("/sobre"),
      siteName: "ScannerTec",
      locale: "pt_BR",
      images: [shareLogoUrl]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareLogoUrl]
    }
  };
}
