# Sistema de Design — Museu de Arte Sacra & Biblioteca Sacra Dark

## 1. Direção Estética

- **75% Museu de Arte Sacra (Tema Claro):** Marfim (`#F2EBDD`), superfícies leves (`#FAF6EE`), Pergaminho (`#D7C7A9`), Dourado envelhecido (`#8C6730` para texto AA / `#AC8549` para ornamentos), Vinho profundo (`#502D39`) e Carvão (`#201D26`).
- **25% Biblioteca Sacra Dark (Tema Escuro):** Fundo principal (`#1C1920`), superfícies (`#252029` / `#302A32`), tons terrosos (`#514438`), Dourado (`#C2A467`) e texto principal (`#EEE9DC`).

## 2. Tipografia (`next/font/google`)

- **Cormorant Garamond (`.font-editorial`):** Títulos editoriais de artigos, santos, estudos e seções.
- **Cinzel (`.font-ceremonial`):** Marca **VERITAS** e rótulos cerimoniais discretos.
- **Source Serif 4 (`.font-reading`):** Leitura longa (curiosidades, estudos, meditações, biografias), escalável via `--reading-scale` (`small`, `normal`, `large`, `xlarge`).
- **Inter:** Navegação, formulários, filtros, botões e metadados funcionais.

## 3. Tokens Litúrgicos Dinâmicos

Controlados por atributos no elemento raiz `<html>` (`data-theme`, `data-liturgical-adapt`, `data-liturgical-color`):
- **Roxo** (Advento e Quaresma)
- **Branco / Dourado** (Natal, Tempo Pascal e Solenidades)
- **Verde** (Tempo Comum)
- **Vermelho** (Pentecostes, Sexta-feira Santa, Domingo de Ramos e Mártires)
- **Rosa** (3º Domingo do Advento — Gaudete e 4º Domingo da Quaresma — Laetare)

## 4. Integridade das Obras Artísticas e Acessibilidade

- Pinturas sacras utilizam `.sacred-artwork-img { filter: none !important; }` — nunca têm suas cores alteradas para combinar com o tema.
- Foco visível com anel de 2px em `--color-liturgical`, respeito a `prefers-reduced-motion`, contraste WCAG 2.2 AA e zero rolagem horizontal em telas de 360px a 1920px.
