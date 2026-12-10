-- =============================================================================
-- VERITAS — Migration 0002: Usuários, Perfis, Avatares, Progresso, Admin e RLS
-- Segurança e privacidade alinhadas à LGPD e ao sigilo do Exame (Confessio)
-- =============================================================================

-- Galeria de Avatares Católicos (pública para leitura autenticada/anônima)
CREATE TABLE IF NOT EXISTS veritas_knowledge.avatars (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    avatar_code  TEXT UNIQUE NOT NULL,
    label        TEXT NOT NULL,
    category     TEXT NOT NULL,
    image_path   TEXT NOT NULL,
    credit       TEXT NOT NULL,
    is_active    BOOLEAN NOT NULL DEFAULT true,
    sort_order   INTEGER NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- ESQUEMA PRIVADO DO USUÁRIO (veritas_user)
-- =============================================================================

CREATE TABLE IF NOT EXISTS veritas_user.profiles (
    user_id        UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name   TEXT NOT NULL DEFAULT 'Peregrino',
    avatar_code    TEXT REFERENCES veritas_knowledge.avatars(avatar_code) ON DELETE SET NULL,
    custom_avatar_path TEXT,
    role           TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'editor', 'admin')),
    preferred_rite TEXT NOT NULL DEFAULT 'romano_ordinario_brasil',
    timezone       TEXT NOT NULL DEFAULT 'America/Fortaleza',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_user.user_preferences (
    user_id                 UUID PRIMARY KEY REFERENCES veritas_user.profiles(user_id) ON DELETE CASCADE,
    theme_mode              TEXT NOT NULL DEFAULT 'auto' CHECK (theme_mode IN ('light', 'dark', 'auto')),
    liturgical_adaptation   BOOLEAN NOT NULL DEFAULT true,
    font_scale              TEXT NOT NULL DEFAULT 'normal' CHECK (font_scale IN ('small', 'normal', 'large', 'xlarge')),
    reduced_motion          BOOLEAN NOT NULL DEFAULT false,
    store_reading_history   BOOLEAN NOT NULL DEFAULT true,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veritas_user.user_favorites (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES veritas_user.profiles(user_id) ON DELETE CASCADE,
    entity_type   TEXT NOT NULL CHECK (entity_type IN (
        'prayer', 'saint', 'document', 'curiosity', 'study',
        'subject', 'catechism', 'study_path', 'devotion'
    )),
    entity_code   TEXT NOT NULL,
    title_cache   TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, entity_type, entity_code)
);

CREATE TABLE IF NOT EXISTS veritas_user.reading_progress (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES veritas_user.profiles(user_id) ON DELETE CASCADE,
    document_code TEXT NOT NULL,
    current_page  INTEGER NOT NULL DEFAULT 1 CHECK (current_page >= 1),
    total_pages   INTEGER CHECK (total_pages IS NULL OR total_pages >= 1),
    bookmarks     INTEGER[] NOT NULL DEFAULT '{}',
    last_read_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, document_code)
);

CREATE TABLE IF NOT EXISTS veritas_user.study_progress (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES veritas_user.profiles(user_id) ON DELETE CASCADE,
    entity_type   TEXT NOT NULL CHECK (entity_type IN (
        'curiosity', 'study', 'daily_formation', 'subject', 'study_path_step'
    )),
    entity_code   TEXT NOT NULL,
    completed_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, entity_type, entity_code)
);

CREATE TABLE IF NOT EXISTS veritas_user.user_catechism_progress (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID NOT NULL REFERENCES veritas_user.profiles(user_id) ON DELETE CASCADE,
    plan_code      TEXT NOT NULL,
    start_date     DATE NOT NULL DEFAULT CURRENT_DATE,
    completed_days INTEGER[] NOT NULL DEFAULT '{}',
    is_paused      BOOLEAN NOT NULL DEFAULT false,
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, plan_code)
);

CREATE TABLE IF NOT EXISTS veritas_user.user_novena_progress (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID NOT NULL REFERENCES veritas_user.profiles(user_id) ON DELETE CASCADE,
    novena_code    TEXT NOT NULL,
    completed_days INTEGER[] NOT NULL DEFAULT '{}',
    started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, novena_code)
);

