import rawProducts from "@/lib/produtos_scannertec.json";
import { normalizeText } from "@/lib/text";
import type { Product, ProductCategory } from "@/types/product";

type RawProduct = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number | null;
  old_price: number | null;
  image_url: string;
  active: boolean;
  featured: boolean;
  stock_status: string;
  created_at?: string | null;
  updated_at?: string | null;
  brand?: string | null;
  sku?: string | null;
  detail?: string | null;
  payment_note?: string | null;
  payment_info?: string | null;
  tags?: string[] | null;
  images?: string[] | null;
  most_viewed?: boolean | null;
  use_tags?: string[] | null;
  use?: string[] | null;
  specs?: Record<string, unknown> | null;
  youtube_url?: string | null;
};

const manometerSlugs = new Set([
  "teste-de-compressao",
  "teste-pressao-de-oleo",
  "teste-de-cilindros",
  "teste-bomba-combustivel",
  "teste-de-arrefecimento"
]);

function mapCategory(product: RawProduct): ProductCategory {
  if (manometerSlugs.has(product.slug)) {
    return "manometros";
  }

  const normalized = normalizeText(product.category);

  if (
    ["scanners", "diagnostico", "recalibracoes", "chaves", "consultas"].includes(
      normalized
    )
  ) {
    return "scanners";
  }

  if (
    ["maquinas", "injecao", "limpeza", "fluidos", "pneus", "alinhamento"].includes(
      normalized
    )
  ) {
    return "maquinas";
  }

  if (normalized === "manometros") {
    return "manometros";
  }

  return "equipamentos";
}

function inferBrand(product: RawProduct) {
  const source = normalizeText(
    `${product.name} ${product.description || ""} ${product.detail || ""}`
  );

  if (source.includes("autel")) return "Autel";
  if (source.includes("raven")) return "Raven";
  if (source.includes("launch")) return "Launch";
  if (source.includes("planatc")) return "Planatc";
  if (source.includes("injetec")) return "Injetec";
  if (source.includes("potente brasil") || source.includes("potente")) {
    return "Potente Brasil";
  }
  if (source.includes("chiptronic")) return "Chiptronic";
  if (source.includes("multimec")) return "Multimec";
  if (source.includes("laserteck")) return "Laserteck";
  if (source.includes("maxfort")) return "Maxfort";
  if (source.includes("autop")) return "Autop";
  if (source.includes("tecnoscopio")) return "Tecnoscopio";

  return "ScannerTec";
}

function inferUseTags(product: RawProduct) {
  const source = normalizeText(
    `${product.name} ${product.description} ${product.detail || ""} ${product.category}`
  );
  const tags = new Set<string>();

  if (source.includes("scanner") || source.includes("diagnostico")) {
    tags.add("diagnostico");
  }
  if (source.includes("recalibracao")) tags.add("recalibracao");
  if (source.includes("bateria") || source.includes("eletric")) {
    tags.add("bateria");
  }
  if (source.includes("freio")) tags.add("freios");
  if (source.includes("mola") || source.includes("suspens")) {
    tags.add("suspensao");
  }
  if (
    source.includes("elevador") ||
    source.includes("rampa") ||
    source.includes("pneu") ||
    source.includes("balanceadora") ||
    source.includes("alinhador") ||
    source.includes("macaco")
  ) {
    tags.add("auto center");
  }
  if (source.includes("elevador") || source.includes("rampa")) {
    tags.add("elevadores");
  }
  if (source.includes("moto")) tags.add("motos");
  if (source.includes("chave")) tags.add("chaves");
  if (
    source.includes("motor") ||
    source.includes("injecao") ||
    source.includes("bico")
  ) {
    tags.add("motor");
  }
  if (source.includes("arla") || source.includes("dnox")) tags.add("arla 32");

  return Array.from(tags);
}

function firstNonEmpty(values: Array<string[] | null | undefined>) {
  return values.find((value) => value && value.length) || [];
}

function buildSpecs(
  product: RawProduct,
  category: ProductCategory,
  brand: string,
  paymentInfo: string
) {
  const sourceSpecs = product.specs
    ? Object.fromEntries(
        Object.entries(product.specs).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string"
        )
      )
    : {};

  if (Object.keys(sourceSpecs).length) {
    return sourceSpecs;
  }

  return {
    "Categoria principal": category,
    "Grupo original": product.category,
    Marca: brand,
    "Condicao de pagamento": paymentInfo,
    "Observacao comercial": "Consultar detalhes com a ScannerTec"
  };
}

const sourceProducts = rawProducts as RawProduct[];

export const seedProducts: Product[] = sourceProducts.map((product) => {
  const category = mapCategory(product);
  const brand = product.brand?.trim() || inferBrand(product);
  const description =
    product.description?.trim() ||
    "Produto disponivel sob consulta com a equipe ScannerTec.";
  const paymentInfo =
    product.payment_info ||
    product.payment_note ||
    product.stock_status ||
    "Consulte condicoes";
  const imageUrl = product.image_url || "/assets/catalogo-secoes.jpeg";
  const tags = firstNonEmpty([product.tags]);
  const useTags = firstNonEmpty([
    product.use_tags,
    product.use,
    product.tags,
    inferUseTags(product)
  ]);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku || undefined,
    category,
    brand,
    description,
    detail:
      product.detail?.trim() ||
      `${product.name}. Linha ${brand} para oficinas, reparadores e auto centers.`,
    price: product.price,
    oldPrice: product.old_price,
    imageUrl,
    images: product.images?.length ? product.images : [imageUrl],
    youtubeUrl: product.youtube_url || undefined,
    active: product.active,
    featured: product.featured,
    mostViewed: Boolean(product.most_viewed),
    stockStatus: product.stock_status || "Consultar disponibilidade",
    paymentNote: product.payment_note || undefined,
    paymentInfo,
    tags,
    useTags,
    specs: buildSpecs(product, category, brand, paymentInfo),
    createdAt: product.created_at || undefined,
    updatedAt: product.updated_at || undefined
  };
});
