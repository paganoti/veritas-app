# Avatares católicos do Veritas

A prancha “Exemplos de Avatares Católicos em Pixel Art” é a referência visual para as novas artes. A série inicial usava sombreamento mais próximo de um retrato e ornamentos menores. Na revisão, o rosto é mais simples, o contorno mais escuro e os atributos principais são grandes o suficiente para serem reconhecidos na galeria.

## Composição

- Personagens centralizados e enquadrados do peito ou da cintura para cima. A silhueta inteira, os atributos e a auréola devem caber com margem de cerca de 10% em cada lado.
- Proporção natural entre cabeça, ombros e mãos. A expressão é serena e o gesto deliberado. Os símbolos católicos aparecem isolados no mesmo enquadramento.
- Use blocos de pixels bem visíveis e dois ou três tons por material. Dê ao rosto olhos simples e às silhuetas um contorno contínuo em marrom escuro.
- Use auréolas com aro ocre e interior creme. Os retratos de Cristo podem usar auréola crucífera. Preserve o desenho tradicional de cada manto, hábito e atributo.
- Base de marfim `#E9D9B8`, nogueira `#352722`, ouro antigo `#CBA45C`, vinho `#733E47`, azul de manto `#31516D` e oliva `#666348`. As vestes e os tons de pele variam conforme a pessoa representada.

## Arquivos

- Fonte em PNG quadrado, com canal alfa real e margem interna. O tamanho final do retrato é 512 × 512. Preserve o corte nítido da silhueta e os vazios entre os atributos, como báculo, braços ou asas.
- Entrega em WebP sem perdas na pasta de categoria e cópias de 32, 64, 128 e 256 px em `public/avatars/thumbnails`. A interface escolhe a variante conforme o tamanho e a densidade da tela.
- Confira o retrato a 24, 32, 48, 64, 96, 128 e 256 px em fundo claro e escuro. Priorize a expressão, o atributo principal e a silhueta. Evite textos, marcas, molduras, efeitos luminosos amplos e fundos de cenário.

## Prompt-base

```text
Original Catholic pixel art avatar of [CHARACTER]. Follow the supplied reference sheet for style. Centered chest-up portrait on a square transparent canvas. Clearly stepped pixels, continuous dark brown outlines, two or three flat color tones per material, simple eyes, serene expression and a thin ochre halo with pale gold fill where appropriate. Keep one or two traditional attributes clear at 32 px. One avatar only, without text, card, watermark, frame, scenery or photographic shading.
```

Substitua `[CHARACTER]` pelo nome e acrescente apenas o conteúdo de `iconography` do [catálogo inicial](../src/config/avatar-catalog.json). Para símbolos, use a composição de objeto descrita na própria entrada. A pesquisa de atributos parte das [fontes iconográficas da National Gallery](https://www.nationalgallery.org.uk/paintings/learn-about-art/paintings-in-depth/painting-saints/recognising-saints-objects/), do [material do Smithsonian](https://smithsonianassociates.org/ticketing/attachments/266944/pdf/6-08-26-Iconography-of-Saints-Handout) e da [biografia de São Carlo publicada para a canonização](https://www.vatican.va/news_services/liturgy/libretti/2025/20250907-libretto-canonizzazione.pdf#page=9).

## Amostra e resultados

Compare o [São Bento da primeira série](./assets/avatar-style/sao-bento.png) com o [São Bento revisado](../public/avatars/santos/sao-bento.webp). O báculo e a medalha continuam como atributos principais, com um rosto mais simples e contorno mais espesso. Os 50 PNGs de trabalho ficam em `docs/assets/avatars-approved`, com variantes WebP em `public/avatars`.

## Preparação e cadastro

1. Guarde os PNGs aprovados numa pasta com o slug de cada entrada, como `sao-bento.png`.
2. Execute `node scripts/prepare-avatars.mjs caminho/dos/pngs`. O script valida o alfa, gera os tamanhos WebP e atualiza o manifesto do site.
3. Para instalar o catálogo em outro banco, configure `SUPABASE_DB_URL` com a conexão de sessão e `SUPABASE_CA_CERT` com o CA do banco e execute `npm run migrate:avatars`. O comando aplica as migrações 004 e 005. Atualizar a arte sob o mesmo slug e caminho requer somente publicar os arquivos WebP.
4. No painel administrativo, Avatares aceita edição individual e manifestos JSON em lote. Cada item contém `avatar_code`, `slug`, `label`, `category`, `description`, `saint_code`, `search_keywords`, `sort_order`, `is_active` e opcionalmente `arquivo` com o nome de um dos arquivos selecionados. Para atualizar um registro existente, informe o código e os campos alterados.
