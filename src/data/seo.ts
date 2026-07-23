import type { ProductCategory } from "@/types/product";

export const defaultSeoKeywords = [
  "scanner automotivo",
  "equipamentos automotivos",
  "diagnóstico automotivo",
  "scanner para oficina",
  "máquinas automotivas",
  "manômetros automotivos",
  "equipamentos para oficina",
  "ScannerTec",
  "São José do Rio Preto - SP"
];

export const categorySeoCopy: Record<ProductCategory, { title: string; description: string; intro: string[] }> = {
  scanners: {
    title: "Scanners automotivos",
    description:
      "Scanners automotivos profissionais para diagnóstico, leitura e programação com atendimento consultivo em São José do Rio Preto.",
    intro: [
      "A categoria de scanners da ScannerTec reúne equipamentos para diagnóstico automotivo, leitura de falhas, testes avançados e rotinas de oficina com mais agilidade.",
      "Aqui você encontra soluções para linha leve, aplicações especiais e recalibrações, com apoio consultivo para escolher o scanner certo para a realidade da oficina.",
      "Se você busca scanner automotivo em São José do Rio Preto, esta vitrine concentra opções profissionais com orientação de compra e atendimento direto pelo WhatsApp."
    ]
  },
  maquinas: {
    title: "Máquinas automotivas",
    description:
      "Máquinas para limpeza, testes e serviços de oficina com atendimento consultivo e seleção profissional pela ScannerTec.",
    intro: [
      "A linha de máquinas automotivas da ScannerTec foi organizada para oficinas que precisam elevar produtividade em serviços de limpeza, fluidos, testes e processos técnicos.",
      "São equipamentos voltados para uso profissional, com foco em operação prática, durabilidade e suporte comercial antes da compra.",
      "Se a sua oficina procura máquinas automotivas em São José do Rio Preto, esta categoria facilita a comparação entre soluções e a solicitação rápida de orçamento."
    ]
  },
  manometros: {
    title: "Manômetros e testes automotivos",
    description:
      "Manômetros e kits de teste para pressão, compressão e medições técnicas com suporte da ScannerTec em São José do Rio Preto.",
    intro: [
      "Nesta categoria estão os manômetros e equipamentos de teste usados para medições técnicas em diagnóstico automotivo, como pressão, compressão e validações de sistema.",
      "A ScannerTec organiza essa vitrine para facilitar a escolha de ferramentas mais adequadas para oficinas, reparadores e auto centers que trabalham com análise precisa.",
      "Para quem busca manômetros automotivos em São José do Rio Preto, esta página concentra opções profissionais com apoio consultivo para compra."
    ]
  },
  equipamentos: {
    title: "Equipamentos para oficina",
    description:
      "Equipamentos automotivos profissionais para oficina, auto center e reparação com atendimento consultivo da ScannerTec.",
    intro: [
      "A categoria de equipamentos reúne soluções complementares para oficina, como elevadores, ferramentas, estruturas de apoio e itens voltados à rotina operacional do reparador.",
      "A proposta da ScannerTec é ajudar na escolha de equipamentos com melhor encaixe para o perfil de serviço da oficina, auto center ou centro de diagnóstico.",
      "Se você procura equipamentos automotivos em São José do Rio Preto, esta vitrine foi montada para facilitar comparação, avaliação e solicitação de orçamento."
    ]
  }
};

export const organizationSeoData = {
  type: "AutoPartsStore",
  name: "ScannerTec",
  description:
    "ScannerTec em São José do Rio Preto com scanners automotivos, máquinas, manômetros e equipamentos para oficinas.",
  addressLocality: "São José do Rio Preto",
  addressRegion: "SP",
  addressCountry: "BR",
  openingHours: "Mo-Fr 08:00-18:00",
  contactType: "sales",
  contactAreaServed: "BR",
  availableLanguages: ["pt-BR"]
} as const;
