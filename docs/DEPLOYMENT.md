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

## 3. URLs de Callback no Supabase Auth

Em **Authentication → URL Configuration**:
- **Site URL:** `https://seu-dominio.vercel.app`
- **Redirect URLs:**
  - `http://localhost:3000/auth/callback`
  - `https://seu-dominio.vercel.app/auth/callback`

Confirmação de cadastro e recuperação usam a mesma URL de callback. A recuperação encaminha para `/auth/nova-senha` após estabelecer a sessão. A raiz `/` apresenta a landing a visitantes e encaminha quem já entrou para `/inicio`. O valor de `NEXT_PUBLIC_SITE_URL` define a URL canônica, os metadados de compartilhamento e o sitemap.

Os testes públicos do Playwright rodam sem sessão. Para os testes internos, defina `PLAYWRIGHT_MEMBER_STATE` com o caminho para um estado do navegador obtido com uma conta descartável. Guarde esse arquivo fora do repositório. O teste `landing-auth.spec.ts` roda quando `PLAYWRIGHT_SUPABASE_REAL=1` e utiliza um projeto Supabase configurado para gerar e verificar tokens sem enviar e-mails.

## 4. Limites e Desempenho

- O leitor de liturgia consulta apenas as referências da API Liturgia Diária v2. O texto vem do arquivo VPL da [Bíblia Portuguesa Mundial](https://ebible.org/details.php?id=porbrbsl), publicado em domínio público e empacotado em `src/data/liturgy/biblia-portuguesa-mundial.vpl.gz`. O conteúdo bíblico é lido no servidor e a página envia somente as passagens da data selecionada.

- O build da Vercel não processa PDFs nem executa scripts Python pesados.
- `pdfjs-dist` é carregado apenas sob demanda (`next/dynamic`, `ssr: false`) quando o leitor integrado é aberto.
- Os PDFs da biblioteca ficam no bucket privado `veritas-library-pdfs`. As edições liberadas são registradas com o SHA-256, a atribuição e a fonte em `src/config/library-pdf-editions.json`. Para conferir os arquivos locais, execute `node scripts/import/library-pdfs.mjs "<raiz-do-acervo>"`. Para enviá-los, carregue o ambiente de servidor e acrescente `--apply`. O importador confere o SHA-256 local e remoto e testa a leitura em partes.
- Para um acervo com autorização confirmada pelo responsável, execute `node scripts/import/library-pdfs-batch.mjs "<raiz-do-acervo>"` para inventariar os arquivos. Com `--apply` e as credenciais de servidor carregadas, o comando verifica o uso dos buckets, importa os PDFs sem duplicar cópias e atualiza `src/config/library-pdf-published.json` após confirmar a leitura de cada arquivo. Os limites padrão são 900 MB de armazenamento total e 50 MB por PDF. Ajuste `--max-total-bytes` e `--max-file-bytes` de acordo com a capacidade contratada antes de uma importação maior.
- Para ambiente em produção na Vercel sem acesso à pasta irmã `veritas-research/`, conecte a camada de dados ao Supabase PostgreSQL após rodar o importador (veja `docs/KNOWN_LIMITATIONS.md`).
