# Limitações Conhecidas e Pendências Documentadas

Seguindo o compromisso de transparência técnica e fidelidade documental, registramos abaixo tudo o que permanece pendente de credenciais externas, licenças ou etapas posteriores:

1. **Credenciais do Supabase ainda não fornecidas no ambiente local:**
   - As migrations SQL, políticas RLS, triggers anti-escalonamento, middleware `@supabase/ssr`, telas de autenticação (`/auth/*`) e importador Python (`--dry-run` validado com 4.589 registros) estão implementados.
   - Sem `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` em `.env.local`, o aplicativo opera em **modo pessoal local** (persistindo favoritos/progresso em `localStorage`) e informa claramente que a conexão em nuvem ainda não foi configurada — sem simular sucesso de autenticação.
2. **Direitos autorais de obras integrais (655 itens):**
   - Conforme `veritas-research/reports/copyright-report.md`, todos os 655 itens possuem `can_publish_full_text = false` por política conservadora.
   - O leitor integrado PDF.js funciona plenamente para seu uso pessoal local quando `VERITAS_LOCAL_LIBRARY_ENABLED=true`, mas retorna bloqueio ético/legal (`HTTP 403`) em ambiente público/Vercel para proteger obras comerciais.
3. **Palavra do Dia (Lecionário CNBB) e Liturgia das Horas:**
   - O calendário litúrgico calcula automaticamente tempos, cores, solenidades móveis (Páscoa, Pentecostes, Corpus Christi, Advento) e festas brasileiras documentadas (N. Sra. Aparecida, Anchieta, Frei Galvão, Santa Dulce).
   - Os textos integrais do Lecionário Oficial e da Liturgia das Horas exigem licenciamento da CNBB; por isso, o Veritas não inventa leituras nem improvisa textos oficiais, oferecendo estrutura de orientação e links oficiais (`vatican.va` e `cancaonova.com`).
4. **Código-fonte e gravação do Confessio (`confessio-pure-path.base44.app`):**
   - Não havia código-fonte local nem arquivo de gravação de tela do Confessio presente no diretório do projeto; por isso, eventuais microinterações visuais ou textos literais exclusivos da gravação que não constavam na especificação escrita não puderam ser inspecionados diretamente.
   - Toda a jornada em 8 etapas, as 5 modalidades, a adaptação por momento de vida, o sistema de respostas sem pontuação moral, o Modo de Concentração e a privacidade estritamente em memória foram implementados fielmente a partir da especificação e fundamentados nos documentos verificados de `veritas-research/examination/foundations.jsonl` e do acervo do Veritas, sem afirmar reprodução literal de código externo.
5. **106 PDFs escaneados + 2 PDFs com codificação PUA (`DOC-0411`, `DOC-0475`):**
   - Permanecem catalogados na Biblioteca com metadados completos, aguardando execução futura de OCR seletivo.
6. **Persistência de leituras de produção exclusivamente via Supabase:**
   - Atualmente `research-repository.ts` lê os datasets validados de `../veritas-research/` no servidor local; antes do deploy público na Vercel sem os arquivos JSONL no repositório, recomenda-se finalizar o adaptador de leitura direto do PostgreSQL/Supabase (usando as tabelas já criadas em `202612090001_initial_knowledge_schema.sql`).
