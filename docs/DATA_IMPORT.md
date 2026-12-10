# Guia de Importação dos Dados da Pesquisa (`veritas-research/`)

## 1. Script Independente

O importador reside em `scripts/import/import_research_to_supabase.py` e opera exclusivamente fora do build da Vercel.

### Modos de execução

```bash
# 1. Simulação segura (padrão — valida tudo sem gravar no banco)
npm run import:dry-run

# 2. Validação estrutural dos 25 arquivos de pesquisa
npm run import:validate

# 3. Importação real em lotes idempotentes para o Supabase
python scripts/import/import_research_to_supabase.py --apply --batch-size 100
```

## 2. Garantias de Governança e Idempotência

- **Trava de Categoria D:** Todos os documentos Tier D (44 itens catalogados / 39 únicos) são importados obrigatoriamente com `editorial_status = 'pending_review'` — jamais como `published`.
- **Trava de Direitos Autorais:** `can_publish_full_text` permanece `false` para todas as obras protegidas; nenhum PDF bruto é enviado automaticamente ao Supabase Storage.
- **Sanitização de Caminhos:** Caminhos locais do computador são removidos antes da serialização (`storage_object_path = null`).
- **Idempotência e Checkpoints:** Utiliza `on_conflict` com chaves estáveis (`DOC-`, `CUR-`, `STU-`, `SNT-`, `CAT-`, `PRA-`, `REF-`) e registra checkpoints locais ignorados pelo Git em `scripts/import/.checkpoints/`.
