# Segurança, Privacidade e LGPD — Veritas

## 1. Controle de Acesso e Row Level Security (RLS)

- Todas as tabelas de `veritas_user` possuem `ENABLE ROW LEVEL SECURITY` com políticas restritas a `auth.uid() = user_id`.
- A tabela `veritas_user.profiles` possui trigger `trg_prevent_role_escalation` que impede qualquer usuário comum de elevar o próprio `role` para `admin` ou `editor`.
- A chave `SUPABASE_SERVICE_ROLE_KEY` jamais possui prefixo `NEXT_PUBLIC_` e nunca é importada em código de cliente.

## 2. Privacidade do Exame de Consciência (Confessio) e LGPD

- Crenças e práticas religiosas são dados pessoais sensíveis segundo a LGPD (Art. 5º, II).
- As respostas e reflexões do **Exame de Consciência** permanecem **estritamente em memória volátil** durante a sessão, não são enviadas a servidores/IA/analytics e podem ser apagadas em um clique.
- O usuário pode desativar o histórico de leitura, limpar o histórico ou exportar seus dados pessoais em JSON pela página `/configuracoes`.

## 3. Segurança da Aplicação Web

- **Cabeçalhos HTTP:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy` e remoção de `X-Powered-By` em `next.config.ts`.
- **Validação de Entrada:** Schemas `zod` em cliente e servidor (autenticação, busca, trilhas personalizadas e upload de avatar restrito a PNG/JPEG/WebP <= 2 MB).
- **Prevenção de Path Traversal:** A rota `/api/library/[docCode]/file` valida `^DOC-\d{4}$`, consulta o catálogo do servidor, verifica que o caminho resolvido permanece dentro do diretório autorizado e bloqueia o acesso (`403`) fora do modo pessoal local.
