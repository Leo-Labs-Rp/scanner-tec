export type ProductCategory = "scanners" | "maquinas" | "manometros" | "equipamentos";

export type Product = {
  id: string;
  name: string;
  slug: string;
  sku?: string;
  category: ProductCategory;
  brand?: string;
  fullName?: string;
  commercialSummary?: string;
  applications?: string;
  benefits?: string[];
  compatibility?: string;
  priceOrCondition?: string;
  imageAlt?: string;
  description: string;
  detail?: string;
  price: number | null;
  oldPrice: number | null;
  imageUrl: string;
  images?: string[];
  youtubeUrl?: string;
  active: boolean;
  featured: boolean;
  mostViewed?: boolean;
  stockStatus: string;
  paymentNote?: string;
  paymentInfo?: string;
  tags?: string[];
  useTags?: string[];
  specs?: Record<string, string>;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductInput = Omit<Product, "id" | "slug" | "createdAt" | "updatedAt"> & {
  id?: string;
  slug?: string;
};

export type CartItem = Product & {
  quantity: number;
};
