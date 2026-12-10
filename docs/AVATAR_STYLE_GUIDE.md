# Avatares católicos do Veritas

A coleção usa retratos em pixel art de alta definição, com acabamento de RPG moderno e iconografia católica reconhecível. A referência mencionada no briefing não veio anexada nesta conversa. As 50 imagens foram geradas a partir do briefing escrito, seguindo a amostra de São Bento; o guia permite ajustar a próxima série caso uma referência visual seja enviada.

## Composição

- Personagens centralizados e enquadrados do peito ou da cintura para cima. A silhueta inteira, os atributos e a auréola devem caber com margem de cerca de 10% em cada lado.
- Proporção natural entre cabeça, ombros e mãos. A expressão é serena e o gesto deliberado. Os símbolos católicos aparecem isolados no mesmo enquadramento.
- Luz suave do alto à esquerda. Use grupos de pixels definidos no rosto, nas dobras e nos objetos. Faça o contorno com um tom mais escuro da própria paleta.
- Auréolas douradas discretas. Os retratos de Cristo podem usar auréola crucífera. Preserve o desenho tradicional de cada manto, hábito e atributo.
- Base de marfim `#E9D9B8`, nogueira `#352722`, ouro antigo `#CBA45C`, vinho `#733E47`, azul de manto `#31516D` e oliva `#666348`. As vestes e os tons de pele variam conforme a pessoa representada.

## Arquivos

- Fonte em PNG quadrado de 512 × 512, com canal alfa real e margem interna. Preserve o corte nítido da silhueta e os vazios entre os atributos, como báculo, braços ou asas.
- Entrega em WebP sem perdas na pasta de categoria e cópias de 32, 64, 128 e 256 px em `public/avatars/thumbnails`. A interface escolhe a variante conforme o tamanho e a densidade do ecrã.
- Confira o retrato a 24, 32, 48, 64, 96, 128 e 256 px em fundo claro e escuro. Priorize a expressão, o atributo principal e a silhueta. Evite textos, marcas, molduras, efeitos luminosos amplos e fundos de cenário.

## Prompt-base

```text
Modern high-definition pixel art avatar of [CHARACTER], waist-up portrait, sophisticated Catholic sacred art inspired character design, premium modern RPG collectible portrait, detailed pixel shading, crisp pixel contours, warm harmonious colors, traditional religious clothing, recognizable Catholic iconography, golden halo when appropriate, serene expression, centered composition, transparent background, consistent character proportions, elegant 32-bit and 64-bit pixel art aesthetic, respectful religious representation, highly readable at small sizes, no text, no watermark, no decorative frame, no background scenery.
```

Substitua `[CHARACTER]` pelo nome e acrescente apenas o conteúdo de `iconography` do [catálogo inicial](../src/config/avatar-catalog.json). Para símbolos, use a composição de objeto descrita na própria entrada. A pesquisa de atributos parte das [fontes iconográficas da National Gallery](https://www.nationalgallery.org.uk/paintings/learn-about-art/paintings-in-depth/painting-saints/recognising-saints-objects/), do [material do Smithsonian](https://smithsonianassociates.org/ticketing/attachments/266944/pdf/6-08-26-Iconography-of-Saints-Handout) e da [biografia de São Carlo publicada para a canonização](https://www.vatican.va/news_services/liturgy/libretti/2025/20250907-libretto-canonizzazione.pdf#page=9).

## Amostra e resultados

[São Bento](./assets/avatar-style/sao-bento.png) foi produzido com o gerador integrado e serviu de referência de estilo para as 49 imagens restantes. A coleção pronta contém 50 PNGs com fundo transparente em `docs/assets/avatars-approved` e variantes WebP otimizadas em `public/avatars`. O catálogo só ativa arquivos com dimensões, canal alfa e silhueta validados.

## Preparação e cadastro

1. Guarde os PNGs aprovados numa pasta com o slug de cada entrada, como `sao-bento.png`.
2. Execute `node scripts/prepare-avatars.mjs caminho/dos/pngs`. O script valida o alfa, gera os tamanhos WebP e atualiza o manifesto do site.
3. Em Supabase, aplique `202612100004_avatar_catalog.sql` e depois `202612100005_avatar_artwork.sql` para cadastrar e ativar esta série. A seed `supabase/seed/avatar_assets_seed.sql` replica os caminhos gerados. Os registros com imagem administrada pelo Storage são preservados.
4. No painel administrativo, Avatares aceita edição individual e manifestos JSON em lote. Cada item contém `avatar_code`, `slug`, `label`, `category`, `description`, `saint_code`, `search_keywords`, `sort_order`, `is_active` e opcionalmente `arquivo` com o nome de um dos arquivos selecionados. Para atualizar um registro existente, informe o código e os campos alterados.
