-- =============================================================================
-- VERITAS — Migration 0003: Banco Público Estruturado de Perguntas do Exame
-- =============================================================================
-- NOTA ARQUITETURAL E LGPD OBRIGATÓRIA:
-- Esta migration cria exclusivamente o catálogo PÚBLICO de perguntas doutrinárias
-- e suas relações com modalidades de exame.
-- Intencionalmente NÃO existe e JAMAIS deve ser criada qualquer tabela para
-- armazenar respostas pessoais, reflexões ou histórico individual do Exame de
-- Consciência no banco de dados. Toda reflexão permanece 100% efêmera na memória
-- volátil do navegador durante a sessão.
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_knowledge.examination_questions (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_code         TEXT UNIQUE NOT NULL,
    title                 TEXT NOT NULL,
    prompt                TEXT NOT NULL,
    category              TEXT NOT NULL,
    section_id            TEXT NOT NULL,
    section_title         TEXT NOT NULL,
    related_commandment   TEXT NOT NULL,
    compatible_profiles   TEXT[] NOT NULL DEFAULT '{jovem,adulto,estudante,solteiro,casado,nao-informar}',
    context_note          TEXT,
    examples              TEXT[] NOT NULL DEFAULT '{}',
    scripture_ref         TEXT NOT NULL,
    catechism_ref         TEXT NOT NULL,
    source_doc_code       TEXT NOT NULL,
    source_document_title TEXT NOT NULL,
    source_pages          TEXT,
    doctrinal_teaching    TEXT NOT NULL,
    response_type         TEXT NOT NULL CHECK (response_type IN ('yes_no', 'frequency', 'constancy')),
    display_order         INTEGER NOT NULL DEFAULT 0,
    review_status         TEXT NOT NULL DEFAULT 'verificado'
                          CHECK (review_status IN ('verificado', 'revisao_editorial_recomendada', 'pendente_revisao')),
    foundation_code       TEXT NOT NULL,
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.examination_question_modalities (
    question_code TEXT NOT NULL REFERENCES veritas_knowledge.examination_questions(question_code) ON DELETE CASCADE,
    modality_id   TEXT NOT NULL CHECK (
        modality_id IN (
            'rapido',
            'jovens',
            'completo',
            'mandamentos',
            'adultos-aprofundado',
            'bem-aventurancas'
        )
    ),
    PRIMARY KEY (question_code, modality_id)
);

CREATE INDEX IF NOT EXISTS idx_exam_questions_order
    ON veritas_knowledge.examination_questions (display_order);

CREATE INDEX IF NOT EXISTS idx_exam_questions_category
    ON veritas_knowledge.examination_questions (category);

CREATE INDEX IF NOT EXISTS idx_exam_modalities_modality
    ON veritas_knowledge.examination_question_modalities (modality_id);

-- RLS: leitura pública do catálogo doutrinário; escrita restrita a administradores
ALTER TABLE veritas_knowledge.examination_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.examination_question_modalities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura pública das perguntas do exame"
    ON veritas_knowledge.examination_questions;
CREATE POLICY "Leitura pública das perguntas do exame"
    ON veritas_knowledge.examination_questions
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Admin gerencia perguntas do exame"
    ON veritas_knowledge.examination_questions;
CREATE POLICY "Admin gerencia perguntas do exame"
    ON veritas_knowledge.examination_questions
    FOR ALL
    USING (veritas_user.is_admin())
    WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "Leitura pública das modalidades do exame"
    ON veritas_knowledge.examination_question_modalities;
CREATE POLICY "Leitura pública das modalidades do exame"
    ON veritas_knowledge.examination_question_modalities
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Admin gerencia modalidades do exame"
    ON veritas_knowledge.examination_question_modalities;
CREATE POLICY "Admin gerencia modalidades do exame"
    ON veritas_knowledge.examination_question_modalities
    FOR ALL
    USING (veritas_user.is_admin())
    WITH CHECK (veritas_user.is_admin());