CREATE TABLE IF NOT EXISTS veritas_user.user_study_paths (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES veritas_user.profiles(user_id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    description TEXT,
    level       TEXT NOT NULL DEFAULT 'Iniciante' CHECK (level IN ('Iniciante', 'Intermediário', 'Avançado')),
    steps_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- NOTA ARQUITETURAL OBRIGATÓRIA — PRIVACIDADE DO EXAME DE CONSCIÊNCIA (CONFESSIO)
-- Intencionalmente NÃO existe qualquer tabela para armazenar respostas pessoais
-- do Exame de Consciência no banco de dados. Toda reflexão permanece efêmera
-- na memória do navegador durante a sessão, com limpeza imediata pelo usuário.
-- =============================================================================

-- Função segura para verificar papel administrativo sem recursão RLS
CREATE OR REPLACE FUNCTION veritas_user.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = veritas_user, public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM veritas_user.profiles
        WHERE user_id = auth.uid()
          AND role = 'admin'
    );
$$;

-- Trigger anti-escalonamento de privilégios: usuário comum jamais altera o próprio campo role
CREATE OR REPLACE FUNCTION veritas_user.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = veritas_user, public
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role
       AND auth.uid() IS NOT NULL
       AND current_user NOT IN ('postgres', 'supabase_admin', 'service_role')
       AND NOT veritas_user.is_admin() THEN
        RAISE EXCEPTION 'Operação não autorizada: apenas administradores podem alterar papéis.';
    END IF;
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON veritas_user.profiles;
CREATE TRIGGER trg_prevent_role_escalation
    BEFORE UPDATE ON veritas_user.profiles
    FOR EACH ROW
    EXECUTE FUNCTION veritas_user.prevent_role_escalation();

-- Criação automática de perfil e preferências ao cadastrar no Supabase Auth
CREATE OR REPLACE FUNCTION veritas_user.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = veritas_user, public
AS $$
BEGIN
    INSERT INTO veritas_user.profiles (user_id, display_name)
    VALUES (
        NEW.id,
        coalesce(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1), 'Peregrino')
    )
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO veritas_user.user_preferences (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION veritas_user.handle_new_user();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) — TABELAS PESSOAIS (ISOLAMENTO ABSOLUTO POR CONTA)
-- =============================================================================

ALTER TABLE veritas_user.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_user.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_user.user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_user.reading_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_user.study_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_user.user_catechism_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_user.user_novena_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_user.user_study_paths ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_own_select" ON veritas_user.profiles;
CREATE POLICY "profiles_own_select" ON veritas_user.profiles
    FOR SELECT USING (auth.uid() = user_id OR veritas_user.is_admin());
DROP POLICY IF EXISTS "profiles_own_update" ON veritas_user.profiles;
CREATE POLICY "profiles_own_update" ON veritas_user.profiles
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "preferences_own_all" ON veritas_user.user_preferences;
CREATE POLICY "preferences_own_all" ON veritas_user.user_preferences
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_own_all" ON veritas_user.user_favorites;
CREATE POLICY "favorites_own_all" ON veritas_user.user_favorites
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "reading_progress_own_all" ON veritas_user.reading_progress;
CREATE POLICY "reading_progress_own_all" ON veritas_user.reading_progress
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "study_progress_own_all" ON veritas_user.study_progress;
CREATE POLICY "study_progress_own_all" ON veritas_user.study_progress
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "catechism_progress_own_all" ON veritas_user.user_catechism_progress;
CREATE POLICY "catechism_progress_own_all" ON veritas_user.user_catechism_progress
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "novena_progress_own_all" ON veritas_user.user_novena_progress;
CREATE POLICY "novena_progress_own_all" ON veritas_user.user_novena_progress
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_study_paths_own_all" ON veritas_user.user_study_paths;
CREATE POLICY "user_study_paths_own_all" ON veritas_user.user_study_paths
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) — BASE DE CONHECIMENTO (LEITURA PUBLICADA / ESCRITA ADMIN)
-- =============================================================================

ALTER TABLE veritas_knowledge.authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.document_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.knowledge_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.knowledge_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.document_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.external_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.source_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.saints ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.catechisms ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.catechism_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.catechism_comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.catechism_reading_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.catechism_reading_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.prayers ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.devotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.novenas ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.novena_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.rosary_mysteries ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.curiosities ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.studies_and_meditations ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.daily_formations ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.publication_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.apologetics_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.study_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.liturgical_celebrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.content_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE veritas_knowledge.avatars ENABLE ROW LEVEL SECURITY;

