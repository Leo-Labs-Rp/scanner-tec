# Auditoria de estrutura e limpeza - ScannerTec

Data: 23/07/2026

Branch: `chore/cleanup-estrutura`

Base: `main`

## 1. Escopo desta etapa

Esta etapa foi somente de diagnóstico. Nenhum componente, estilo, rota, integração,
configuração de ambiente ou dado do Supabase foi alterado.

Regras adotadas durante o levantamento:

- preservar integralmente JSX, classes CSS e comportamento;
- não alterar rotas, slugs, redirects, canonical, Schema.org, robots ou sitemap;
- não tratar produto do Supabase como dado estático;
- não remover assets públicos apenas porque não há import estático;
- interromper o trabalho após este relatório, antes de qualquer reorganização.

## 2. Estado inicial

- Worktree estava limpo antes da auditoria.
- `npm run lint`: aprovado.
- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`: aprovado.
- Não foram encontrados imports ou variáveis locais não utilizados pelo TypeScript.
- A estrutura usa Next.js App Router, TypeScript, Supabase REST/Storage e CSS global.
- Não existe pasta `src/data`.
- `src/components` contém 13 componentes em uma única pasta, sem divisão por domínio.
- Os cinco arquivos CSS somam aproximadamente 6.815 linhas.

## 3. Mapa atual

### Rotas e arquivos especiais em `src/app`

Rotas públicas:

- `/`
- `/buscar`
- `/categoria/[category]`
- `/produto/[slug]`
- `/sobre`
- `/pagamento/[status]`

Rotas administrativas:

- `/admin`
- `/admin/login`

APIs:

- `/api/products`
- `/api/products/[id]`
- `/api/checkout`
- `/api/site-settings/banner`
- `/api/admin/session`
- `/api/admin/storage`
- `/api/admin/storage/upload`
- `/api/admin/products/export`
- `/api/admin/products/import`

Arquivos especiais sensíveis:

- `src/app/layout.tsx`
- `src/app/robots.ts`
- `src/app/sitemap.ts`
- `src/app/icon.svg`
- `src/app/globals.css`

### Código por área

- `src/components`: 13 arquivos.
- `src/lib`: 16 arquivos.
- `src/hooks`: 2 arquivos.
- `src/features/admin`: 1 arquivo.
- `src/features/catalog`: 1 arquivo.
- `src/types`: 2 arquivos.
- `src/app/styles`: 5 arquivos.

### Maiores arquivos

| Arquivo | Linhas | Observação |
| --- | ---: | --- |
| `src/app/styles/responsive.css` | 2.050 | Muitos blocos de breakpoint adicionados em etapas diferentes |
| `src/app/styles/catalog.css` | 1.800 | Regras base e uma camada posterior de ajustes V2 |
| `src/app/styles/home.css` | 1.485 | Home, modal, footer e WhatsApp no mesmo arquivo |
| `src/components/AdminProducts.tsx` | 1.315 | Listagem, filtros, formulários, importação, exportação, banner e storage |
| `src/components/ProductDetailsPage.tsx` | 589 | Galeria, compra, conteúdo, carrinho, header e CTAs |
| `src/components/CatalogExplorer.tsx` | 565 | Filtros, conteúdo comercial, header, carrinho e modais |
| `src/components/Storefront.tsx` | 559 | Banner, carrosséis, catálogo, institucional, footer e carrinho |
| `src/lib/catalog.ts` | 422 | Dados fixos, normalização, filtros e mensagens comerciais misturados |

## 4. Componentes sem referência

### Confirmado

`src/components/ProductQuickView.tsx` não é importado por nenhum arquivo e o nome do
componente não aparece fora da própria implementação.

Observação importante: não se deve apagar automaticamente todo CSS com o prefixo
`product-modal`, porque `ContactModal.tsx` reutiliza parte dessas classes. A remoção do
componente deve ser acompanhada por uma auditoria seletiva dos estilos exclusivos da
visualização rápida.

### Demais componentes

Todos os outros componentes em `src/components` possuem pelo menos um consumidor
confirmado em uma rota ou em outro componente.

## 5. Funções e exports sem consumidor externo

### Código morto confirmado

Os símbolos abaixo aparecem somente em sua própria declaração e não são usados pelo
site, APIs ou scripts:

- `formatInstallment` em `src/lib/format.ts`;
- `needsConsultation` em `src/lib/catalog.ts`;
- `getProductBenefits` em `src/lib/product-content.ts`;
- `ProductAuditRow` e `buildProductAuditRow` em `src/lib/product-content.ts`.

### SEO sem consumidor, mas preservação obrigatória

Os símbolos abaixo não possuem consumidor atual, mas estão em uma área explicitamente
sensível. Não devem ser removidos sem uma decisão específica:

- `buildCanonicalMetadata` em `src/lib/seo.ts`;
- `buildHomeMetadataLegacy` em `src/lib/seo.ts`.

### Exports usados apenas dentro do próprio arquivo

Não são código morto, mas não precisam fazer parte da API pública do módulo:

- `adminSessionCookieName`;
- `productUrl`;
- `buildProductInquiryMessage`;
- `ProductDetailContent`;
- `ParsedProductSpreadsheetRow`;
- `categorySeoCopy`;
- `shouldIndexProduct`;
- `defaultHomeBannerSettings`;
- `getStorageAdminStatusSync`.

Remover apenas o modificador `export` reduziria a superfície pública sem mudar
comportamento. Itens de SEO e autenticação devem ficar para uma etapa de risco baixo
e revisão dedicada.

## 6. Componentes e lógica muito parecidos

### Shell comercial repetido em quatro páginas

`Storefront`, `CatalogExplorer`, `ProductDetailsPage` e `AboutPage` repetem:

- estado da busca;
- estado do menu mobile;
- controle do grupo mobile aberto;
- abertura de contato e carrinho;
- configuração de `StoreHeader`;
- montagem da URL de busca;
- integração `useQuoteCart` + `useCheckoutFlow`;
- renderização de `QuoteCartDrawer` e `ContactModal`.

Não são componentes duplicados completos, mas existe um shell de página reutilizável
ou um hook de controlador que pode ser extraído sem alterar o markup final.

### Footers repetidos

- `Storefront` e `AboutPage` possuem footers de três colunas muito semelhantes.
  Os links institucionais variam levemente, então a extração deve aceitar configuração.
- `CatalogExplorer` e `ProductDetailsPage` repetem o footer compacto com WhatsApp,
  mudando apenas a mensagem/URL.

### Ação de produto repetida

`Storefront`, `CatalogExplorer` e `ProductDetailsPage` repetem a sequência:

1. limpar erro de checkout;
2. adicionar produto ao carrinho;
3. abrir drawer.

Essa sequência pode ser incorporada a um hook compartilhado de fluxo comercial.

### Cliente REST do Supabase repetido

`src/lib/supabase-products.ts` e `src/lib/site-settings.ts` possuem implementações
quase idênticas de:

- detecção de credenciais;
- montagem de headers REST;
- `fetch` com `cache: "no-store"`;
- leitura e propagação de erros.

A diferença relevante é o header `Prefer`, que deve continuar configurável.
Uma extração para um helper interno é possível, mas não deve modificar nomes ou valores
das variáveis de ambiente.

### Normalização repetida

- `normalizeText` existe em `catalog.ts` e `seed-products.ts`;
- busca com `trim().toLowerCase()` aparece em `Storefront`, `CatalogExplorer` e
  `AdminProducts`;
- parse/formatação de listas aparece em `features/admin/form-utils.ts` e em
  `product-spreadsheet.ts`, com contextos diferentes que precisam ser comparados antes
  de consolidar.

## 7. Dados fixos espalhados

### Já parcialmente centralizados

`src/lib/catalog.ts` já concentra:

- categorias e labels;
- tags e aliases;
- menus;
- cidade, horário, endereço, CEP e faixa de preço;
- URLs institucionais;
- labels de CTA;
- mensagens de WhatsApp.

O problema é de responsabilidade: o mesmo arquivo também contém normalização de
produto, inferência de categoria/tag, regras comerciais e montagem de orçamento.

### Ainda dentro de componentes

- `AboutPage.tsx`: fluxo de atendimento, história, posicionamento e textos institucionais;
- `CatalogExplorer.tsx`: conteúdo comercial completo para cada categoria;
- `Storefront.tsx`: títulos de seções, textos institucionais, fallbacks do banner e
  diferenciais;
- `ContactModal.tsx`: títulos, instruções e dados descritivos de contato;
- `StoreHeader.tsx`: dica do carrinho e labels fixos;
- `QuoteCartDrawer.tsx`: instruções e mensagens comerciais;
- `ProductDetailsPage.tsx`: labels de seções, textos do atendimento consultivo e
  mensagens auxiliares;
- `src/app/buscar/page.tsx`: templates fixos de metadata;
- `src/app/layout.tsx`: metadata padrão fixa.

### SEO

`src/lib/seo.ts` já centraliza os builders, mas mistura:

- palavras-chave fixas;
- copy fixa por categoria;
- dados da organização;
- builders de metadata;
- builders Schema.org.

Uma separação segura seria manter os builders em `lib/seo.ts` e mover somente os valores
imutáveis para `data/seo.ts`, sem alterar uma única string.

### Banner padrão

`src/lib/site-settings.ts` contém os slides padrão. Esses valores podem ir para
`data/banner.ts`, mantendo o carregamento dinâmico do Supabase e o fallback exatamente
como estão.

### Categorias

Os produtos e o valor de categoria continuam sendo lidos do Supabase. Somente labels,
opções permitidas, aliases e navegação são estáticos. Esses dados estáticos podem ser
movidos para `data/catalog.ts`; nenhum registro de produto deve ser copiado.

## 8. Duplicações de arquivos

### SQL idêntico

Os arquivos abaixo possuem o mesmo hash e conteúdo:

- `supabase/update_produtos_risco.sql`;
- `supabase/migrations/202607210001_update_produtos_risco.sql`.

Recomendação após aprovação: manter a migration versionada como fonte de verdade e
remover a cópia solta, desde que ela não seja usada como instrução operacional externa.

### Assets idênticos por hash

Foram encontrados sete pares idênticos:

- `assets/banner1.jpeg` e `assets/nao-usadas/banner1.jpeg`;
- `assets/banner2.jpeg` e `assets/nao-usadas/banner2.jpeg`;
- imagens antigas `atualizacao-*` e equivalentes `recalibracao-*`;
- `consulta-tecnica-circuitos-eletricos-ecu.png` e `diagrama-eletrico.png`.

Os nomes antigos podem existir por compatibilidade de URL. Não apagar antes de verificar
se há acesso externo, referência no Supabase, sitemap antigo ou indexação.

## 9. Assets potencialmente removíveis

- `public/assets/nao-usadas` e `public/assets/products/nao-usadas` contêm 34 arquivos,
  aproximadamente 4,0 MB.
- `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg` e `window.svg` são assets
  padrão do template Next e não possuem referência.
- `banner1.jpeg` e `banner2.jpeg` não possuem referência estática.
- O kit `public/assets/google-profile-kit` não é usado pelo runtime do site; parece ser
  material de marketing e pode ser movido para `artifacts/` ou `docs/`.
- Uma busca conservadora por caminho e nome encontrou 75 assets sem referência estática.

Essa lista não autoriza exclusão automática. Imagens podem ser resolvidas por nome no
fallback local, armazenadas como URL no Supabase ou acessadas diretamente por clientes e
Google. A etapa de remoção deve cruzar:

1. JSON de fallback;
2. registros atuais do Supabase;
3. referências no código e migrations;
4. necessidade de manter URLs públicas legadas.

## 10. CSS

Há uma camada inicial e camadas posteriores de ajustes no mesmo arquivo:

- `base.css` possui 13 seletores declarados mais de uma vez;
- `catalog.css` possui 33 seletores declarados mais de uma vez;
- `responsive.css` repete blocos `max-width: 900px` e `max-width: 640px` em diferentes
  regiões e possui 78 seletores repetidos entre breakpoints;
- comentários `V2 design polish` e `V2 catalog and product polish` indicam que ajustes
  foram anexados sem consolidar as regras anteriores.

Nem toda repetição é código morto: a cascata e a ordem são parte do resultado visual.
Consolidar CSS nesta etapa teria risco alto de violar a regra de zero mudança visual.

Recomendação:

- primeiro reorganizar arquivos TypeScript e dados;
- só consolidar CSS em commit isolado;
- comparar screenshots antes/depois nos mesmos viewports;
- preservar ordem, especificidade e media queries;
- não misturar a consolidação CSS com remoção de componentes.

## 11. Arquivos gerados e documentação

- `.unlighthouse/` apareceu como pasta não rastreada durante a auditoria, contendo
  relatórios, screenshots e assets gerados pelo Unlighthouse. Ela não foi criada,
  removida nem adicionada ao Git por esta tarefa.
- `reports/duplicate-product-copy-report.csv` e `.json` são gerados por script, estão
  rastreados pelo Git e também listados no `.gitignore`.
- `artifacts/performance/*.png` também estão rastreados e ignorados, mas são citados por
  `CHANGELOG_PERF.md`.
- `CHANGELOG_PERF.md` e `CHANGELOG_UI.md` são documentação histórica, não código morto.

Recomendação:

- adicionar `.unlighthouse/` ao `.gitignore` ou gerar esses relatórios fora da raiz;
- remover do Git apenas os relatórios regeneráveis;
- manter ou mover as evidências de performance junto da documentação que as referencia;
- não apagar changelogs usados para rastrear decisões recentes.

## 12. Estrutura recomendada após aprovação

```text
src/
  app/                         # rotas, layouts e arquivos especiais do App Router
  components/
    admin/
    catalog/
    commerce/
    contact/
    layout/
    product/
  data/
    banner.ts
    catalog.ts
    navigation.ts
    seo.ts
    site.ts
  features/
    admin/
    catalog/
  hooks/
  lib/
    supabase/
    auth.ts
    format.ts
    image.ts
    product-content.ts
    seo.ts
    whatsapp.ts
  styles/                      # mesmos arquivos e mesma ordem de importação
  types/
```

Observações:

- `app/layout.tsx`, `robots.ts`, `sitemap.ts` e `icon.svg` continuam em `app`;
- produtos e configurações carregadas do Supabase continuam dinâmicos;
- `seed-products.ts` e `produtos_scannertec.json` continuam como fallback local;
- mover arquivos não implica reescrever JSX;
- aliases `@/*` continuam válidos.

## 13. Ordem segura proposta

### Commit 1 - auditoria

- adicionar somente `AUDITORIA.md`.

### Commit 2 - organização sem mudar markup

- criar pastas de componentes por domínio;
- mover arquivos;
- ajustar apenas imports;
- mover CSS para `src/styles` mantendo conteúdo e ordem intactos;
- build e comparação de rotas.

### Commit 3 - dados fixos

- criar `src/data`;
- mover constantes sem alterar valores;
- separar constantes de `catalog.ts` e `seo.ts`;
- extrair textos institucionais mantendo JSX e strings idênticos;
- build e comparação visual.

### Commit 4 - código morto confirmado

- remover `ProductQuickView.tsx`;
- remover funções mortas confirmadas;
- reduzir exports internos;
- remover a cópia SQL apenas após confirmação;
- remover assets somente após cruzamento com Supabase e URLs legadas;
- build e navegação completa.

### Commit 5 - validação

- lint, TypeScript e build;
- validar home, busca, categorias, produto, sobre, admin e pagamento;
- validar filtros, busca, carrinho, checkout e WhatsApp;
- comparar URLs, metadata, Schema.org, robots e sitemap;
- comparar visualmente mobile, tablet e desktop.

## 14. Itens fora desta limpeza

Foram observados anteriormente dois pontos funcionais, mas eles não devem ser corrigidos
como parte de uma limpeza estrutural sem autorização:

- o parser da descrição reconhece poucos títulos e não estrutura todas as variações
  existentes nos produtos;
- o CTA persistente da PDP tem comportamento inconsistente entre 641 e 900 px.

Esses itens exigem alteração de comportamento/UX e devem ficar em commits e revisão
separados.

## 15. Decisões necessárias antes da próxima etapa

1. Confirmar a estrutura de pastas proposta.
2. Confirmar se `ProductQuickView.tsx` pode ser removido.
3. Confirmar se a cópia solta `supabase/update_produtos_risco.sql` pode ser removida.
4. Decidir se assets em pastas `nao-usadas` serão apagados ou apenas movidos para
   `artifacts/`.
5. Decidir se a consolidação de CSS entra nesta limpeza ou fica para uma etapa separada
   de alto risco.
6. Confirmar que os dois pontos funcionais do item 14 ficam fora do escopo desta branch.
