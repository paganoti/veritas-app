# Veritas — Plataforma Católica de Formação, Doutrina e Vida Espiritual

O **Veritas** é uma plataforma web católica em português brasileiro que combina **Museu de Arte Sacra (75%)** e **Biblioteca Sacra Dark (25%)**, construída sobre os dados reais e validados de [veritas-research/](file:///C:/Users/enzop/Downloads/veritas.app/veritas-research) (**655 obras catalogadas / 630 únicas**, **365 curiosidades**, **365 estudos e meditações**, **373 propostas diárias de oração**, **21 catecismos e compêndios**, **4 planos de leitura**, **75 santos** e **2.427 referências verificadas**).

## Funcionalidades Implementadas

- **Início (`/inicio`):** Formação diária determinística nos **3 Pilares** (Curiosidade Católica, Estudo e Meditação, Oração do Dia — cobertura completa **365/365/365** no fuso `America/Fortaleza`), histórico de dias anteriores, destaque discreto de santo e adaptação visual automática ao **Tempo Litúrgico**.
- **Exame de Consciência (`/exame-de-consciencia`):** Integração inspirada no **Confessio**, estruturada em 7 blocos doutrinários fundamentados no CIC e no Direito Canônico, operando **100% em memória volátil no navegador**, sem gravação em banco/localStorage/analytics e com botão de limpeza imediata.
- **Orações e Devoções (`/oracoes`) & Santo Rosário (`/rosario`):** 180 orações catalogadas (PT/LA), 9 devoções, 2 novenas com acompanhamento suave, seções transparentes de Palavra do Dia e Liturgia das Horas, e **Santo Rosário Interativo e Meditado** com 20 mistérios, contas visuais e modo sem distrações.
- **Árvore do Conhecimento (`/conhecimento`):** 8 ramos e 55 assuntos em duas visualizações (Árvore Visual Interativa com zoom/expansão sob demanda e Lista Hierárquica acessível).
- **Central de Catecismos (`/catecismos`):** 21 obras reais, modos Resumido e Estrutura de Capítulos, **Comparador Doutrinário** (`/catecismos/comparar` — 10 tópicos 5-vias) e **Catecismo em 365 Dias** (`/catecismos/365-dias` — CIC 365 dias, Catecismo Romano 365 dias, São Pio X 164 dias e Compêndio de Teologia).
- **Apologética e Trilhas de Estudos (`/apologetica`):** 9 dossiês Q&A com referências bíblicas, magisteriais e históricas, 9 trilhas curadas (Iniciante, Intermediário, Avançado) e construtor de trilhas personalizadas.
- **Biblioteca Católica (`/biblioteca`):** 655 obras catalogadas com filtros, paginação no servidor, página de detalhes bibliográficos e **leitor PDF.js carregado sob demanda** (respeitando rigorosamente a trava de direitos autorais).
- **Enciclopédia dos Santos (`/santos`):** 75 figuras documentadas com distinção clara entre Santos Canonizados, Beatos, Veneráveis, Servos de Deus e Escritores Eclesiásticos.
- **Área Pessoal e Governança:** Busca Global (`/busca` e `Ctrl+K`), Minha Coleção (`/minha-colecao`), Configurações e **Galeria de 14 Avatares Católicos** (`/configuracoes`), Autenticação Supabase (`/auth/*`) e Painel Administrativo protegido (`/admin`).

## Stack Tecnológica

- **Frontend/Full-stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Zod, PDF.js (`pdfjs-dist`).
- **Dados e Banco:** PostgreSQL + Supabase (`@supabase/ssr`, `@supabase/supabase-js`) com migrations SQL versionadas e Row Level Security (RLS).
- **Importação e Validação:** Python 3 (`scripts/import/import_research_to_supabase.py`).
- **Testes:** Vitest (unitários e integração) + Playwright (E2E e responsividade).

## Execução Local

```bash
cd veritas-app
cp .env.example .env.local
npm install
npm run dev
```

Acesse `http://localhost:3000`. Para habilitar a leitura local de PDFs do seu acervo pessoal (apenas em ambiente local privado), defina `VERITAS_LOCAL_LIBRARY_ENABLED=true` em `.env.local`.

## Configuração do Supabase e Migrations

1. Crie um projeto no Supabase e copie `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` para `.env.local`.
2. Execute em ordem as migrations em `supabase/migrations/`:
   - `202612090001_initial_knowledge_schema.sql`
   - `202612090002_user_auth_rls_and_admin.sql`
3. Execute `supabase/seed/avatars_seed.sql`.
4. Valide e importe os metadados autorizados da pesquisa:
   ```bash
   npm run import:dry-run
   python scripts/import/import_research_to_supabase.py --apply --batch-size 100
   ```
5. **Criação segura do administrador:** Após criar sua conta em `/auth/cadastro`, promova seu usuário **exclusivamente pelo SQL Editor do Supabase** (usuários jamais podem alterar o próprio `role`, bloqueado por trigger):
   ```sql
   UPDATE veritas_user.profiles
   SET role = 'admin'
   WHERE user_id = '<SEU_USER_UUID>';
   ```

## Testes e Build

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
```

## Documentação Técnica Completa

Consulte a pasta `docs/`:
- `docs/ARCHITECTURE.md` · `docs/DATABASE.md` · `docs/DESIGN_SYSTEM.md`
- `docs/DATA_IMPORT.md` · `docs/SECURITY.md` · `docs/CONTENT_GUIDELINES.md`
- `docs/DEPLOYMENT.md` · `docs/TEST_REPORT.md` · `docs/IMPLEMENTATION_STATUS.md` · `docs/KNOWN_LIMITATIONS.md`
