-- =============================================================================
-- VERITAS — Migration 0001: Base Documental e Conhecimento Católico
-- PostgreSQL / Supabase (adaptado de veritas-research/database/proposed-schema.sql)
-- =============================================================================

SET search_path TO public, extensions;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE SCHEMA IF NOT EXISTS veritas_knowledge;
CREATE SCHEMA IF NOT EXISTS veritas_user;

-- Função auxiliar IMMUTABLE para colunas geradas (array_to_string nativo é STABLE no PostgreSQL)
CREATE OR REPLACE FUNCTION veritas_knowledge.immutable_text_array_to_string(arr TEXT[], sep TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
    SELECT array_to_string(coalesce(arr, '{}'::text[]), sep);
$$;

-- =============================================================================
-- ENUMS DE GOVERNANÇA, AUTORIDADE, ESTADO EDITORIAL E DIREITOS AUTORAIS
-- =============================================================================

DO $$ BEGIN
    CREATE TYPE veritas_knowledge.authority_tier AS ENUM ('A', 'B', 'C', 'D');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE veritas_knowledge.editorial_status AS ENUM (
        'draft',
        'pending_review',
        'approved',
        'published',
        'archived'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE veritas_knowledge.verification_status AS ENUM (
        'verificado',
        'parcialmente_verificado',
        'pendente_revisao',
        'rejeitado'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE veritas_knowledge.content_kind AS ENUM (
        'texto_original',
        'citacao_direta_autorizada',
        'resumo_pesquisa',
        'interpretacao',
        'meditacao_original',
        'pendente_verificacao'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE veritas_knowledge.publication_clearance AS ENUM (
        'local_only_copyrighted',
        'local_only_unverified',
        'metadata_and_summary_only',
        'public_domain_verified',
        'licensed_for_publication'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- =============================================================================
-- 1. AUTORES, DOCUMENTOS E EDIÇÕES (BIBLIOTECA DIGITAL)
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_knowledge.authors (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                 TEXT UNIQUE NOT NULL,
    full_name            TEXT NOT NULL,
    ecclesiastical_title TEXT,
    birth_year           TEXT,
    death_year           TEXT,
    notes                TEXT,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.documents (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doc_code                TEXT UNIQUE NOT NULL,
    original_name           TEXT NOT NULL,
    storage_object_path     TEXT, -- Caminho seguro no Supabase Storage privado (NUNCA caminho local do PC em produção)
    is_archive_member       BOOLEAN NOT NULL DEFAULT false,
    archive_source_code     TEXT,
    extension               TEXT NOT NULL DEFAULT '.pdf',
    size_bytes              BIGINT NOT NULL DEFAULT 0 CHECK (size_bytes >= 0),
    sha256                  CHAR(64) NOT NULL,
    exact_duplicate_of_code TEXT REFERENCES veritas_knowledge.documents(doc_code),
    title                   TEXT NOT NULL,
    subtitle                TEXT,
    author_display          TEXT NOT NULL DEFAULT 'Desconhecido',
    author_id               UUID REFERENCES veritas_knowledge.authors(id) ON DELETE SET NULL,
    publisher               TEXT DEFAULT 'Desconhecido',
    publication_date        TEXT DEFAULT 'Desconhecido',
    edition                 TEXT DEFAULT 'Desconhecido',
    language                TEXT DEFAULT 'pt',
    page_count              INTEGER CHECK (page_count IS NULL OR page_count > 0),
    document_type           TEXT NOT NULL DEFAULT 'livro',
    authority_tier          veritas_knowledge.authority_tier NOT NULL,
    primary_category        TEXT NOT NULL,
    secondary_categories    TEXT[] NOT NULL DEFAULT '{}',
    keywords                TEXT[] NOT NULL DEFAULT '{}',
    processing_status       TEXT NOT NULL DEFAULT 'extracted',
    extracted_text_quality  TEXT NOT NULL DEFAULT 'alta',
    copyright_status        TEXT NOT NULL,
    copyright_basis         TEXT,
    publication_clearance   veritas_knowledge.publication_clearance NOT NULL DEFAULT 'metadata_and_summary_only',
    can_read_locally        BOOLEAN NOT NULL DEFAULT true,
    can_publish_full_text   BOOLEAN NOT NULL DEFAULT false,
    editorial_status        veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    original_summary        TEXT,
    notes                   TEXT,
    search_vector           TSVECTOR GENERATED ALWAYS AS (
        setweight(to_tsvector('portuguese', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('portuguese', coalesce(author_display, '')), 'B') ||
        setweight(to_tsvector('portuguese', coalesce(original_summary, '')), 'C') ||
        setweight(to_tsvector('portuguese', coalesce(primary_category, '')), 'B')
    ) STORED,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_documents_sha256 ON veritas_knowledge.documents (sha256);
CREATE INDEX IF NOT EXISTS idx_documents_tier_cat ON veritas_knowledge.documents (authority_tier, primary_category);
CREATE INDEX IF NOT EXISTS idx_documents_editorial ON veritas_knowledge.documents (editorial_status, publication_clearance);
CREATE INDEX IF NOT EXISTS idx_documents_search ON veritas_knowledge.documents USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_documents_title_trgm ON veritas_knowledge.documents USING GIN (title gin_trgm_ops);

CREATE TABLE IF NOT EXISTS veritas_knowledge.document_editions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_group_key  TEXT NOT NULL,
    document_id     UUID NOT NULL REFERENCES veritas_knowledge.documents(id) ON DELETE CASCADE,
    translator      TEXT,
    edition_notes   TEXT,
    is_canonical    BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (work_group_key, document_id)
);

-- =============================================================================
-- 2. ÁRVORE DO CONHECIMENTO (RAMOS E ASSUNTOS)
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_knowledge.knowledge_branches (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_code TEXT UNIQUE NOT NULL,
    slug        TEXT UNIQUE NOT NULL,
    name        TEXT NOT NULL,
    description TEXT,
    sort_order  INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.knowledge_subjects (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_code        TEXT UNIQUE NOT NULL,
    branch_id           UUID NOT NULL REFERENCES veritas_knowledge.knowledge_branches(id) ON DELETE CASCADE,
    parent_subject_id   UUID REFERENCES veritas_knowledge.knowledge_subjects(id) ON DELETE SET NULL,
    name                TEXT NOT NULL,
    intro_summary       TEXT,
    keywords            TEXT[] NOT NULL DEFAULT '{}',
    coverage_assessment TEXT NOT NULL DEFAULT 'moderada',
    editorial_status    veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    search_vector       TSVECTOR GENERATED ALWAYS AS (
        to_tsvector('portuguese', coalesce(name, '') || ' ' || veritas_knowledge.immutable_text_array_to_string(keywords, ' '))
    ) STORED,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subjects_branch ON veritas_knowledge.knowledge_subjects (branch_id);
CREATE INDEX IF NOT EXISTS idx_subjects_search ON veritas_knowledge.knowledge_subjects USING GIN (search_vector);

CREATE TABLE IF NOT EXISTS veritas_knowledge.document_topics (
    document_id UUID NOT NULL REFERENCES veritas_knowledge.documents(id) ON DELETE CASCADE,
    subject_id  UUID NOT NULL REFERENCES veritas_knowledge.knowledge_subjects(id) ON DELETE CASCADE,
    verified_digital_pages INTEGER[] NOT NULL DEFAULT '{}',
    PRIMARY KEY (document_id, subject_id)
);

-- =============================================================================
-- 3. REFERÊNCIAS BIBLIOGRÁFICAS E FONTES EXTERNAS
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_knowledge.external_sources (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    external_code       TEXT UNIQUE NOT NULL,
    name                TEXT NOT NULL,
    base_url            TEXT NOT NULL,
    specific_urls       TEXT[] NOT NULL DEFAULT '{}',
    authority_tier      TEXT NOT NULL,
    role_in_veritas     TEXT,
    consultation_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    usage_rules         TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.source_references (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ref_code            TEXT UNIQUE NOT NULL,
    linked_entity_type  TEXT NOT NULL,
    linked_entity_code  TEXT NOT NULL,
    document_id         UUID REFERENCES veritas_knowledge.documents(id) ON DELETE SET NULL,
    external_source_id  UUID REFERENCES veritas_knowledge.external_sources(id) ON DELETE SET NULL,
    digital_page        INTEGER CHECK (digital_page IS NULL OR digital_page > 0),
    printed_page        TEXT,
    chapter_or_section  TEXT,
    paragraph_ref       TEXT,
    specific_url        TEXT,
    consultation_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    content_kind        veritas_knowledge.content_kind NOT NULL DEFAULT 'resumo_pesquisa',
    verification_status veritas_knowledge.verification_status NOT NULL DEFAULT 'verificado',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (document_id IS NOT NULL OR external_source_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_refs_entity ON veritas_knowledge.source_references (linked_entity_type, linked_entity_code);
CREATE INDEX IF NOT EXISTS idx_refs_doc_page ON veritas_knowledge.source_references (document_id, digital_page);

-- =============================================================================
-- 4. ENCICLOPÉDIA DOS SANTOS
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_knowledge.saints (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    saint_code                TEXT UNIQUE NOT NULL,
    primary_name              TEXT NOT NULL,
    name_variants             TEXT[] NOT NULL DEFAULT '{}',
    ecclesiastical_category   TEXT NOT NULL,
    birth_info                TEXT,
    death_info                TEXT,
    feast_day                 TEXT,
    region                    TEXT,
    religious_order           TEXT,
    biography_summary         TEXT NOT NULL,
    historical_context        TEXT,
    virtues                   TEXT[] NOT NULL DEFAULT '{}',
    patronages                TEXT[] NOT NULL DEFAULT '{}',
    miracles_and_tradition_note TEXT,
    sacred_art_suggestions    TEXT[] NOT NULL DEFAULT '{}',
    editorial_status          veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    verification_status       veritas_knowledge.verification_status NOT NULL DEFAULT 'verificado',
    search_vector             TSVECTOR GENERATED ALWAYS AS (
        to_tsvector('portuguese', coalesce(primary_name, '') || ' ' || veritas_knowledge.immutable_text_array_to_string(name_variants, ' ') || ' ' || coalesce(biography_summary, ''))
    ) STORED,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_saints_search ON veritas_knowledge.saints USING GIN (search_vector);

-- =============================================================================
-- 5. CATECISMOS, CAPÍTULOS, COMPARAÇÕES E PLANOS DE 365 DIAS
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_knowledge.catechisms (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    catechism_code       TEXT UNIQUE NOT NULL,
    document_id          UUID REFERENCES veritas_knowledge.documents(id) ON DELETE SET NULL,
    external_source_id   UUID REFERENCES veritas_knowledge.external_sources(id) ON DELETE SET NULL,
    title                TEXT NOT NULL,
    author               TEXT,
    edition              TEXT,
    authority_tier       veritas_knowledge.authority_tier NOT NULL,
    historical_context   TEXT,
    nature_and_purpose   TEXT,
    is_available_locally BOOLEAN NOT NULL DEFAULT true,
    editorial_status     veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.catechism_sections (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chapter_code    TEXT UNIQUE NOT NULL,
    catechism_id    UUID NOT NULL REFERENCES veritas_knowledge.catechisms(id) ON DELETE CASCADE,
    level           SMALLINT NOT NULL DEFAULT 1,
    section_number  TEXT,
    title           TEXT NOT NULL,
    paragraph_range TEXT,
    digital_page    INTEGER CHECK (digital_page IS NULL OR digital_page > 0),
    printed_page    TEXT,
    original_summary TEXT
);

CREATE INDEX IF NOT EXISTS idx_catechism_sections_cat ON veritas_knowledge.catechism_sections (catechism_id, digital_page);

CREATE TABLE IF NOT EXISTS veritas_knowledge.catechism_comparisons (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comparison_code           TEXT UNIQUE NOT NULL,
    topic                     TEXT NOT NULL,
    entries_json              JSONB NOT NULL,
    doctrinal_continuity_note TEXT NOT NULL,
    editorial_status          veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    created_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.catechism_reading_plans (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_code    TEXT UNIQUE NOT NULL,
    title        TEXT NOT NULL,
    catechism_id UUID REFERENCES veritas_knowledge.catechisms(id) ON DELETE SET NULL,
    total_days   INTEGER NOT NULL CHECK (total_days > 0),
    status       TEXT NOT NULL DEFAULT 'active',
    note         TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.catechism_reading_days (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id             UUID NOT NULL REFERENCES veritas_knowledge.catechism_reading_plans(id) ON DELETE CASCADE,
    day_number          INTEGER NOT NULL CHECK (day_number > 0),
    theme               TEXT NOT NULL,
    section_label       TEXT,
    paragraphs_detected TEXT,
    document_id         UUID REFERENCES veritas_knowledge.documents(id) ON DELETE SET NULL,
    digital_page_start  INTEGER,
    digital_page_end    INTEGER,
    teaching_synthesis  TEXT NOT NULL,
    complementary_note  TEXT,
    reflection_question TEXT,
    estimated_minutes   INTEGER NOT NULL DEFAULT 10,
    UNIQUE (plan_id, day_number)
);

-- =============================================================================
-- 6. ORAÇÕES, DEVOÇÕES, NOVENAS E SANTO ROSÁRIO
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_knowledge.prayers (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prayer_code            TEXT UNIQUE NOT NULL,
    title                  TEXT NOT NULL,
    original_name          TEXT,
    author_or_attribution  TEXT NOT NULL,
    language               TEXT NOT NULL DEFAULT 'pt',
    translation_identified TEXT,
    historical_origin      TEXT,
    authorized_text        TEXT, -- NULL quando texto integral é protegido por copyright
    pronunciation_guide    TEXT,
    meaning                TEXT,
    spiritual_context      TEXT,
    category               TEXT NOT NULL,
    liturgical_season      TEXT,
    source_document_id     UUID REFERENCES veritas_knowledge.documents(id) ON DELETE SET NULL,
    digital_page           INTEGER,
    usage_rights_status    TEXT NOT NULL,
    requires_pastoral_note BOOLEAN NOT NULL DEFAULT false,
    pastoral_note          TEXT,
    editorial_status       veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    search_vector          TSVECTOR GENERATED ALWAYS AS (
        to_tsvector('portuguese', coalesce(title, '') || ' ' || coalesce(category, '') || ' ' || coalesce(meaning, ''))
    ) STORED,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_prayers_search ON veritas_knowledge.prayers USING GIN (search_vector);

CREATE TABLE IF NOT EXISTS veritas_knowledge.devotions (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    devotion_code         TEXT UNIQUE NOT NULL,
    name                  TEXT NOT NULL,
    category              TEXT NOT NULL,
    summary               TEXT NOT NULL,
    liturgical_connection TEXT,
    related_doc_codes     TEXT[] NOT NULL DEFAULT '{}',
    editorial_status      veritas_knowledge.editorial_status NOT NULL DEFAULT 'published'
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.novenas (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    novena_code        TEXT UNIQUE NOT NULL,
    title              TEXT NOT NULL,
    author             TEXT NOT NULL,
    source_document_id UUID REFERENCES veritas_knowledge.documents(id) ON DELETE SET NULL,
    liturgical_period  TEXT,
    history_summary    TEXT,
    editorial_status   veritas_knowledge.editorial_status NOT NULL DEFAULT 'published'
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.novena_days (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    novena_id        UUID NOT NULL REFERENCES veritas_knowledge.novenas(id) ON DELETE CASCADE,
    day_number       INTEGER NOT NULL CHECK (day_number > 0),
    date_label       TEXT,
    digital_page     INTEGER,
    meditation_guide TEXT,
    UNIQUE (novena_id, day_number)
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.rosary_mysteries (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    set_code              TEXT NOT NULL,
    set_name              TEXT NOT NULL,
    recommended_days      TEXT[] NOT NULL DEFAULT '{}',
    position              SMALLINT NOT NULL CHECK (position BETWEEN 1 AND 5),
    name                  TEXT NOT NULL,
    event_summary         TEXT NOT NULL,
    biblical_reference    TEXT NOT NULL,
    source_document_id    UUID REFERENCES veritas_knowledge.documents(id) ON DELETE SET NULL,
    digital_page          INTEGER,
    spiritual_explanation TEXT NOT NULL,
    original_meditation   TEXT NOT NULL,
    sacred_art_json       JSONB,
    UNIQUE (set_code, position)
);

-- =============================================================================
-- 7. TRÊS PILARES DA FORMAÇÃO DIÁRIA E AGENDAMENTO
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_knowledge.curiosities (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    curiosity_code        TEXT UNIQUE NOT NULL,
    title                 TEXT NOT NULL,
    original_summary      TEXT NOT NULL,
    contextualization     TEXT NOT NULL,
    category              TEXT NOT NULL,
    historical_period     TEXT,
    source_document_id    UUID NOT NULL REFERENCES veritas_knowledge.documents(id),
    digital_pages         INTEGER[] NOT NULL,
    printed_pages         TEXT[] NOT NULL DEFAULT '{}',
    reliability_level     TEXT NOT NULL,
    related_subject_codes TEXT[] NOT NULL DEFAULT '{}',
    deepening_suggestion  TEXT,
    sacred_art_suggestion TEXT,
    editorial_status      veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    verification_status   veritas_knowledge.verification_status NOT NULL DEFAULT 'verificado',
    search_vector         TSVECTOR GENERATED ALWAYS AS (
        to_tsvector('portuguese', coalesce(title, '') || ' ' || coalesce(original_summary, '') || ' ' || coalesce(contextualization, ''))
    ) STORED,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_curiosities_search ON veritas_knowledge.curiosities USING GIN (search_vector);

CREATE TABLE IF NOT EXISTS veritas_knowledge.studies_and_meditations (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    study_code               TEXT UNIQUE NOT NULL,
    title                    TEXT NOT NULL,
    main_subject_id          UUID REFERENCES veritas_knowledge.knowledge_subjects(id) ON DELETE SET NULL,
    primary_document_id      UUID NOT NULL REFERENCES veritas_knowledge.documents(id),
    digital_pages            INTEGER[] NOT NULL,
    printed_pages            TEXT[] NOT NULL DEFAULT '{}',
    biblical_reference       TEXT,
    original_context         TEXT NOT NULL,
    source_teaching          TEXT NOT NULL,
    doctrinal_summary        TEXT NOT NULL,
    original_meditation      TEXT NOT NULL,
    practical_application    TEXT NOT NULL,
    reflection_questions     TEXT[] NOT NULL DEFAULT '{}',
    complementary_doc_codes  TEXT[] NOT NULL DEFAULT '{}',
    estimated_minutes        INTEGER NOT NULL DEFAULT 12,
    difficulty_level         TEXT NOT NULL DEFAULT 'Intermediário',
    editorial_status         veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    verification_status      veritas_knowledge.verification_status NOT NULL DEFAULT 'verificado',
    search_vector            TSVECTOR GENERATED ALWAYS AS (
        to_tsvector('portuguese', coalesce(title, '') || ' ' || coalesce(source_teaching, '') || ' ' || coalesce(doctrinal_summary, ''))
    ) STORED,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_studies_search ON veritas_knowledge.studies_and_meditations USING GIN (search_vector);

CREATE TABLE IF NOT EXISTS veritas_knowledge.daily_formations (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    day_of_year       SMALLINT UNIQUE NOT NULL CHECK (day_of_year BETWEEN 1 AND 366),
    curiosity_id      UUID REFERENCES veritas_knowledge.curiosities(id) ON DELETE SET NULL,
    study_id          UUID REFERENCES veritas_knowledge.studies_and_meditations(id) ON DELETE SET NULL,
    prayer_code       TEXT NOT NULL,
    liturgical_season TEXT,
    editorial_status  veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.publication_schedule (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publication_date   DATE UNIQUE NOT NULL,
    daily_formation_id UUID REFERENCES veritas_knowledge.daily_formations(id) ON DELETE SET NULL,
    override_curiosity UUID REFERENCES veritas_knowledge.curiosities(id) ON DELETE SET NULL,
    override_study     UUID REFERENCES veritas_knowledge.studies_and_meditations(id) ON DELETE SET NULL,
    override_prayer    TEXT,
    editorial_note     TEXT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- 8. APOLOGÉTICA, TRILHAS, LITURGIA E RELACIONAMENTOS
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_knowledge.apologetics_articles (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    qa_code                 TEXT UNIQUE NOT NULL,
    question                TEXT NOT NULL,
    contextualization       TEXT NOT NULL,
    catholic_position       TEXT NOT NULL,
    grounded_explanation    TEXT NOT NULL,
    biblical_references     TEXT[] NOT NULL DEFAULT '{}',
    magisterial_refs_json   JSONB NOT NULL DEFAULT '[]'::jsonb,
    historical_refs_json    JSONB NOT NULL DEFAULT '[]'::jsonb,
    divergences_and_nuances TEXT,
    complexity_level        TEXT NOT NULL,
    editorial_status        veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    verification_status     veritas_knowledge.verification_status NOT NULL DEFAULT 'verificado',
    search_vector           TSVECTOR GENERATED ALWAYS AS (
        to_tsvector('portuguese', coalesce(question, '') || ' ' || coalesce(catholic_position, '') || ' ' || coalesce(grounded_explanation, ''))
    ) STORED,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_apologetics_search ON veritas_knowledge.apologetics_articles USING GIN (search_vector);

CREATE TABLE IF NOT EXISTS veritas_knowledge.study_paths (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path_code           TEXT UNIQUE NOT NULL,
    title               TEXT NOT NULL,
    difficulty_level    TEXT NOT NULL,
    estimated_weeks     INTEGER NOT NULL DEFAULT 6,
    learning_objectives TEXT[] NOT NULL DEFAULT '{}',
    modules_json        JSONB NOT NULL DEFAULT '[]'::jsonb,
    editorial_status    veritas_knowledge.editorial_status NOT NULL DEFAULT 'published',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.liturgical_celebrations (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    celebration_code        TEXT UNIQUE NOT NULL,
    name                    TEXT NOT NULL,
    fixed_date_label        TEXT,
    fixed_month             SMALLINT CHECK (fixed_month BETWEEN 1 AND 12),
    fixed_day               SMALLINT CHECK (fixed_day BETWEEN 1 AND 31),
    calendar_tradition      TEXT NOT NULL,
    liturgical_rank         TEXT,
    liturgical_color        TEXT,
    source_document_id      UUID REFERENCES veritas_knowledge.documents(id) ON DELETE SET NULL,
    digital_page            INTEGER,
    requires_reconciliation BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS veritas_knowledge.content_relationships (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    relationship_code TEXT UNIQUE NOT NULL,
    source_type       TEXT NOT NULL,
    source_code       TEXT NOT NULL,
    relation          TEXT NOT NULL,
    target_type       TEXT NOT NULL,
    target_code       TEXT NOT NULL,
    metadata_json     JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_content_rel_src ON veritas_knowledge.content_relationships (source_type, source_code);
CREATE INDEX IF NOT EXISTS idx_content_rel_dst ON veritas_knowledge.content_relationships (target_type, target_code);
