# Relatório completo de arquitetura e melhoria - ScannerTec

Data da análise: 23/07/2026

Repositório analisado: `C:\Projeto-Github\organizacao\scanner-tec`

Branch analisada: `chore/cleanup-estrutura`

Base da branch: `main` em `ec6e73a`

Objetivo deste documento: entregar a outro revisor técnico, especialmente ao Claude,
um retrato atual do sistema, os riscos confirmados, as hipóteses que ainda precisam de
validação e uma ordem segura de evolução.

---

## 1. Resumo executivo

O ScannerTec é um catálogo comercial em Next.js com:

- vitrine pública;
- busca e filtros por categoria, marca, preço e uso;
- páginas de produto;
- lista de orçamento persistida no navegador;
- contato e orçamento via WhatsApp;
- checkout opcional pelo Mercado Pago;
- painel administrativo;
- CRUD de produtos;
- importação e exportação Excel;
- upload de imagens no Supabase Storage;
- banner configurável;
- metadata, canonical, JSON-LD, sitemap e robots.

O sistema está funcional e a arquitetura atual é adequada para o tamanho do produto.
Não há justificativa para separar o projeto em microsserviços. O melhor caminho é
continuar com um único aplicativo Next.js, mas fortalecer as fronteiras entre:

1. rotas e renderização;
2. regras de catálogo e comércio;
3. acesso ao Supabase;
4. autenticação e APIs administrativas;
5. dados estáticos;
6. componentes interativos.

### Estado técnico atual

