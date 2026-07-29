import type { ProductCategory } from "@/types/product";

type GoogleMerchantCategoryAssignment = {
  id: string;
  taxonomyPath: string;
  pendingManualReview: true;
};

// Initial mapping based on the official pt-BR taxonomy. Keep the review flag
// until each category is confirmed in Merchant Center.
export const googleMerchantCategoryAssignments: Record<
  ProductCategory,
  GoogleMerchantCategoryAssignment
> = {
  scanners: {
    id: "6482",
    taxonomyPath:
      "Veículos e peças > Peças e acessórios de veículos > Manutenção, cuidado e decoração para veículos motorizados > Dispositivos de diagnóstico para veículos",
    pendingManualReview: true
  },
  maquinas: {
    id: "8236",
    taxonomyPath:
      "Veículos e peças > Peças e acessórios de veículos > Manutenção, cuidado e decoração para veículos motorizados > Ferramentas especializadas e de reparos para veículos",
    pendingManualReview: true
  },
  manometros: {
    id: "1732",
    taxonomyPath:
      "Ferragens > Ferramentas > Sensores e ferramentas para medição > Manômetros",
    pendingManualReview: true
  },
  equipamentos: {
    id: "8236",
    taxonomyPath:
      "Veículos e peças > Peças e acessórios de veículos > Manutenção, cuidado e decoração para veículos motorizados > Ferramentas especializadas e de reparos para veículos",
    pendingManualReview: true
  }
};
