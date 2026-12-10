# Arquitetura de Banco de Dados — PostgreSQL e Supabase

## 1. Separação de Esquemas

Seguindo a proposta de `veritas-research/database/proposed-schema.sql`, o banco divide-se em dois esquemas:

- **`veritas_knowledge`:** Base documental e formativa (autores, documentos, edições, ramos, assuntos, referências, fontes externas, santos, catecismos, seções, comparações, planos de leitura, orações, devoções, novenas, mistérios do Rosário, curiosidades, estudos/meditações, formações diárias, agenda de publicações, apologética, trilhas, celebrações litúrgicas, relacionamentos e galeria de avatares).
- **`veritas_user`:** Dados pessoais isolados por conta (`profiles`, `user_preferences`, `user_favorites`, `reading_progress`, `study_progress`, `user_catechism_progress`, `user_novena_progress`, `user_study_paths`).

## 2. Migrations Versionadas

- `supabase/migrations/202612090001_initial_knowledge_schema.sql`: Extensões (`pgcrypto`, `unaccent`, `pg_trgm`), enums de autoridade (`A..D`), estado editorial (`draft`, `pending_review`, `approved`, `published`, `archived`), verificação e direitos autorais; tabelas de conhecimento e índices GIN de busca textual em português (`to_tsvector('portuguese', ...)`).
- `supabase/migrations/202612090002_user_auth_rls_and_admin.sql`: Tabelas pessoais vinculadas a `auth.users`, função `veritas_user.is_admin()`, trigger `trg_prevent_role_escalation`, trigger `on_auth_user_created` e políticas RLS completas.
- `supabase/seed/avatars_seed.sql`: Carga idempotente dos 14 avatares católicos.

## 3. Ausência Intencional de Tabela de Exame de Consciência

Por exigência de privacidade (LGPD e sigilo espiritual do Confessio), **não existe** tabela de respostas pessoais de exame de consciência ou pecados no banco de dados.
