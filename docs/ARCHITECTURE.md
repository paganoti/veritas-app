# Arquitetura do Sistema — Veritas

## 1. Visão Geral

O **Veritas** adota uma arquitetura em camadas no **Next.js App Router (TypeScript)** preparada para operar tanto em **modo pessoal local** (consumindo diretamente no servidor os conjuntos estruturados validados de `veritas-research/`) quanto em **produção na Vercel + Supabase PostgreSQL**.

```text
Camada de Apresentação (src/app + src/features + src/components)
  ├── Server Components para carregamento inicial, SEO e consultas paginadas
  └── Client Components apenas onde há interatividade (Rosário, Confessio, PDF.js, Tema, Árvore)
        │
Camada de Serviços de Domínio (src/services)
  ├── liturgical-calendar.ts (Computus de Páscoa, CNBB Brasil, cores e precedências)
  ├── daily-formation.ts     (Resolução determinística 365/365/365 em America/Fortaleza)
  └── rosary.ts              (Ciclo semanal Rosarium Virginis Mariae e 67 passos)
        │
Camada de Acesso a Dados (src/repositories + src/lib/supabase)
  ├── research-repository.ts (Cache server-side em memória, busca normalizada, paginação)
  └── supabase/{client,server,middleware}.ts (@supabase/ssr + RLS)
```

## 2. Separação entre Pesquisa, Acervo e Aplicação

- Os **617 arquivos originais (6,1 GB)** e `veritas-research/` permanecem **intocados fora de `veritas-app/`**.
- **Nenhum PDF** e **nenhum arquivo de `veritas-research/cache/`** entra no bundle da Vercel.
- A rota `/api/library/[docCode]/file` só transmite PDFs quando `VERITAS_LOCAL_LIBRARY_ENABLED=true` em ambiente pessoal local; em produção, obras com `can_publish_full_text = false` retornam HTTP `403` com metadados e fontes oficiais.

## 3. Decisões Arquiteturais Relevantes

1. **Zero IA em tempo real na Página Inicial:** A formação diária resolve deterministicamente pelo dia do ano (fuso `America/Fortaleza`) os 365 dias já curados e auditados.
2. **Privacidade por Design (Confessio):** O Exame de Consciência utiliza exclusivamente estado volátil em memória React (`useState`), sem persistência em banco, `localStorage`, cookies ou logs.
3. **Carregamento sob Demanda:** O leitor PDF (`pdfjs-dist`) é carregado dinamicamente (`next/dynamic`, `ssr: false`) apenas quando o usuário solicita abrir o leitor.
4. **Busca Unificada no Servidor:** `/api/search` executa busca normalizada (sem acentos) no servidor com paginação e debounce no cliente — jamais enviando todo o catálogo ao navegador.
