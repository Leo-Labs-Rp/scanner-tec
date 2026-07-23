import type { ProductCategory } from "@/types/product";

export const brandFallbacks = [
  "Autel",
  "Raven",
  "Launch",
  "Planatc",
  "Injetec",
  "Potente Brasil",
  "Chiptronic",
  "Multimec",
  "Laserteck"
] as const;

export const categoryLabels: Record<ProductCategory, string> = {
  scanners: "Scanners",
  maquinas: "Máquinas",
  manometros: "Manômetros",
  equipamentos: "Equipamentos"
};

export const productCategories: Array<{ label: string; value: ProductCategory; href: string }> = [
  { label: "Scanners", value: "scanners", href: "/categoria/scanners" },
  { label: "Máquinas", value: "maquinas", href: "/categoria/maquinas" },
  { label: "Manômetros", value: "manometros", href: "/categoria/manometros" },
  { label: "Equipamentos", value: "equipamentos", href: "/categoria/equipamentos" }
];

export const tagLabels: Record<string, string> = {
  diagnostico: "Diagnóstico",
  bateria: "Bateria / Elétrica",
  freios: "Freios",
  suspensao: "Suspensão",
  "auto center": "Auto center",
  motos: "Linha Moto",
  chaves: "Chaves",
  "arla 32": "ARLA 32",
  recalibracao: "Recalibrações",
  motor: "Motor",
  elevadores: "Elevadores / Rampas",
  maquinas: "Máquinas",
  manometros: "Manômetros",
  combustivel: "Combustível",
  arrefecimento: "Arrefecimento",
  ferramentas: "Ferramentas"
};

export const quickUseLinks = [
  { label: "Scanners", href: "/categoria/scanners", use: "diagnostico" },
  { label: "Máquinas", href: "/categoria/maquinas", use: "maquinas" },
  { label: "Manômetros", href: "/categoria/manometros", use: "manometros" },
  { label: "Linha Moto", href: "/buscar?uso=motos", use: "motos" },
  { label: "Recalibrações", href: "/buscar?uso=recalibracao", use: "recalibracao" },
  { label: "Bateria / Elétrica", href: "/buscar?uso=bateria", use: "bateria" },
  { label: "Freios", href: "/buscar?uso=freios", use: "freios" },
  { label: "Suspensão", href: "/buscar?uso=suspensao", use: "suspensao" },
  { label: "Auto Center", href: "/buscar?uso=auto%20center", use: "auto center" },
  { label: "Elevadores / Rampas", href: "/buscar?uso=elevadores", use: "elevadores" }
] as const;

export const menuGroups = [
  {
    label: "Scanners",
    href: "/categoria/scanners",
    category: "scanners",
    items: [
      { label: "Linha Auto", use: "diagnostico" },
      { label: "Linha Moto", use: "motos" },
      { label: "Recalibrações", use: "recalibracao" }
    ]
  },
  {
    label: "Máquinas",
    href: "/categoria/maquinas",
    category: "maquinas",
    items: [
      { label: "Bicos injetores", use: "motor" },
      { label: "Limpeza e fluidos", use: "maquinas" },
      { label: "Auto center", use: "auto center" }
    ]
  },
  {
    label: "Manômetros",
    href: "/categoria/manometros",
    category: "manometros",
    items: [
      { label: "Compressão e pressão", use: "manometros" },
      { label: "Bomba de combustível", use: "combustivel" },
      { label: "Arrefecimento", use: "arrefecimento" }
    ]
  },
  {
    label: "Equipamentos",
    href: "/categoria/equipamentos",
    category: "equipamentos",
    items: [
      { label: "Elevadores / Rampas", use: "elevadores" },
      { label: "Bateria / Elétrica", use: "bateria" },
      { label: "Ferramentas", use: "ferramentas" }
    ]
  }
] as const;

export const categoryAliases: Record<string, ProductCategory> = {
  scanner: "scanners",
  scanners: "scanners",
  diagnostico: "scanners",
  diagnosticos: "scanners",
  recalibracao: "scanners",
  recalibracoes: "scanners",
  chave: "scanners",
  chaves: "scanners",
  maquina: "maquinas",
  maquinas: "maquinas",
  injecao: "maquinas",
  limpeza: "maquinas",
  fluidos: "maquinas",
  pneus: "maquinas",
  alinhamento: "maquinas",
  manometro: "manometros",
  manometros: "manometros",
  teste: "manometros",
  testes: "manometros",
  ferramenta: "equipamentos",
  ferramentas: "equipamentos",
  equipamento: "equipamentos",
  equipamentos: "equipamentos",
  eletrica: "equipamentos",
  baterias: "equipamentos",
  freios: "equipamentos",
  elevadores: "equipamentos",
  macacos: "equipamentos"
};

export const copyReplacements: Array<[RegExp, string]> = [
  [/\bdiagnostico\b/gi, "diagnóstico"],
  [/\bdiagnosticos\b/gi, "diagnósticos"],
  [/\brecalibracao\b/gi, "recalibração"],
  [/\brecalibracoes\b/gi, "recalibrações"],
  [/\bsuspensao\b/gi, "suspensão"],
  [/\bfuncao\b/gi, "função"],
  [/\bfuncoes\b/gi, "funções"],
  [/\banalise\b/gi, "análise"],
  [/\bservico\b/gi, "serviço"],
  [/\bservicos\b/gi, "serviços"],
  [/\bgratis\b/gi, "grátis"],
  [/\btrifasico\b/gi, "trifásico"],
  [/\bpneumatica\b/gi, "pneumática"],
  [/\bpneumatico\b/gi, "pneumático"],
  [/\bdescarbonizacao\b/gi, "descarbonização"],
  [/\bhidraulico\b/gi, "hidráulico"],
  [/\bhidraulica\b/gi, "hidráulica"],
  [/\bRobo\b/g, "Robô"],
  [/\brobo\b/gi, "robô"],
  [/\bcusto-beneficio\b/gi, "custo-benefício"],
  [/\beletrica\b/gi, "elétrica"],
  [/\beletrico\b/gi, "elétrico"],
  [/\beletronico\b/gi, "eletrônico"],
  [/\beletronica\b/gi, "eletrônica"],
  [/\btecnico\b/gi, "técnico"],
  [/\btecnica\b/gi, "técnica"],
  [/\bpreco\b/gi, "preço"],
  [/\borcamento\b/gi, "orçamento"],
  [/\bcondicao\b/gi, "condição"],
  [/\bcondicoes\b/gi, "condições"],
  [/\bdisponivel\b/gi, "disponível"],
  [/\bmaquina\b/gi, "máquina"],
  [/\bmaquinas\b/gi, "máquinas"],
  [/\baplicacao\b/gi, "aplicação"],
  [/\baplicacoes\b/gi, "aplicações"],
  [/\btecnicas\b/gi, "técnicas"],
  [/\btecnica\b/gi, "técnica"],
  [/\bopcoes\b/gi, "opções"],
  [/\bproximos\b/gi, "próximos"],
  [/\bvisualizacao\b/gi, "visualização"]
];
