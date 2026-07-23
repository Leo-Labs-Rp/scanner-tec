import type { HomeBannerSettings, HomeBannerSlide } from "@/types/site-settings";

export const defaultBannerSlides: HomeBannerSlide[] = [
  {
    id: "banner-1",
    eyebrow: "Destaque ScannerTec",
    title: "Scanners e equipamentos para elevar a performance da oficina.",
    description:
      "Configure a vitrine principal com imagem, texto e produto vinculado para destacar o melhor momento comercial da loja.",
    imageUrl: "/assets/marcas-parceiras.jpeg",
    linkedProductSlug: "scanner-multimec-x3"
  },
  {
    id: "banner-2",
    eyebrow: "Linha profissional",
    title: "Escolha scanners, máquinas, manômetros e equipamentos com atendimento consultivo.",
    description:
      "Monte uma vitrine rotativa com os itens mais fortes da ScannerTec e direcione o cliente para o produto certo.",
    imageUrl: "/assets/catalogo-secoes.jpeg",
    linkedProductSlug: "autel-mx900"
  }
];

export const defaultHomeBannerSettings: HomeBannerSettings = {
  rotationMs: 4000,
  slides: defaultBannerSlides
};
