# Relatório de Testes Executados — Projeto Veritas

**Data:** 09/12/2026  
**Política de transparência:** Este relatório registra exclusivamente os testes efetivamente executados no ambiente.

## 1. Verificação de Tipos (TypeScript Strict)

- **Comando:** `npm run typecheck` (`tsc --noEmit`)
- **Resultado:** **APROVADO** (`0` erros em todo o projeto)

## 2. Testes Unitários e de Integração (Vitest)

- **Comando:** `npm test` (`vitest run`)
- **Resultado:** **17/17 testes aprovados** (4 arquivos, 942 ms)
  - `tests/unit/liturgical-calendar.test.ts` (5/5): computus de Páscoa (2025–2027), 1º Domingo do Advento, Gaudete (rosa), Natal, Quaresma, Sexta-feira Santa, Pentecostes como Solenidade (vermelho), Nossa Senhora Aparecida (CNBB) e Tempo Comum (verde).
  - `tests/unit/daily-formation-and-rosary.test.ts` (4/4): determinação consistente da formação diária por data em `America/Fortaleza`, cobertura 365/365, ausência de repetições consecutivas e de Tier D, ciclo semanal do Rosário e sequência completa de 67 passos (50 Ave-Marias).
  - `tests/unit/search-and-validation.test.ts` (4/4): normalização sem acentos, busca unificada multi-domínio, busca de santos brasileiros e validação Zod (login, cadastro, trilha personalizada e upload de avatar).
  - `tests/integration/repository-and-security.test.ts` (4/4): integridade dos 11 conjuntos reais da pesquisa, ausência de caminhos locais serializados, bloqueio de `can_publish_full_text = false`, bloqueio de leitura local de PDF fora do modo pessoal e consistência da telemetria administrativa.

## 3. Validação do Importador e dos Dados da Pesquisa (Python)

- **Comando:** `npm run import:dry-run` e `npm run import:validate`
- **Resultado:** **APROVADO**
  - **25/25 arquivos** da pesquisa validados (`Plano anual = 365 dias`).
  - **4.589 registros** validados no `--dry-run`, com **44 itens Categoria D** retidos obrigatoriamente em `pending_review` e **0 obras protegidas** marcadas para publicação integral.

## 4. Build de Produção (Next.js 15)

- **Comando:** `npm run build`
- **Resultado:** **APROVADO** (compilação em 7,7 s; 0 erros de lint/tipos; 27 rotas geradas; First Load JS compartilhado = **103 kB**; `/inicio` = **125 kB**; `/biblioteca/[docCode]` = **127 kB** com `pdfjs-dist` fora do bundle inicial).

## 5. Sondagem HTTP em Servidor de Produção (`next start`)

- **Resultado:** **23/23 rotas** responderam `HTTP 200` (`/inicio`, `/exame-de-consciencia`, `/oracoes`, `/rosario`, `/conhecimento`, `/conhecimento/KNOW-DOC-001`, `/catecismos`, `/catecismos/CAT-001`, `/catecismos/comparar`, `/catecismos/365-dias`, `/apologetica`, `/biblioteca`, `/biblioteca/DOC-0106`, `/santos`, `/santos/SNT-001`, `/minha-colecao`, `/configuracoes`, `/busca?q=Agostinho`, `/auth/login`, `/auth/cadastro`, `/auth/recuperar-senha`, `/admin`, `/api/search?q=Eucaristia`).
- **Trava de Direitos Autorais:** `/api/library/DOC-0106/file` retornou **`HTTP 403`** como esperado quando `VERITAS_LOCAL_LIBRARY_ENABLED` não está ativo.

## 6. Testes End-to-End e Responsivos (Playwright + Chrome Headless)

- **Comando:** `npm run test:e2e` contra servidor de produção `next start`
- **Resultado:** **12/12 testes aprovados** (11,5 s — 6 fluxos em Desktop 1440px + 6 fluxos em Mobile 390px)
  - Início (3 pilares + favoritar + persistência em Minha Coleção).
  - Exame de Consciência / Confessio (memória volátil, botão limpar, ausência de dados sensíveis no `localStorage`).
  - Central de Orações e Santo Rosário interativo (iniciar, avançar oração, retornar oração).
  - Árvore do Conhecimento, Central de Catecismos, Comparação, 365 Dias e Apologética.
  - Biblioteca, Ficha de Obra, Enciclopédia dos Santos, Busca Global e Painel Admin.
  - Configurações (avatares, troca ao vivo para Tema Escuro `data-theme="dark"` e Cor Litúrgica `data-liturgical-color="verde"`) + varredura responsiva sem overflow horizontal em **360px, 390px, 768px, 1024px, 1440px e 1920px**.

## 7. Testes Pendentes de Infraestrutura Externa

- **Integração real com Supabase Auth / RLS / Storage em nuvem:** pendente de preenchimento das credenciais (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) e execução das migrations em um projeto Supabase real.
- **Medição real de Web Vitals (LCP / CLS / INP) em produção:** recomenda-se executar Lighthouse / Vercel Speed Insights após o deploy no ambiente de produção.