-- Tabelas com editorial_status
DROP POLICY IF EXISTS "public_read_published_documents" ON veritas_knowledge.documents;
CREATE POLICY "public_read_published_documents" ON veritas_knowledge.documents
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_documents" ON veritas_knowledge.documents;
CREATE POLICY "admin_manage_documents" ON veritas_knowledge.documents
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_subjects" ON veritas_knowledge.knowledge_subjects;
CREATE POLICY "public_read_published_subjects" ON veritas_knowledge.knowledge_subjects
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_subjects" ON veritas_knowledge.knowledge_subjects;
CREATE POLICY "admin_manage_subjects" ON veritas_knowledge.knowledge_subjects
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_curiosities" ON veritas_knowledge.curiosities;
CREATE POLICY "public_read_published_curiosities" ON veritas_knowledge.curiosities
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_curiosities" ON veritas_knowledge.curiosities;
CREATE POLICY "admin_manage_curiosities" ON veritas_knowledge.curiosities
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_studies" ON veritas_knowledge.studies_and_meditations;
CREATE POLICY "public_read_published_studies" ON veritas_knowledge.studies_and_meditations
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_studies" ON veritas_knowledge.studies_and_meditations;
CREATE POLICY "admin_manage_studies" ON veritas_knowledge.studies_and_meditations
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_daily_formations" ON veritas_knowledge.daily_formations;
CREATE POLICY "public_read_published_daily_formations" ON veritas_knowledge.daily_formations
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_daily_formations" ON veritas_knowledge.daily_formations;
CREATE POLICY "admin_manage_daily_formations" ON veritas_knowledge.daily_formations
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_prayers" ON veritas_knowledge.prayers;
CREATE POLICY "public_read_published_prayers" ON veritas_knowledge.prayers
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_prayers" ON veritas_knowledge.prayers;
CREATE POLICY "admin_manage_prayers" ON veritas_knowledge.prayers
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_devotions" ON veritas_knowledge.devotions;
CREATE POLICY "public_read_published_devotions" ON veritas_knowledge.devotions
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_devotions" ON veritas_knowledge.devotions;
CREATE POLICY "admin_manage_devotions" ON veritas_knowledge.devotions
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_novenas" ON veritas_knowledge.novenas;
CREATE POLICY "public_read_published_novenas" ON veritas_knowledge.novenas
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_novenas" ON veritas_knowledge.novenas;
CREATE POLICY "admin_manage_novenas" ON veritas_knowledge.novenas
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_saints" ON veritas_knowledge.saints;
CREATE POLICY "public_read_published_saints" ON veritas_knowledge.saints
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_saints" ON veritas_knowledge.saints;
CREATE POLICY "admin_manage_saints" ON veritas_knowledge.saints
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_catechisms" ON veritas_knowledge.catechisms;
CREATE POLICY "public_read_published_catechisms" ON veritas_knowledge.catechisms
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_catechisms" ON veritas_knowledge.catechisms;
CREATE POLICY "admin_manage_catechisms" ON veritas_knowledge.catechisms
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_catechism_comparisons" ON veritas_knowledge.catechism_comparisons;
CREATE POLICY "public_read_published_catechism_comparisons" ON veritas_knowledge.catechism_comparisons
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_catechism_comparisons" ON veritas_knowledge.catechism_comparisons;
CREATE POLICY "admin_manage_catechism_comparisons" ON veritas_knowledge.catechism_comparisons
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_apologetics" ON veritas_knowledge.apologetics_articles;
CREATE POLICY "public_read_published_apologetics" ON veritas_knowledge.apologetics_articles
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_apologetics" ON veritas_knowledge.apologetics_articles;
CREATE POLICY "admin_manage_apologetics" ON veritas_knowledge.apologetics_articles
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_published_study_paths" ON veritas_knowledge.study_paths;
CREATE POLICY "public_read_published_study_paths" ON veritas_knowledge.study_paths
    FOR SELECT USING (editorial_status = 'published' OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_study_paths" ON veritas_knowledge.study_paths;
CREATE POLICY "admin_manage_study_paths" ON veritas_knowledge.study_paths
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

DROP POLICY IF EXISTS "public_read_active_avatars" ON veritas_knowledge.avatars;
CREATE POLICY "public_read_active_avatars" ON veritas_knowledge.avatars
    FOR SELECT USING (is_active = true OR veritas_user.is_admin());
DROP POLICY IF EXISTS "admin_manage_avatars" ON veritas_knowledge.avatars;
CREATE POLICY "admin_manage_avatars" ON veritas_knowledge.avatars
    FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin());

-- Tabelas auxiliares/estruturais de leitura pública e escrita restrita a admins
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'authors',
        'document_editions',
        'knowledge_branches',
        'document_topics',
        'external_sources',
        'source_references',
        'catechism_sections',
        'catechism_reading_plans',
        'catechism_reading_days',
        'novena_days',
        'rosary_mysteries',
        'publication_schedule',
        'liturgical_celebrations',
        'content_relationships'
    ]
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "public_read_%s" ON veritas_knowledge.%I', tbl, tbl);
        EXECUTE format('CREATE POLICY "public_read_%s" ON veritas_knowledge.%I FOR SELECT USING (true)', tbl, tbl);
        EXECUTE format('DROP POLICY IF EXISTS "admin_manage_%s" ON veritas_knowledge.%I', tbl, tbl);
        EXECUTE format('CREATE POLICY "admin_manage_%s" ON veritas_knowledge.%I FOR ALL USING (veritas_user.is_admin()) WITH CHECK (veritas_user.is_admin())', tbl, tbl);
    END LOOP;
END $$;

-- =============================================================================
-- PERMISSÕES (GRANTS) PARA A API DO SUPABASE (PostgREST)
-- Lembrete: em Project Settings -> Data API -> Exposed schemas, adicione:
--   veritas_knowledge, veritas_user
-- =============================================================================

GRANT USAGE ON SCHEMA veritas_knowledge TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA veritas_user TO authenticated, service_role;

GRANT SELECT ON ALL TABLES IN SCHEMA veritas_knowledge TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA veritas_knowledge TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA veritas_knowledge TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA veritas_knowledge TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA veritas_user TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA veritas_user TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA veritas_user TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION veritas_user.is_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION veritas_knowledge.immutable_text_array_to_string(TEXT[], TEXT) TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA veritas_knowledge
    GRANT SELECT ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA veritas_knowledge
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA veritas_knowledge
    GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA veritas_user
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA veritas_user
    GRANT ALL ON TABLES TO service_role;
