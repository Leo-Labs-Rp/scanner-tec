# Pendentes de remoção

Inventário preservado para decisão manual após revisão de indexação no Google e no Search Console.
Nenhum arquivo desta lista foi apagado.

## Critérios verificados

- Comparação byte a byte por SHA-256 em 23/07/2026.
- Busca direta por nome em `src/app`, `src/lib`, sitemap e arquivos SQL.
- Consulta de 75 produtos pela API local configurada com o Supabase.
- Inspeção do HTML atual da home para identificar os banners renderizados.
- O sitemap atual lista URLs de páginas e produtos; ele não inclui URLs de imagens.

## SQL duplicado

Os dois arquivos abaixo são idênticos (`SHA-256` iniciado por `74AF14A1AF2B23EE`):

- `C:\Projeto-Github\organizacao\scanner-tec\supabase\update_produtos_risco.sql`
- `C:\Projeto-Github\organizacao\scanner-tec\supabase\migrations\202607210001_update_produtos_risco.sql`

Referências:

- `src/app`: nenhuma referência direta aos arquivos.
- Sitemap: nenhuma referência.
- Supabase: o arquivo em `migrations` compõe o histórico versionado de banco; a cópia na raiz de `supabase` é um script operacional equivalente.
- Decisão pendente: manter ambos até confirmar qual deles deve continuar como registro operacional.

## Assets duplicados

### Banner 1

Arquivos idênticos (`SHA-256` iniciado por `7A94C08BDB61111B`):

- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\banner1.jpeg`
- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\nao-usadas\banner1.jpeg`

Referências:

- `src/app`: nenhuma referência direta.
- Sitemap: nenhuma referência.
- Supabase/produtos: nenhuma referência encontrada.
- Banner atual da home: o HTML renderizado não usa `banner1.jpeg`.

### Banner 2

Arquivos idênticos (`SHA-256` iniciado por `FE2FFB5BEF2E81C1`):

- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\banner2.jpeg`
- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\nao-usadas\banner2.jpeg`

Referências:

- `src/app`: nenhuma referência direta.
- Sitemap: nenhuma referência.
- Supabase/produtos: nenhuma referência encontrada.
- Banner atual da home: o HTML renderizado não usa `banner2.jpeg`.

### Recalibração Carga Brasil em JPG

Arquivos idênticos (`SHA-256` iniciado por `9DF5109B414C43DB`):

- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\atualizacao-carga-brasil.jpg`
- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\recalibracao-carga-brasil.jpg`

Referências:

- `src/app`: nenhuma referência direta.
- Sitemap: nenhuma imagem; a página do produto é listada pelo slug retornado pelo Supabase.
- Supabase/produtos: o nome canônico `recalibracao-carga-brasil.jpg` é usado pelo produto `recalibracao-carga-brasil`.
- Código: o nome antigo é mantido como alias em `src/lib/assets.ts`; o nome canônico aparece no seed e nos dois SQLs.

### Recalibração Carga Brasil em PNG

Arquivos idênticos (`SHA-256` iniciado por `059931BF14FF35F5`):

- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\atualizacao-carga-brasil.png`
- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\recalibracao-carga-brasil.png`

Referências:

- `src/app`: nenhuma referência direta.
- Sitemap: nenhuma referência.
- Supabase/produtos: nenhuma referência encontrada nos produtos atuais.
- Código: o nome antigo é mantido como alias para o nome canônico em `src/lib/assets.ts`.

### Recalibração DS808/MP208 em JPG

Arquivos idênticos (`SHA-256` iniciado por `52ABFBD9C5A488EB`):

- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\atualizacao-ds808-mp208-1-ano.jpg`
- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\recalibracao-tecnica-ds808-mp208-1-ano.jpg`

Referências:

- `src/app`: nenhuma referência direta.
- Sitemap: nenhuma referência.
- Supabase/produtos: nenhuma referência encontrada nos produtos atuais.
- Código: o nome antigo é mantido como alias para o nome canônico em `src/lib/assets.ts`.

### Recalibração DS808/MP208 em PNG

Arquivos idênticos (`SHA-256` iniciado por `CF80DFBE7020C294`):

- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\atualizacao-ds808-mp208.png`
- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\recalibracao-tecnica-ds808-mp208.png`

Referências:

- `src/app`: nenhuma referência direta.
- Sitemap: nenhuma imagem; a página do produto é listada pelo slug retornado pelo Supabase.
- Supabase/produtos: o nome canônico `recalibracao-tecnica-ds808-mp208.png` é usado pelo produto `recalibracao-tecnica-ds808-mp208`.
- Código: o nome canônico aparece no seed e nos dois SQLs.

### Consulta Técnica - Circuitos Elétricos ECU

Arquivos idênticos (`SHA-256` iniciado por `9777AA9353A61A16`):

- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\consulta-tecnica-circuitos-eletricos-ecu.png`
- `C:\Projeto-Github\organizacao\scanner-tec\public\assets\products\diagrama-eletrico.png`

Referências:

- `src/app`: nenhuma referência direta.
- Sitemap: nenhuma imagem; a página do produto é listada pelo slug retornado pelo Supabase.
- Supabase/produtos: o nome canônico `consulta-tecnica-circuitos-eletricos-ecu.png` é usado pelo produto `consulta-tecnica-circuitos-eletricos-ecu`.
- Código: `diagrama-eletrico.png` é mantido como alias em `src/lib/assets.ts`; o nome canônico aparece no seed e nos dois SQLs.

## Recomendação para a decisão manual

Antes de remover qualquer arquivo:

1. Confirmar no Search Console se a URL antiga da imagem ainda recebe impressões ou rastreamento.
2. Confirmar se existem links externos apontando diretamente para o asset antigo.
3. Manter o arquivo canônico atualmente usado pelo Supabase.
4. Se um alias antigo for removido, preservar redirecionamento ou compatibilidade para a URL legada.
