# Estado de Implementação — Veritas (`veritas-app/`)

**Atualizado em:** 09/12/2026

## Resumo por Etapa

| Etapa | Escopo | Status |
|---|---|---|
| **Etapa 1** | Análise do ambiente, esquema SQL e 25 datasets reais de `veritas-research/` | Concluída |
| **Etapa 2** | App Next.js 15 + TypeScript + Tailwind v4, Design System (Museu de Arte Sacra + Biblioteca Sacra Dark), tokens litúrgicos e navegação responsiva | Concluída |
| **Etapa 3** | Migrations SQL versionadas, RLS, trigger anti-escalonamento, `@supabase/ssr` e rotas `/auth/*` | Concluída (aguarda credenciais Supabase para conexão em nuvem) |
| **Etapa 4** | Importador Python idempotente (`--dry-run` 4.589 registros), repositório server-side e componente `BibliographicReferences` | Concluída |
| **Etapa 5** | Página Inicial (`/inicio`), 3 Pilares diários (365/365/365), Calendário Litúrgico inteligente e pinturas sacras | Concluída |
| **Etapa 6** | Exame de Consciência privado (Confessio), Central de Orações/Novenas/Devoções, Palavra do Dia, Liturgia das Horas e Santo Rosário interativo | Concluída |
| **Etapa 7** | Árvore do Conhecimento (visual + hierárquica), Central de Catecismos (21 obras), Comparação 5-vias, 4 Planos (incl. 365 dias), Apologética e Trilhas + Construtor Personalizado | Concluída |
| **Etapa 8** | Biblioteca Católica (655 obras paginadas), Leitor PDF.js sob demanda com trava de copyright, Enciclopédia dos Santos (75 figuras) e Busca Global (`/busca` + `Ctrl+K`) | Concluída |
| **Etapa 9** | Minha Coleção (`/minha-colecao`), Configurações + 14 Avatares Católicos + Exportação LGPD (`/configuracoes`) e Painel Admin protegido (`/admin`) | Concluída |
| **Etapa 10** | Vitest (17/17), Next.js Build (27 rotas), Sondagem HTTP (23/23 `200` + `403` PDF), Playwright E2E/Responsivo (12/12) e Documentação completa (`docs/*`) | Concluída |

## Pendências Dependentes de Serviços/Credenciais Externas

1. Conectar projeto **Supabase** real (`.env.local` + aplicar `supabase/migrations/*.sql` + rodar `import_research_to_supabase.py --apply` + promover usuário admin via SQL).
2. Integrar adaptador de leitura direto do Supabase PostgreSQL em `research-repository.ts` antes de deploy público na Vercel sem pasta irmã `veritas-research/`.
3. Integrar Diretório Litúrgico anual completo da **CNBB** e tabela licenciada do **Lecionário** / **Liturgia das Horas** caso deseje textos litúrgicos integrais automáticos.
4. Executar OCR seletivo nos PDFs escaneados prioritários de `veritas-research/`.
