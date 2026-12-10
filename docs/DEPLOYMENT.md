# Guia de Deploy na Vercel + Supabase

## 1. Pré-requisitos

1. Projeto configurado no **Supabase** com as migrations `202612090001` e `202612090002` aplicadas e `avatars_seed.sql` executado.
2. Dados estruturados validados e importados via `scripts/import/import_research_to_supabase.py --apply` (somente metadados e textos autorais — **nunca os 6,1 GB de PDFs**).
3. Repositório Git contendo **apenas** `veritas-app/` (conferir `.gitignore` para garantir que nenhum `.pdf`, `.rar` ou `.env.local` seja versionado).

## 2. Variáveis de Ambiente na Vercel

Configure no painel do projeto na Vercel:

| Variável | Escopo | Exemplo / Observação |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Production & Preview | `https://seu-projeto.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production & Preview | Chave pública anônima (protegida por RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server / Scripts apenas | Nunca expor no navegador |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://veritas.vercel.app` |
| `APP_TIMEZONE` | All | `America/Fortaleza` |
| `VERITAS_LOCAL_LIBRARY_ENABLED` | Production | **`false`** (obrigatório em produção) |

## 3. URLs de Callback no Supabase Auth

Em **Authentication → URL Configuration**:
- **Site URL:** `https://seu-dominio.vercel.app`
- **Redirect URLs:**
  - `http://localhost:3000/auth/callback`
  - `https://seu-dominio.vercel.app/auth/callback`

## 4. Limites e Desempenho

- O build da Vercel não processa PDFs nem executa scripts Python pesados.
- `pdfjs-dist` é carregado apenas sob demanda (`next/dynamic`, `ssr: false`) quando o leitor integrado é aberto.
- Para ambiente em produção na Vercel sem acesso à pasta irmã `veritas-research/`, conecte a camada de dados ao Supabase PostgreSQL após rodar o importador (veja `docs/KNOWN_LIMITATIONS.md`).