- `npm run lint`: aprovado em 23/07/2026.
- TypeScript com `strict: true`: aprovado.
- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`: aprovado.
- `npm run build`: aprovado.
- `git diff --check`: aprovado.
- Não existem testes automatizados.
- Não existe pipeline de CI no repositório.
- `npm audit --omit=dev`: 6 vulnerabilidades, sendo 3 altas e 3 moderadas.
- A build gera 19 arquivos estáticos JS/CSS, total bruto de aproximadamente 931 KB.
- O CSS final principal tem aproximadamente 88 KB sem compressão.
- O snapshot de produção do Unlighthouse tem desempenho alto, mas contém problemas
  repetidos de acessibilidade, SEO e descoberta da imagem LCP.
- O Supabase apontado pela `.env.local` possui 72 registros: 68 ativos e 4 inativos.
  O fallback local possui 75, portanto a troca silenciosa de origem altera o catálogo.

### Alertas que devem ser tratados antes de um novo deploy

1. **WhatsApp:** a produção auditada ainda aponta para `5517981126458`. O valor de
   exemplo `17 98112-6458` normaliza exatamente para o mesmo número. Se esse é o
   número banido, o número novo ainda não foi informado no projeto.
2. **Branch:** `chore/cleanup-estrutura` está cinco commits à frente de `main`.
   Publicar `main` hoje não inclui essa limpeza.
3. **Dependências:** o `npm audit` acusa vulnerabilidades altas no Next.js atual e no
   pipeline de imagem. Não executar `npm audit fix --force` sem revisar o diff.
4. **Ambiente de build:** `SUPABASE_URL` e variáveis `NEXT_PUBLIC_*` precisam existir
   durante a build. Configurá-las apenas depois de enviar uma pasta pronta não recompila
   o código nem o `remotePatterns` do Next.
5. **Sitemap e noindex:** há produtos enviados ao sitemap que recebem `noindex`.
6. **Fallback silencioso:** uma falha do Supabase pode fazer a produção trocar
   silenciosamente para os 75 produtos locais, escondendo indisponibilidade ou
   divergência de dados.

---

## 2. Estado Git e relação entre branches

### Branch atual

`chore/cleanup-estrutura`

### Commits existentes acima de `main`

| Commit | Descrição |
| --- | --- |
| `6d08dab` | auditoria inicial da limpeza |
| `72c90a4` | separação de dados estáticos de catálogo e SEO |
| `d3ad398` | consolidação de texto e helper REST do Supabase |
| `c7ef675` | compartilhamento do shell comercial |
| `57e4c1a` | revisão final da limpeza interna |

### Estado do worktree antes deste relatório

- `.unlighthouse/` estava não rastreada.
- Nenhum arquivo de código estava modificado.
- `.unlighthouse/` contém 193 arquivos e aproximadamente 31,4 MB.
- Esta pasta deve ser ignorada ou gerada fora da raiz do repositório.

### Implicação operacional

Antes de produção, escolher explicitamente uma destas opções:

1. validar esta branch e fazer merge em `main`;
2. criar uma branch de release baseada nela;
3. publicar esta branch como preview.

Não assumir que `main` já contém a reorganização.

---

## 3. Stack e dependências

### Runtime e framework

- Node.js 20+ segundo o README.
- Next.js `16.2.9`, App Router e Turbopack.
- React `19.2.4`.
- React DOM `19.2.4`.
- TypeScript `5.9.3` instalado.
- ESLint 9 com regras do Next, Core Web Vitals e TypeScript.

### Dependências de aplicação

| Pacote | Uso |
| --- | --- |
| `next` | framework, rotas, SSR, metadata e imagens |
| `react` / `react-dom` | interface e componentes clientes |
| `lucide-react` | ícones locais, sem Font Awesome remoto |
| `exceljs` | importação e exportação administrativa de XLSX |

### Configuração positiva

- `strict: true`.
- Alias `@/*` para `src/*`.
- `next/image` configurado para AVIF e WebP.
- Cache mínimo de imagem de 24 horas.
- Sem Font Awesome ou webfont externa bloqueante.
- `package-lock.json` presente.
- `.gitattributes` presente e força LF para arquivos de texto.
- Arquivos binários são declarados como binários no Git.

### Pontos de melhoria

- Falta `engines.node` no `package.json`.
- Falta `.nvmrc` ou `.node-version`.
- Falta script explícito de `typecheck`.
- Falta script de testes.
- Falta validação central de ambiente.
- `npm ls --depth=0` mostrou `@emnapi/runtime` como extraneous no `node_modules`
  local. Confirmar com instalação limpa usando `npm ci`.
- O pacote é chamado `scannertec-pro`, enquanto a pasta é `scanner-tec`.
  Não quebra a aplicação, mas deve ser uma decisão consciente.

---

## 4. Inventário quantitativo

### Repositório

- 242 arquivos rastreados pelo Git.
- 38 arquivos `.ts` em `src`.
- 24 arquivos `.tsx` em `src`.
- 6 arquivos `.css` em `src`.
- 1 JSON de fallback de produtos.
- 1 SVG no `src/app`.

### Linhas aproximadas

| Tipo | Arquivos | Linhas |
| --- | ---: | ---: |
| TypeScript `.ts` | 38 | 3.947 |
| React `.tsx` | 24 | 4.306 |
| CSS | 6 | 6.820 |
| JSON de produtos | 1 | 977 |

O total de código e estilos no `src` supera 15 mil linhas, sem contar o JSON.

### Assets

- `public`: 138 arquivos, aproximadamente 8,97 MB.
- `public/assets/products`: 115 arquivos, aproximadamente 4,52 MB.
- pastas `nao-usadas`: 34 arquivos, aproximadamente 4,02 MB.

As pastas chamadas `nao-usadas` representam quase metade do peso de `public`, mas não
devem ser apagadas sem conferir referências no Supabase e URLs antigas indexadas.

### Maiores arquivos atuais

| Arquivo | Linhas | Responsabilidade atual |
| --- | ---: | --- |
| `src/app/styles/responsive.css` | 2.050 | todos os breakpoints e correções responsivas |
| `src/app/styles/catalog.css` | 1.800 | catálogo, PDP, filtros e CTAs |
| `src/app/styles/home.css` | 1.485 | home, vitrine, banner e seções comerciais |
| `src/components/AdminProducts.tsx` | 1.316 | praticamente todo o painel administrativo |
| `src/app/styles/base.css` | 790 | tokens, header, cards e controles globais |
| `src/app/styles/admin.css` | 690 | painel administrativo |
| `src/components/ProductDetailsPage.tsx` | 549 | PDP completa e CTAs persistentes |
| `src/components/CatalogExplorer.tsx` | 530 | filtros e catálogo de categoria/busca |
| `src/components/Storefront.tsx` | 499 | home e carrosséis |
| `src/lib/product-spreadsheet.ts` | 463 | contrato Excel, parse e geração |
| `src/lib/supabase-products.ts` | 387 | mapeamento, fallback e CRUD |
| `src/lib/seed-products.ts` | 350 | conversão do JSON local em produtos |
| `src/lib/seo.ts` | 309 | metadata e JSON-LD |

---

## 5. Estrutura de pastas

```text
scanner-tec/
  src/
    app/                  rotas, APIs, layout, sitemap, robots e CSS
      admin/
      api/
      buscar/
      categoria/
      pagamento/
      produto/
      sobre/
      styles/
    components/           15 componentes de UI em uma pasta única
    data/                 constantes estáticas de banner, catálogo e SEO
    features/
      admin/              helpers de formulário
      catalog/            configuração visual do catálogo
    hooks/                carrinho, checkout e shell comercial
    lib/                  regras, integrações, SEO, Supabase e fallback
    types/                tipos de produto e banner
  public/
    assets/
      products/
      nao-usadas/
      google-profile-kit/
  scripts/                sincronização e auditorias de conteúdo
  supabase/
    migrations/
    schema.sql
  reports/                relatórios regeneráveis
  artifacts/              evidências visuais
```

### Avaliação

A separação `app`, `data`, `hooks`, `lib` e `types` está coerente. O problema principal
não é a quantidade de pastas, mas o tamanho e a mistura de responsabilidades em alguns
arquivos.

### Estrutura recomendada, sem reescrita

```text
src/
  app/                    adaptadores de rota e composição de páginas
  components/
    admin/
    catalog/
    commerce/
    contact/
    layout/
    product/
  data/                   somente constantes estáticas
  features/
    admin/
    catalog/
    checkout/
    product/
  hooks/
  lib/
    server/               módulos que usam segredo ou filesystem
      auth/
      supabase/
      checkout/
    shared/               helpers sem dependência de browser ou servidor
  types/
```

Não mover tudo de uma vez. Primeiro dividir `AdminProducts`, depois organizar os arquivos
que já têm fronteira clara. Adicionar `import "server-only"` aos módulos que usam
`SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_TOKEN`, filesystem ou Mercado Pago.

---

## 6. Arquitetura atual

```mermaid
flowchart TD
  Browser["Navegador"] --> PublicRoutes["Rotas públicas Next.js"]
  Browser --> AdminRoutes["Admin e APIs"]
  PublicRoutes --> ProductRepository["supabase-products.ts"]
  PublicRoutes --> SiteSettings["site-settings.ts"]
  ProductRepository --> SupabaseRest["Supabase REST"]
  ProductRepository --> LocalFallback["JSON + seed local"]
  SiteSettings --> SupabaseRest
  AdminRoutes --> Auth["auth.ts"]
  AdminRoutes --> ProductRepository
  AdminRoutes --> Storage["Supabase Storage"]
  AdminRoutes --> Spreadsheet["ExcelJS"]
  Browser --> CheckoutAPI["/api/checkout"]
  CheckoutAPI --> ProductRepository
  CheckoutAPI --> MercadoPago["Mercado Pago"]
  CheckoutAPI --> WhatsApp["wa.me"]
```

### Característica principal

O servidor Next concentra toda a comunicação que usa segredo. O navegador não recebe
`SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_TOKEN` nem `MERCADO_PAGO_ACCESS_TOKEN`. Isso é
correto e deve ser preservado.

### Problema de fronteira

Os módulos de servidor ainda não estão marcados como exclusivos do servidor. Uma
importação acidental futura pode tentar incluir código sensível ou dependências Node em
um componente cliente. O Next normalmente bloqueia parte desses casos, mas uma marcação
explícita melhora a segurança.

---

## 7. Rotas públicas

| Rota | Renderização | Dados | Indexação |
| --- | --- | --- | --- |
| `/` | dinâmica | produtos + banner | indexável |
| `/buscar` | dinâmica | todos os produtos | `noindex, follow` |
| `/categoria/[category]` | dinâmica | todos os produtos | indexável pela categoria |
| `/produto/[slug]` | dinâmica | produto + todos para relacionados | condicional |
| `/sobre` | dinâmica | todos os produtos para marcas/contagem | indexável |
| `/pagamento/[status]` | dinâmica | sem banco | `noindex, nofollow` |
| `/robots.txt` | estática | configuração local | pública |
| `/sitemap.xml` | dinâmica | todos os produtos | pública |

### Observações

- Todas as páginas comerciais acabam dinâmicas porque o acesso ao Supabase usa
  `cache: "no-store"`.
- A página Sobre carrega todos os produtos apenas para calcular marcas e estatísticas.
- Categoria e busca recebem todos os produtos e filtram no cliente.
- A PDP busca o produto e depois carrega a lista completa para três relacionados.
- Um slug de categoria inválido vira `scanners` e responde 200, em vez de 404 ou
  redirecionamento. Isso pode criar URLs duplicadas.

---

## 8. APIs e proteção

| Endpoint | Método | Proteção | Responsabilidade |
| --- | --- | --- | --- |
| `/api/products` | GET | público; `includeInactive=true` exige admin | listar produtos |
| `/api/products` | POST | admin | criar produto |
| `/api/products/[id]` | PUT | admin | atualizar produto |
| `/api/products/[id]` | DELETE | admin | excluir produto |
| `/api/checkout` | POST | público | WhatsApp ou preferência Mercado Pago |
| `/api/site-settings/banner` | GET/PUT | admin | ler e salvar banner |
| `/api/admin/session` | GET | cookie | estado da sessão |
| `/api/admin/session` | POST | rate limit em memória | login |
| `/api/admin/session` | DELETE | cookie | logout |
| `/api/admin/storage` | GET/POST | admin | status/criação de bucket |
| `/api/admin/storage/upload` | POST | admin | upload de imagem |
| `/api/admin/products/export` | GET | admin | gerar XLSX |
| `/api/admin/products/import` | POST | admin | importar XLSX |

### Ponto positivo

As rotas administrativas atuais chamam `requireAdmin`. A service role fica no servidor.

### Risco de manutenção

A proteção é repetida manualmente em cada handler. Uma rota administrativa nova pode ser
criada sem autenticação por esquecimento. Um wrapper de handler ou uma camada
administrativa comum reduz esse risco sem exigir middleware global.

---

## 9. Fluxo de produtos e Supabase

### Fonte principal

`src/lib/supabase-products.ts` acessa `public.products` pela API REST do Supabase usando
a service role.

### Fallback local

`src/lib/produtos_scannertec.json` possui 75 registros. `seed-products.ts`:

- mapeia o formato legado para `Product`;
- infere categoria, marca e tags;
- resolve imagens existentes em `public/assets/products`;
- gera SVG em data URL quando a imagem não existe;
- preenche descrição, detalhes, pagamento e status;
- marca destaques por uma lista fixa.

### Snapshot somente leitura do Supabase configurado - 23/07/2026

Uma consulta agregada, sem escrita e sem exibição de credenciais, encontrou:

| Métrica | Resultado |
| --- | ---: |
| Total | 72 |
| Ativos | 68 |
| Inativos | 4 |
| Destaques | 19 |
| Equipamentos | 28 |
| Manômetros | 7 |
| Máquinas | 11 |
| Scanners | 26 |
| Imagens locais | 25 |
| Imagens no Supabase Storage | 47 |
| Nome igual à descrição | 17 |
| Slugs ainda contendo `atualizacao` ou `diagrama-eletrico` | 0 |
| Tags de uso ainda contendo atualização/licença | 0 |

Todos os 68 produtos ativos retornaram sem conteúdo persistido em `full_name`,
`commercial_summary`, `applications`, `benefits` e `compatibility`. O código preenche
fallbacks em memória, por isso a interface continua funcionando, mas o conteúdo
estruturado previsto no schema não está efetivamente preenchido no banco consultado.

Esse snapshot também explica por que ambientes podem mostrar quantidades diferentes:

- origem Supabase: 68 produtos ativos;
- fallback local: 75 produtos ativos;
- uma falha silenciosa pode adicionar sete itens à vitrine sem deploy ou aviso.

### Comportamento crítico

`listProducts` usa fallback em três situações:

1. credenciais ausentes;
2. erro de rede ou banco;
3. consulta bem-sucedida com zero linhas.

Esse comportamento mantém o site no ar, mas torna a origem dos dados invisível. Um
incidente pode parecer apenas uma mudança na quantidade ou no conteúdo dos produtos.

### Recomendação

Retornar internamente um resultado semelhante a:

```ts
type ProductSourceResult = {
  products: Product[];
  source: "supabase" | "fallback";
  degraded: boolean;
  reason?: string;
};
```

Em produção:

- registrar falhas com contexto;
- emitir métrica/alerta quando o fallback for usado;
- não usar fallback para uma tabela vazia sem uma decisão explícita;
- considerar cache do último resultado válido;
- mostrar estado degradado apenas no admin, não necessariamente ao cliente.

### Outros pontos

- `dedupeProducts` percorre o `Map` dentro de cada produto e é O(n²). Hoje, com 75
  produtos, o impacto é pequeno.
- `DbProduct` é manual e pode divergir do schema. Gerar tipos do Supabase reduziria
  drift.
- A normalização corrige dados em tempo de leitura. Isso protege a UI, mas pode esconder
  problemas permanentes no banco.
- IDs antigos continuam existindo em alguns produtos, enquanto o slug já é canônico.
- Alterar um slug pelo admin não cria redirect automaticamente.
- Excluir um produto faz hard delete. Para catálogo, desativar costuma ser mais seguro.

---

## 10. Banco de dados e migrations

### Tabelas versionadas

#### `public.products`

Grupos de campos:

- identidade: `id`, `slug`, `sku`;
- catálogo: `name`, `category`, `brand`;
- conteúdo: `full_name`, `commercial_summary`, `description`, `detail`;
- aplicação: `applications`, `benefits`, `compatibility`;
- comercial: `price`, `old_price`, `price_or_condition`, `stock_status`,
  `payment_note`, `payment_info`;
- mídia: `image_url`, `images`, `image_alt`, `youtube_url`;
- classificação: `tags`, `use_tags`, `use`, `specs`;
- estado: `active`, `featured`, `most_viewed`;
- auditoria: `created_at`, `updated_at`.

#### `public.site_settings`

- `key` como chave primária;
- `value` em JSONB;
- `updated_at`.

### Índices existentes

- `active`;
- `category`;
- `full_name`;
- `commercial_summary`;
- `featured`;
- `most_viewed`;
- GIN em `use_tags`;
- GIN em `use`.

### Problemas de reprodutibilidade

1. Não existe uma migration inicial que crie `products`.
2. `schema.sql` contém criação, alterações incrementais e registros de exemplo.
3. As migrations incrementais presumem que a tabela já existe.
4. Não há configuração do Supabase CLI versionada.
5. Não há comando documentado para aplicar e verificar migrations.
6. `supabase/update_produtos_risco.sql` duplica exatamente uma migration.

Uma instalação nova não é reproduzível apenas rodando `supabase/migrations` em ordem.

### Integridade ausente ou não codificada

- Não há trigger para atualizar `updated_at` em toda alteração.
- Não há constraints de preço não negativo.
- Não há validação de formato de URL.
- Não há validação do shape de `site_settings.value`.
- Não há política versionada para slug antigo.
- Não há RLS ou policies nos SQLs do repositório.
- O banco consultado não possui conteúdo nos cinco campos estruturados dos 68 produtos
  ativos, apesar de esses campos fazerem parte do schema versionado.

RLS pode existir manualmente no Supabase, mas não está documentado nem reproduzível.
Como a aplicação usa service role, ela ignora RLS; ainda assim, RLS protege contra uso
acidental de chave anon em outros clientes.

### Melhor direção

1. Criar baseline versionada do estado real do banco.
2. Adicionar trigger genérica de `updated_at`.
3. Versionar RLS e policies.
4. Separar schema de dados de exemplo.
5. Deprecar o campo legado `use` depois de migrar consumidores.
6. Criar tabela de aliases de slug ou histórico de redirects.
7. Adicionar verificação de drift em CI ou em script operacional.

---

## 11. Autenticação administrativa

### Implementação atual

- Um único segredo `ADMIN_TOKEN`.
- Comparação de token com `timingSafeEqual` no login e nas APIs.
- Cookie `httpOnly`, `sameSite=lax`, `secure` em produção e duração de 8 horas.
- Rate limit de 8 tentativas em 15 minutos.

### Pontos positivos

- O token não fica em localStorage.
- O cookie não é legível pelo JavaScript.
- A comparação principal é constante no tempo.
- Sem `ADMIN_TOKEN`, o painel fica indisponível.

### Riscos confirmados

1. O cookie contém o próprio `ADMIN_TOKEN`, em
   `src/lib/auth.ts:139`. Um vazamento de cookie equivale ao vazamento do segredo
   permanente.
2. `hasAdminSession` compara strings diretamente em `src/lib/auth.ts:112`.
3. O rate limit usa um `Map` em memória em `src/lib/auth.ts:9`. Em serverless, cada
   instância tem seu próprio contador e reinícios apagam o histórico.
4. O IP vem de headers de proxy e precisa ser validado para Netlify/Vercel.
5. O mapa não possui limpeza periódica global.
6. Não há rotação, usuário, papel, log de auditoria nem revogação de sessão individual.
7. O parâmetro `next` aceita qualquer string iniciada por `/`. `//dominio-malicioso`
   também passa e depois é usado em `window.location.href`, criando open redirect.

### Evolução recomendada

Opção simples:

- cookie com sessão aleatória ou payload assinado e expirável;
- hash/HMAC do token, sem guardar o token bruto;
- rate limit persistente;
- validar `next` como path interno que comece com uma única `/`;
- registrar login, logout e alterações administrativas;
- adicionar expiração e rotação.

Opção mais robusta:

- Supabase Auth ou outro provedor;
- papéis administrativos;
- MFA;
- trilha de auditoria.

Para o tamanho atual, a opção simples é suficiente se bem implementada.

---

## 12. Validação de entrada e APIs

As rotas usam coerção TypeScript, por exemplo:

```ts
const input = (await request.json()) as ProductInput;
```

Isso não valida dados recebidos em runtime.

### Casos afetados

- criação e atualização de produto;
- banner;
- checkout;
- login;
- importação;
- campos de URL;
- tags, specs, preço e quantidade.

### Problemas concretos

- `/api/checkout` presume que `body.items` existe e é array.
- Quantidade não é limitada a inteiro nem a um máximo.
- POST/PUT de produto pode receber shape parcial ou tipos errados.
- URLs de imagem e YouTube não têm allowlist ou validação de protocolo.
- A importação XLSX não tem limite explícito de tamanho.
- O upload valida MIME e tamanho, mas não verifica assinatura real do arquivo.

### Recomendação

Adicionar schemas de runtime, por exemplo com Zod, Valibot ou validação manual
centralizada:

- `ProductInputSchema`;
- `BannerSettingsSchema`;
- `CheckoutSchema`;
- `AdminLoginSchema`;
- `UploadMetadataSchema`.

Retornar 400/422 com erro por campo. Não retornar 500 para entrada inválida.

---

## 13. Checkout e Mercado Pago

### Fluxo atual

1. O cliente envia somente IDs e quantidades.
2. O servidor relê os produtos e preços.
3. Se não houver token do Mercado Pago ou algum item não tiver preço, retorna WhatsApp.
4. Caso contrário, cria uma preferência no Mercado Pago.
5. O usuário volta para uma rota de sucesso, erro ou pendência.

### Ponto de segurança positivo

O preço enviado pelo navegador não é confiado. O servidor usa o preço do catálogo atual.

### Lacunas

- Não há persistência de pedido.
- Não há `external_reference`.
- Não há idempotência.
- Não há webhook.
- Não há validação de pagamento no retorno.
- `/pagamento/sucesso` pode ser acessada diretamente por qualquer pessoa e exibe
  "Pagamento aprovado".
- Não há timeout explícito no fetch externo.
- Não há rate limit no endpoint público.
- Uma importação ou edição de preço ocorre sem histórico comercial.
- Não há tratamento detalhado do erro retornado pelo Mercado Pago.

### Decisão necessária

Se o Mercado Pago não é usado em produção, remover ou desativar formalmente esse fluxo
reduz superfície. Se é usado, implementar pedido + webhook antes de tratar a página de
retorno como confirmação real.

---

## 14. WhatsApp e variáveis públicas

### Implementação

`src/lib/whatsapp.ts` centraliza a normalização e os links `wa.me`.

`NEXT_PUBLIC_WHATSAPP_NUMBER` é a fonte dos links. Outros dois valores são usados para
exibição e Schema.org:

- `NEXT_PUBLIC_WHATSAPP_DISPLAY_NUMBER`;
- `NEXT_PUBLIC_WHATSAPP_E164`.

### Problema operacional confirmado

O snapshot de produção de 23/07/2026 contém links para:

```text
https://wa.me/5517981126458
```

O `.env.example` contém:

```text
NEXT_PUBLIC_WHATSAPP_NUMBER=17981126458
NEXT_PUBLIC_WHATSAPP_DISPLAY_NUMBER=(17) 98112-6458
NEXT_PUBLIC_WHATSAPP_E164=+55 17 98112-6458
```

Esses três valores representam o mesmo número `5517981126458`. Portanto, o número
apresentado anteriormente como novo não difere do número antigo banido.

### Outros riscos

- Sem `NEXT_PUBLIC_WHATSAPP_NUMBER`, o código gera `wa.me/` sem destino.
- Os três valores podem divergir entre si.
- Variáveis `NEXT_PUBLIC_*` são incorporadas na build.
- Alterar a variável no provedor sem uma nova build não altera o JavaScript já gerado.

### Recomendação

1. Confirmar o número novo real com todos os dígitos.
2. Usar uma única variável canônica.
3. Derivar E.164 e texto de exibição a partir dela.
4. Falhar a build de produção quando o número estiver vazio ou inválido.
5. Criar teste que confira todos os links renderizados.
6. Fazer nova build e deploy depois de mudar a variável.

---

## 15. Imagens e Storage

### Fluxo atual

- Bucket: `scannertec-assets`.
- Pastas: `banners` e `products`.
- Bucket público criado pelo admin.
- MIME permitido: JPG, PNG e WebP.
- Limite: 10 MB.
- Nome do objeto sanitizado e acrescido de timestamp.
- Upload usa service role.
- Imagens públicas do Supabase são transformadas para 700x700, qualidade 80.
- `next/image` gera formatos modernos e `srcset`.

### Pontos positivos

- SVG não é aceito no upload administrativo.
- MIME e tamanho são validados.
- A chave de serviço não vai ao cliente.
- URLs persistidas no banco não precisam de novo deploy.
- A transformação reduziu o peso das imagens no trabalho anterior.

### Riscos

1. O bucket é público por design.
2. O MIME é informado pelo cliente e não há inspeção da assinatura.
3. Não há exclusão de arquivos órfãos.
4. Upload repetido pode acumular arquivos.
5. Não há quota por usuário ou operação.
6. `x-upsert: true` é pouco relevante com timestamp, mas permite sobrescrever se houver
   colisão de caminho.
7. `next.config.ts` só libera o hostname presente em `SUPABASE_URL` durante a build.
8. O helper considera qualquer URL com path do Supabase otimizável, mas o Next só aceita
   o hostname configurado.

### Risco específico de deploy manual

Se a pasta for buildada sem `SUPABASE_URL` e a variável for adicionada depois:

- `remotePatterns` fica vazio;
- a UI pode tentar usar o otimizador do Next para uma URL não permitida;
- imagens podem falhar mesmo com o banco configurado no runtime.

Para deploy por pasta, todas as variáveis de build precisam existir antes de
`npm run build`.

---

## 16. SEO técnico

### O que existe

- metadata global;
- metadata específica de home, categoria, produto e Sobre;
- canonical;
- Open Graph;
- Twitter cards;
- Organization/AutomotiveBusiness JSON-LD;
- WebSite/SearchAction;
- Product;
- BreadcrumbList;
- robots;
- sitemap;
- redirects permanentes para três slugs legados.

### Pontos positivos

- Busca recebe `noindex, follow`.
- Admin recebe `noindex, nofollow`.
- Redirects preservam os caminhos antigos de recalibração e consulta técnica.
- O sitemap não inclui admin, API, busca nem pagamento.
- O JSON-LD é produzido no servidor.

### Problemas confirmados

#### Sitemap contradiz `noindex`

`buildProductMetadata` aplica `noindex` quando nome e descrição são duplicados. O
sitemap inclui todos os produtos ativos sem aplicar a mesma regra.

No Unlighthouse:

- um produto Cummins recebeu SEO 69 por `noindex`;
- a máquina geradora de fumaça recebeu SEO 69 pelo mesmo motivo.

Sitemaps devem conter somente URLs canônicas e indexáveis.

#### `lastModified` artificial

O sitemap usa `new Date()` para todas as URLs em toda requisição. Isso sinaliza ao
Google que todo o site mudou sempre. O tipo `Product` não expõe `updated_at`.

#### Categoria inválida

Qualquer categoria desconhecida vira scanners e responde 200. Deve retornar 404 ou
redirect canônico.

#### Schema de estoque

Todo produto com preço recebe `availability: InStock`, independentemente de
`stockStatus`. Isso pode divergir do catálogo.

#### Serialização JSON-LD

`dangerouslySetInnerHTML` recebe `JSON.stringify` diretamente. Conteúdo de produto vem
do banco. É recomendável escapar `<` como `\u003c` em um helper de JSON-LD para impedir
fechamento de tag `script` por conteúdo importado.

#### Robots e noindex

`/pagamento` está bloqueado em robots e também possui `noindex`. Um crawler bloqueado
não lê o `noindex`. Definir a política desejada:

- para impedir crawling, manter robots;
- para garantir remoção do índice, permitir crawling e usar `noindex`;
- não usar robots como proteção de segurança.

### Melhorias sugeridas

- excluir do sitemap produtos com `noindex`;
- usar `updated_at` real;
- mapear disponibilidade do schema;
- validar JSON-LD em teste;
- adicionar dimensões das imagens sociais;
- manter redirects de slug por histórico de banco, não apenas configuração manual;
- monitorar Search Console depois de mudanças.

---

## 17. Performance

### Histórico local

O changelog registra evolução da home mobile:

| Métrica | Baseline em desenvolvimento | Build de produção local |
| --- | ---: | ---: |
| Performance | 38 | 75 |
| FCP | 4,2 s | 1,5 s |
| LCP | 10,0 s | 4,2 s |
| TBT | 1.180 ms | 320 ms |
| CLS | 0,015 | 0,015 |

### Snapshot Unlighthouse de produção - 23/07/2026

| Grupo | Performance | Acessibilidade | Boas práticas | SEO |
| --- | ---: | ---: | ---: | ---: |
| Home | 95 | 100 | 100 | 100 |
| Categorias | 96-99 | 94 | 100 | 100 |
| Produtos auditados | 99-100 | 96 | 100 | 69-100 |
| Sobre | 98 | 96 | 100 | 100 |

Home:

- FCP: 1,38 s;
- LCP: 2,73 s;
- TBT: 30 ms;
- CLS: 0,014.

PDPs auditadas:

- LCP entre aproximadamente 1,85 s e 2,17 s;
- TBT entre aproximadamente 18 ms e 59 ms na maioria.

### Gargalos confirmados

#### Imagem LCP ainda lazy

A home e a PDP usam `fetchPriority="high"`, mas não usam a propriedade `priority` do
`next/image`. O HTML auditado contém `loading="lazy"` na imagem LCP.

Locais:

- `src/components/Storefront.tsx:239`;
- `src/components/ProductDetailsPage.tsx:259`.

Nos catálogos, o primeiro card visível também é lazy.

#### Todo CSS em todas as páginas

`globals.css` importa os cinco arquivos globais. Admin, home, catálogo e PDP recebem o
mesmo CSS. O bundle CSS final tem aproximadamente 88 KB bruto e aparece como recurso
bloqueante.

#### `no-store` em todo acesso de leitura

O documento principal e requests de dados recebem política incompatível com bfcache. O
Unlighthouse registra:

- recurso principal com `cache-control:no-store`;
- request JavaScript com resposta `no-store`.

#### Reflow

O Unlighthouse registrou reflow forçado entre aproximadamente 44 ms e 285 ms, dependendo
da página. Existem leituras de layout em:

- carrossel da home;
- observers e fallback de scroll da PDP.

É necessário profile antes de alterar, pois o relatório não atribuiu todos os reflows a
uma linha específica.

#### Payload de dados

- Home envia todos os produtos a um grande componente cliente.
- Categoria e busca enviam todos os produtos para filtrar no cliente.
- Sobre envia todos para calcular poucas informações.
- O carrinho grava o objeto `Product` completo no localStorage, embora o checkout use
  apenas ID e quantidade.

### Estratégia recomendada

1. Usar `priority` na imagem LCP real.
2. Dar prioridade somente ao primeiro card visível quando ele for o LCP.
3. Criar cache público por tag para produtos ativos e banner.
4. Manter admin e produtos inativos em `no-store`.
5. Invalidar tags após CRUD/import/banner.
6. Consultar produtos por categoria no servidor.
7. Enviar agregados para Sobre.
8. Armazenar apenas `{ id, quantity }` no carrinho.
9. Separar CSS administrativo do CSS público.
10. Consolidar CSS somente com regressão visual automatizada.

---

## 18. Acessibilidade

### Falhas repetidas no snapshot de produção

#### Contraste

O link verde "Falar no WhatsApp" falha em todas as categorias auditadas. Os CTAs
equivalentes da PDP e da página Sobre também falham.

Revisar:

- texto sobre `#25d366`;
- branco sobre vermelho dos CTAs;
- estados hover, focus e disabled.

#### Hierarquia de títulos

Nas categorias, a página passa do `h1` para o `h3` de `ProductCard`. Falta um `h2`
intermediário ou o nível do card precisa ser configurável pelo contexto.

#### Nome acessível diferente do texto

Na PDP de osciloscopia:

- texto visível: "Ver vídeo do produto";
- `aria-label`: "Assistir vídeo do produto ... no YouTube".

O nome acessível deve conter o texto visível na mesma ordem.

### Outros pontos para testar

- foco ao abrir e fechar drawer/modal;
- retorno de foco ao botão de origem;
- escape em todos os overlays;
- trap de foco no admin e contato;
- anúncio de erros e sucesso com `aria-live`;
- teclado em carrossel e galeria;
- redução de movimento;
- tamanho mínimo dos alvos;
- zoom a 200%;
- contraste em todos os estados.

Adicionar axe/Playwright ou equivalente à CI.

---

## 19. Componentes e fronteiras cliente/servidor

Existem 17 módulos clientes. Os principais componentes de página são inteiramente
clientes:

- `Storefront`;
- `CatalogExplorer`;
- `ProductDetailsPage`;
- `AboutPage`;
- `AdminProducts`.

### Efeito

Todo o subárvore abaixo desses componentes é hidratada. Isso é necessário para filtros,
carrinho e overlays, mas conteúdo estático e editorial também vira JavaScript cliente.

### Melhoria incremental

- manter a rota como Server Component;
- renderizar conteúdo e listas estáticas no servidor;
- criar ilhas clientes para filtros, carrinho, carrossel e CTA;
- evitar transformar a página inteira de uma vez;
- medir o bundle por rota antes e depois.

### Componentes compartilhados já extraídos

- `CommercialFooter`;
- `CommercialOverlays`;
- `useCommercialShell`;
- `supabase-rest`;
- dados em `src/data`.

Essas extrações reduziram duplicação sem mudar o markup.

---

## 20. Admin

`AdminProducts.tsx` possui 1.316 linhas e concentra:

- listagem;
- busca e filtros;
- estatísticas;
- modal de edição;
- formulário de produto;
- specs em JSON;
- galeria;
- upload;
- storage;
- banner;
- importação;
- exportação;
- exclusão;
- logout;
- feedback de todas as operações.

### Riscos

- alta chance de regressão em mudanças pequenas;
- estados de operações diferentes compartilham o componente;
- validações ficam espalhadas;
- difícil testar;
- difícil reutilizar;
- mensagens de erro são inconsistentes;
- a lista completa é hidratada no cliente.

### Divisão sugerida

```text
features/admin/
  api.ts
  schemas.ts
  types.ts
  products/
    ProductTable.tsx
    ProductFilters.tsx
    ProductEditor.tsx
    ProductMediaEditor.tsx
    ProductSpecsEditor.tsx
  banner/
    BannerEditor.tsx
  storage/
    StorageStatus.tsx
    AssetUpload.tsx
  spreadsheet/
    ImportPanel.tsx
    ExportButton.tsx
```

Extrair primeiro componentes puros e manter o controlador no arquivo atual. Depois mover
requests para `features/admin/api.ts`. Não trocar toda a gestão de estado na mesma fase.

---

## 21. Importação e exportação Excel

### Pontos positivos

- contrato de colunas centralizado;
- suporte a aliases;
- validação de conflito entre ID e slug;
- evita duplicados dentro da própria planilha;
- atualiza ou cria conforme o produto encontrado;
- acumula erros por linha;
- exporta todos os produtos, inclusive inativos.

### Riscos

- o arquivo inteiro vai para memória;
- não há limite de tamanho;
- as operações de banco são sequenciais;
- a importação não é transacional;
- pode aplicar parte da planilha e falhar depois;
- pode ultrapassar timeout de função serverless;
- não há preview/dry-run;
- não há rollback;
- `exceljs` traz uma vulnerabilidade moderada indireta via `uuid` segundo o audit.

### Recomendação

1. limite de arquivo e linhas;
2. fase de validação sem escrita;
3. tela de preview;
4. bulk upsert transacional por RPC;
5. relatório de resultado baixável;
6. backup/export automático antes da importação;
7. idempotência por arquivo ou lote.

---

## 22. CSS e design system

### Estado atual

- 6.820 linhas de CSS.
- CSS global em cinco arquivos principais.
- breakpoints repetidos em regiões diferentes.
- comentários `V2 design polish` e `V2 catalog and product polish`.
- regras antigas e correções novas dependem da ordem da cascata.
- tokens existem em `:root`.

### Problemas

- alto custo cognitivo;
- seletores repetidos;
- risco de corrigir desktop e quebrar mobile;
- todo CSS é enviado para todas as rotas;
- admin e site público não são isolados;
- contraste não está garantido pelos tokens.

### Estratégia segura

1. criar testes visuais em 375, 768 e 1440 px;
2. documentar tokens;
3. corrigir acessibilidade em commit isolado;
4. separar `admin.css` por rota;
5. agrupar regras por componente;
6. consolidar um breakpoint por vez;
7. considerar CSS Modules para componentes novos;
8. não reescrever os 6.820 trechos em uma única PR.

---

## 23. Código morto e arquivos pendentes

### Confirmado

- `src/components/ProductQuickView.tsx` não possui consumidor.
- `formatInstallment` não possui consumidor.
- `needsConsultation` não possui consumidor.
- `getProductBenefits` não possui consumidor.
- `buildProductAuditRow` e `ProductAuditRow` não possuem consumidor.
- `buildHomeMetadataLegacy` não possui consumidor.
- `buildCanonicalMetadata` não possui consumidor.

### Preservar até decisão

- aliases antigos de assets;
- três redirects legados;
- SQL duplicado;
- assets em `nao-usadas`;
- evidências de performance;
- relatórios de conteúdo.

### Ferramenta sugerida

Adicionar Knip ou equivalente somente como relatório, com allowlist para:

- arquivos especiais do Next;
- scripts;
- migrations;
- assets públicos;
- exports usados por convenção.

---

## 24. Segurança de aplicação

### Achados prioritários

#### Dependências vulneráveis

`npm audit --omit=dev` em 23/07/2026:

- `next`: alta;
- `sharp`: alta;
- `brace-expansion`: alta;
- `postcss`: moderada;
- `uuid` via `exceljs`: moderada;
- total reportado: 6 vulnerabilidades.

O audit sugere Next `16.2.11`. Validar release e fazer atualização de patch com build,
testes e Lighthouse. Não aceitar automaticamente downgrade do ExcelJS sugerido por
`--force`.

#### JSON-LD com conteúdo de banco

Usar serializador seguro que substitua `<`, `>`, `&`, U+2028 e U+2029, principalmente
no schema de produto.

#### Open redirect do admin

Bloquear `//host`, barras invertidas e URLs absolutas no parâmetro `next`.

#### Sessão contém o segredo permanente

Trocar cookie bruto por sessão assinada/aleatória.

#### Sem validação runtime

Validar todos os payloads.

#### Headers não versionados

Não há configuração no repositório para:

- Content-Security-Policy;
- frame-ancestors ou X-Frame-Options;
- X-Content-Type-Options;
- Referrer-Policy;
- Permissions-Policy;
- HSTS.

O provedor pode adicionar alguns. Conferir a resposta real e versionar a política
necessária em `next.config.ts` ou no provedor.

#### Supabase

- confirmar RLS;
- revisar policies do Storage;
- manter service role somente no servidor;
- rotacionar a chave se houver suspeita de exposição;
- não imprimir env em logs;
- separar projeto de preview do projeto de produção, se possível.

---

## 25. Observabilidade e operação

Hoje não existe integração visível com:

- captura de exceções;
- métricas de API;
- alertas do Supabase;
- health check;
- auditoria de admin;
- monitoramento de fallback;
- rastreamento de checkout;
- analytics de conversão.

### Mínimo recomendado

- logs estruturados com request ID;
- erro, rota, operação e duração;
- não registrar token, cookie, telefone completo ou service role;
- alerta para fallback do Supabase;
- alerta para erro de checkout;
- alerta para importação parcial;
- endpoint de saúde interno;
- monitoramento externo de home, API de produtos, robots e sitemap;
- política de backup e restauração testada.

Analytics comercial é opcional e exige decisão de privacidade. Observabilidade técnica
não deve depender de analytics de marketing.

---

## 26. Testes e CI

### Estado

- nenhum `.test` ou `.spec`;
- sem Playwright;
- sem teste de acessibilidade;
- sem regressão visual;
- sem GitHub Actions;
- validação depende de execução manual.

### Testes unitários prioritários

- normalização de WhatsApp;
- aliases de slug;
- aliases de assets;
- normalização de categoria e tags;
- sanitização de texto;
- deduplicação;
- regra de `noindex`;
- metadata e sitemap;
- parser de descrição da PDP;
- parser/gerador de planilha;
- cálculo e conteúdo do carrinho.

### Testes de integração

- auth válida e inválida;
- rate limit;
- CRUD com Supabase mockado;
- fallback e estado degradado;
- checkout WhatsApp;
- checkout Mercado Pago mockado;
- validação de payload;
- upload e limites;
- importação parcial/transacional.

### E2E

- home;
- categoria;
- busca;
- PDP;
- carrinho;
- WhatsApp;
- login admin;
- edição;
- banner;
- upload;
- importação/exportação;
- redirects antigos;
- canonical, robots e sitemap.

### Matriz visual

- 375x812;
- 768x1024;
- 1440x900;
- zoom 200%;
- `prefers-reduced-motion`;
- navegação por teclado.

### Pipeline mínimo

```text
npm ci
npm run lint
npm run typecheck
npm test
npm run build
testes E2E em preview
audit de dependências
```

---

## 27. Deploy Netlify e Vercel

### Netlify

Existe `netlify.toml`:

- build: `npm run build`;
- publish: `.next`;
- plugin oficial Next.

### Vercel

O README documenta Vercel, mas não há configuração específica. O padrão do Next deve
funcionar desde que as variáveis estejam presentes.

### Inconsistência documental

O projeto é usado na Netlify, enquanto o README enfatiza Vercel. Documentar os dois
fluxos:

- deploy conectado ao Git;
- deploy manual;
- preview;
- produção;
- variáveis de build e runtime;
- procedimento de rollback.

### Variáveis

| Variável | Natureza | Obrigatória |
| --- | --- | --- |
| `PUBLIC_BASE_URL` | servidor/build | sim em produção |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | pública/build | sim |
| `NEXT_PUBLIC_WHATSAPP_DISPLAY_NUMBER` | pública/build | hoje usada |
| `NEXT_PUBLIC_WHATSAPP_E164` | pública/build | hoje usada no schema |
| `ADMIN_TOKEN` | segredo servidor | para admin |
| `SUPABASE_URL` | servidor e config de build | para banco/storage/imagens |
| `SUPABASE_SERVICE_ROLE_KEY` | segredo crítico | para banco/storage/admin |
| `MERCADO_PAGO_ACCESS_TOKEN` | segredo servidor | somente se checkout ativo |

### Recomendações

- centralizar validação em `src/lib/server/env.ts`;
- validar URL sem barra final;
- falhar produção para env crítica ausente;
- usar contextos diferentes na Netlify;
- documentar quais variáveis exigem rebuild;
- nunca enviar `.env.local`;
- registrar versão/commit em cada deploy;
- preferir deploy conectado ao Git em vez de upload manual de pasta;
- manter rollback para a versão anterior.

---

## 28. Documentação e higiene do repositório

### Documentos existentes

- `README.md`;
- `AUDITORIA.md`;
- `PENDENTES-REMOCAO.md`;
- `CHANGELOG_PERF.md`;
- `CHANGELOG_UI.md`;
- `SUPABASE_STORAGE_SETUP.md`;
- `docs/project-improvement-plan.md`;
- `AGENTS.md`;
- `CLAUDE.md`.

### Problemas

- `AUDITORIA.md` descreve o estado anterior à execução da limpeza e já está
  parcialmente desatualizado.
- `CLAUDE.md` apenas aponta para `AGENTS.md`.
- README não documenta todas as variáveis de WhatsApp.
- README documenta Vercel, mas a operação atual usa Netlify.
- `.unlighthouse/` não está ignorada.
- relatórios regeneráveis e screenshots estão rastreados e também ignorados.
- scripts operacionais não possuem uma política única de carregamento de env.

### Linha de final de arquivo

`core.autocrlf=true`, mas `.gitattributes` força `eol=lf`. O aviso de conversão para
CRLF deve ser reavaliado depois de `git check-attr`; no estado atual, Git informa LF
para os arquivos verificados. Não remover `.gitattributes`.

---

## 29. Scripts operacionais

### `report-duplicate-product-copy.mjs`

- carrega `.env.local`;
- consulta Supabase;
- gera JSON e CSV;
- relatório rastreado atual foi gerado em 07/07/2026;
- registrava 17 produtos com nome igual à descrição;
- uma consulta somente leitura em 23/07/2026 confirmou que continuam sendo 17.

Os arquivos JSON/CSV não foram regenerados e continuam com o timestamp antigo.

### `list-products-review.mjs`

- lista dados comerciais;
- exige env já carregada;
- não é script do `package.json`.

### `sync-products.mjs`

- `--seed`: escreve em massa no Supabase;
- `--pull`: reescreve o JSON local;
- usa service role;
- não tem dry-run;
- não tem confirmação de ambiente;
- não faz backup;
- pode sobrescrever conteúdo estruturado por valores derivados do JSON legado.

Esse script deve ser tratado como ferramenta perigosa. Adicionar:

- confirmação explícita de projeto;
- `--dry-run`;
- backup;
- resumo de diff;
- bloqueio de produção sem flag adicional;
- operação transacional ou lote recuperável.

---

## 30. Backlog priorizado

### P0 - antes do próximo deploy

1. Confirmar o número novo de WhatsApp; o valor fornecido hoje é o número antigo.
2. Confirmar qual branch será publicada e levar os cinco commits para a linha de release.
3. Garantir todas as variáveis durante a build.
4. Atualizar Next.js para patch sem vulnerabilidades conhecidas e retestar.
5. Adicionar `.unlighthouse/` ao `.gitignore`.
6. Fazer smoke test de imagens do Supabase no artefato exato que será publicado.

### P1 - segurança, dados e SEO

1. Criar validação runtime para todas as APIs.
2. Trocar cookie com token bruto por sessão segura.
3. Corrigir open redirect do admin.
4. Tornar rate limit persistente.
5. Criar serializador seguro de JSON-LD.
6. Excluir do sitemap páginas com `noindex`.
7. Usar `updated_at` real no sitemap.
8. Corrigir disponibilidade do Product schema.
9. Tornar fallback observável e não acioná-lo silenciosamente para tabela vazia.
10. Versionar RLS, policies e baseline de banco.
11. Preencher e auditar os campos estruturados dos 68 produtos ativos.
12. Implementar webhook/pedido no Mercado Pago ou desativar o fluxo.
13. Corrigir contraste, heading order e accessible name.

### P2 - performance e arquitetura

1. Corrigir `priority` da imagem LCP.
2. Adicionar cache por tag e invalidação.
3. Consultar produtos por categoria.
4. Evitar lista completa na página Sobre.
5. Reduzir payload do carrinho.
6. Dividir `AdminProducts`.
7. Criar camada de repository com resultado de origem.
8. Separar CSS admin/público.
9. Criar aliases de slug persistentes.
10. Tornar importação validável e transacional.

### P3 - manutenção

1. Organizar componentes por domínio.
2. Remover código morto confirmado.
3. Resolver assets duplicados após Search Console.
4. Remover SQL duplicado após decisão operacional.
5. Melhorar README e runbook.
6. Adicionar Knip em modo relatório.
7. Consolidar CSS progressivamente.
8. Gerar tipos do Supabase.

---

## 31. Plano seguro de execução

### Fase 1 - estabilização

- atualizar dependências;
- validar env;
- confirmar WhatsApp;
- CI básica;
- nenhuma mudança visual.

Aceite:

- lint, typecheck, testes e build;
- zero vulnerabilidade alta aplicável;
- links WhatsApp com número confirmado;
- imagens funcionando no preview.

### Fase 2 - segurança

- sessão;
- open redirect;
- validação de payload;
- JSON-LD seguro;
- headers;
- rate limit.

Aceite:

- testes de abuso e payload inválido;
- nenhuma service role no bundle;
- sessão revogável/expirável;
- admin não redireciona para origem externa.

### Fase 3 - dados e SEO

- baseline de migration;
- trigger de `updated_at`;
- RLS;
- repository;
- fallback observável;
- sitemap coerente;
- aliases.

Aceite:

- banco novo reproduzível;
- sitemap sem `noindex`;
- alteração de slug preserva URL antiga;
- falha do Supabase gera alerta.

### Fase 4 - performance e acessibilidade

- imagem LCP;
- cache;
- consultas menores;
- contraste;
- títulos;
- nomes acessíveis;
- CSS por rota.

Aceite:

- Lighthouse mobile;
- axe sem violações críticas;
- screenshots nos três viewports;
- nenhuma regressão visual;
- métricas iguais ou melhores.

### Fase 5 - admin e limpeza

- dividir o admin;
- importação transacional;
- remover código morto;
- revisar assets;
- consolidar CSS.

Aceite:

- CRUD, upload, banner e planilha em E2E;
- backup antes de importação;
- nenhum asset removido sem confirmação de uso externo.

---

## 32. O que não deve ser feito sem validação

- Não apagar aliases de imagens antigas.
- Não remover redirects de produto.
- Não trocar IDs dos produtos diretamente.
- Não remover fallback antes de ter cache e tratamento de falha.
- Não executar `sync-products --seed` em produção sem backup e diff.
- Não executar `npm audit fix --force` automaticamente.
- Não consolidar todo o CSS em uma única alteração.
- Não transformar o projeto em microsserviços.
- Não expor chave anon ou service role apenas para evitar API server-side.
- Não confiar em rota de retorno do Mercado Pago como confirmação.
- Não mudar slug sem redirect.
- Não assumir que o número formatado é diferente sem comparar os dígitos.

---

## 33. Perguntas para o revisor

1. Quais vulnerabilidades do Next `16.2.9` são exploráveis neste uso específico?
2. Qual é a menor atualização segura sem regressão no plugin da Netlify?
3. Como reduzir os limites de Client Components sem reescrever a interface?
4. Qual cache do Next 16 é mais adequado para produtos e banner com invalidação por CRUD?
5. Como tornar o fallback resiliente sem esconder incidentes?
6. Qual modelo simples de sessão substitui o cookie com `ADMIN_TOKEN`?
7. É melhor manter token simples ou migrar para Supabase Auth?
8. Como versionar um baseline do banco sem reaplicar dados em produção?
9. Quais RLS/policies devem ser aplicadas mesmo usando service role?
10. Como implementar aliases de slug sem depender de redirects hardcoded?
11. Quais campos do Product schema estão incorretos ou incompletos?
12. Como excluir `noindex` do sitemap usando uma única regra de qualidade?
13. Como corrigir o LCP lazy no Next 16 sem priorizar imagens demais?
14. Qual parte do CSS global pode ser separada primeiro com menor risco?
15. Como dividir `AdminProducts` em etapas pequenas e testáveis?
16. Como tornar importação XLSX transacional em ambiente serverless?
17. Quais headers são compatíveis com Next, Netlify, Supabase e Mercado Pago?
18. Que dados pessoais e textos legais são necessários se o Mercado Pago for mantido?
19. Há risco de XSS nos JSON-LD atuais e qual serializador deve ser adotado?
20. Quais métricas e alertas dão maior retorno operacional com menor complexidade?

---

## 34. Prompt pronto para o Claude

```text
Analise o repositório ScannerTec usando o arquivo
RELATORIO-COMPLETO-ARQUITETURA.md como mapa inicial, mas confirme cada afirmação no
código atual.

Na primeira resposta, não altere arquivos. Faça uma revisão técnica com:

1. achados ordenados por severidade;
2. arquivo e linha exata de cada achado;
3. impacto real e cenário de falha;
4. distinção entre bug confirmado, risco e sugestão;
5. correção mínima recomendada;
6. testes necessários;
7. possíveis regressões;
8. dependências entre mudanças.

Revise especialmente:

- segurança do admin e APIs;
- cookie com ADMIN_TOKEN;
- open redirect;
- rate limit serverless;
- validação runtime;
- JSON-LD e XSS;
- Supabase service role, RLS e Storage;
- fallback silencioso;
- reprodutibilidade das migrations;
- checkout Mercado Pago;
- sitemap versus noindex;
- redirects e aliases;
- LCP, cache e payload cliente;
- acessibilidade;
- divisão de AdminProducts;
- CSS global;
- testes e CI;
- operação Netlify/Vercel.

Restrições:

- preserve rotas, slugs canônicos e redirects;
- não remova assets antigos sem evidência do Search Console e do Supabase;
- não execute migrations nem scripts destrutivos;
- não rode npm audit fix --force;
- não exponha service role;
- não faça reescrita ampla;
- não altere visual na mesma etapa de refatoração estrutural;
- mantenha o projeto como um único aplicativo Next.js, salvo evidência forte em
  contrário.

Depois da revisão, proponha um plano em PRs pequenas com critérios de aceite e rollback.
```

---

## 35. Conclusão

O ScannerTec já tem uma base funcional, SEO estruturado, interface madura e desempenho
de produção bom. O maior ganho agora não virá de uma reescrita. Virá de:

- eliminar riscos operacionais de ambiente e WhatsApp;
- corrigir dependências e autenticação;
- tornar dados e migrations reproduzíveis;
- deixar o fallback observável;
- alinhar sitemap e indexação;
- adicionar testes e CI;
- reduzir progressivamente os grandes componentes e o CSS global.

O revisor deve começar pelos alertas P0/P1. As mudanças de organização e limpeza só
devem avançar depois que segurança, dados, deploy e regressão estiverem cobertos.
