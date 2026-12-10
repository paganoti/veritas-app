-- Metadados da coleção e armazenamento separado das imagens pessoais.
ALTER TABLE veritas_knowledge.avatars
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS thumbnails jsonb NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS saint_code text,
  ADD COLUMN IF NOT EXISTS search_keywords text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS avatars_slug_unique ON veritas_knowledge.avatars(slug);
CREATE INDEX IF NOT EXISTS avatars_saint_code_idx ON veritas_knowledge.avatars(saint_code)
  WHERE is_active;

-- O formulário de perfil continua atualizando o nome. A escolha do avatar usa
-- a função de perfil, que valida o catálogo e a propriedade da imagem.
REVOKE UPDATE ON veritas_user.profiles FROM authenticated;
GRANT UPDATE (display_name, preferred_rite, timezone) ON veritas_user.profiles TO authenticated;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('veritas-profile-avatars', 'veritas-profile-avatars', false, 2097152, ARRAY['image/webp']),
  ('veritas-official-avatars', 'veritas-official-avatars', true, 2097152, ARRAY['image/webp'])
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS veritas_profile_avatars_own ON storage.objects;
CREATE POLICY veritas_profile_avatars_own ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'veritas-profile-avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text)
  WITH CHECK (bucket_id = 'veritas-profile-avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

DROP POLICY IF EXISTS veritas_official_avatars_admin ON storage.objects;
CREATE POLICY veritas_official_avatars_admin ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'veritas-official-avatars' AND (SELECT veritas_user.is_admin()))
  WITH CHECK (bucket_id = 'veritas-official-avatars' AND (SELECT veritas_user.is_admin()));

CREATE OR REPLACE FUNCTION public.veritas_avatar_catalog(include_inactive boolean DEFAULT false)
RETURNS SETOF veritas_knowledge.avatars
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT a.* FROM veritas_knowledge.avatars a
  WHERE a.slug IS NOT NULL AND (a.is_active OR (include_inactive AND veritas_user.is_admin()))
  ORDER BY a.sort_order, a.label
$$;

CREATE OR REPLACE FUNCTION public.veritas_avatar_profile()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
 SELECT pg_catalog.jsonb_build_object(
   'display_name', p.display_name, 'role', p.role,
   'avatar_code', p.avatar_code, 'custom_avatar_path', p.custom_avatar_path
 )
 FROM veritas_user.profiles p WHERE p.user_id = auth.uid()
$$;

CREATE OR REPLACE FUNCTION public.veritas_save_avatar(p_code text, p_path text)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  previous_path text;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Autenticação necessária' USING ERRCODE = '42501'; END IF;
  IF p_code IS NOT NULL AND p_path IS NOT NULL THEN
    RAISE EXCEPTION 'Escolha um único tipo de avatar' USING ERRCODE = '22023';
  END IF;
  IF p_code IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM veritas_knowledge.avatars a WHERE a.avatar_code = p_code AND a.is_active
  ) THEN RAISE EXCEPTION 'Avatar indisponível' USING ERRCODE = '22023'; END IF;
  IF p_path IS NOT NULL AND (
    p_path !~ ('^' || uid::text || '/[0-9a-f-]{36}[.]webp$') OR NOT EXISTS (
      SELECT 1 FROM storage.objects WHERE bucket_id = 'veritas-profile-avatars' AND name = p_path
    )
  ) THEN RAISE EXCEPTION 'Imagem inválida' USING ERRCODE = '22023'; END IF;

  SELECT p.custom_avatar_path INTO previous_path FROM veritas_user.profiles p
    WHERE p.user_id = uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Perfil não encontrado' USING ERRCODE = 'P0002'; END IF;
  UPDATE veritas_user.profiles p
    SET avatar_code = CASE WHEN p_path IS NULL THEN p_code ELSE p.avatar_code END,
        custom_avatar_path = p_path, updated_at = pg_catalog.now()
    WHERE p.user_id = uid;
  RETURN previous_path;
END
$$;

CREATE OR REPLACE FUNCTION public.veritas_manage_avatar(p_avatar jsonb)
RETURNS veritas_knowledge.avatars
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  managed veritas_knowledge.avatars;
  code text := p_avatar->>'avatar_code';
  avatar_slug text := p_avatar->>'slug';
  avatar_path text := COALESCE(p_avatar->>'image_path', '');
  active boolean := COALESCE((p_avatar->>'is_active')::boolean, false);
BEGIN
  IF NOT veritas_user.is_admin() THEN RAISE EXCEPTION 'Acesso administrativo necessário' USING ERRCODE = '42501'; END IF;
  IF code IS NULL OR code !~ '^AVT-[0-9]{2,9}$' OR avatar_slug IS NULL OR
    avatar_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR
    (p_avatar->>'category') NOT IN ('jesus', 'nossa-senhora', 'santos', 'santas', 'arcanjos', 'simbolos') OR
    (active AND avatar_path = '') OR
    (avatar_path <> '' AND avatar_path !~ '^(/avatars/[a-z0-9/-]+[.]webp|storage:[a-z0-9-]+/[a-z0-9-]+/512[.]webp)$')
  THEN RAISE EXCEPTION 'Metadados de avatar inválidos' USING ERRCODE = '22023'; END IF;
  IF EXISTS (SELECT 1 FROM veritas_knowledge.avatars WHERE avatar_code = code AND slug IS NULL) THEN
    RAISE EXCEPTION 'Código reservado a um avatar anterior' USING ERRCODE = '22023';
  END IF;
  INSERT INTO veritas_knowledge.avatars (
    avatar_code, slug, label, category, description, image_path, thumbnails,
    saint_code, search_keywords, is_active, sort_order, credit
  ) VALUES (
    code, avatar_slug, p_avatar->>'label', p_avatar->>'category',
    COALESCE(p_avatar->>'description', ''), avatar_path, COALESCE(p_avatar->'thumbnails', '{}'),
    NULLIF(p_avatar->>'saint_code', ''),
    ARRAY(SELECT pg_catalog.jsonb_array_elements_text(COALESCE(p_avatar->'search_keywords', '[]'))),
    active, COALESCE((p_avatar->>'sort_order')::integer, 0), 'Coleção Veritas'
  )
  ON CONFLICT (avatar_code) DO UPDATE SET
    slug = EXCLUDED.slug, label = EXCLUDED.label, category = EXCLUDED.category,
    description = EXCLUDED.description, image_path = EXCLUDED.image_path,
    thumbnails = EXCLUDED.thumbnails, saint_code = EXCLUDED.saint_code,
    search_keywords = EXCLUDED.search_keywords, is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order, updated_at = pg_catalog.now()
  RETURNING * INTO managed;
  RETURN managed;
END
$$;

REVOKE ALL ON FUNCTION public.veritas_avatar_catalog(boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.veritas_avatar_profile() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.veritas_save_avatar(text,text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.veritas_manage_avatar(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.veritas_avatar_catalog(boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.veritas_avatar_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.veritas_save_avatar(text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.veritas_manage_avatar(jsonb) TO authenticated;

-- Os identificadores existem desde o início. A disponibilidade acompanha o arquivo aprovado.
INSERT INTO veritas_knowledge.avatars (avatar_code, slug, label, category, saint_code, search_keywords, image_path, is_active, sort_order, credit)
VALUES
  ('AVT-101', 'sagrado-coracao-de-jesus', 'Sagrado Coração de Jesus', 'jesus', NULL, '{}', '', false, 1, 'Coleção Veritas'),
  ('AVT-102', 'jesus-bom-pastor', 'Jesus Bom Pastor', 'jesus', NULL, '{}', '', false, 2, 'Coleção Veritas'),
  ('AVT-103', 'jesus-misericordioso', 'Jesus Misericordioso', 'jesus', NULL, '{}', '', false, 3, 'Coleção Veritas'),
  ('AVT-104', 'cristo-rei', 'Cristo Rei', 'jesus', NULL, '{}', '', false, 4, 'Coleção Veritas'),
  ('AVT-105', 'menino-jesus', 'Menino Jesus', 'jesus', NULL, '{}', '', false, 5, 'Coleção Veritas'),
  ('AVT-106', 'cristo-pantocrator', 'Jesus Cristo Pantocrator', 'jesus', NULL, '{}', '', false, 6, 'Coleção Veritas'),
  ('AVT-107', 'nossa-senhora-de-fatima', 'Nossa Senhora de Fátima', 'nossa-senhora', NULL, '{}', '', false, 7, 'Coleção Veritas'),
  ('AVT-108', 'nossa-senhora-de-lourdes', 'Nossa Senhora de Lourdes', 'nossa-senhora', NULL, '{}', '', false, 8, 'Coleção Veritas'),
  ('AVT-109', 'nossa-senhora-aparecida', 'Nossa Senhora Aparecida', 'nossa-senhora', NULL, '{}', '', false, 9, 'Coleção Veritas'),
  ('AVT-110', 'nossa-senhora-de-guadalupe', 'Nossa Senhora de Guadalupe', 'nossa-senhora', NULL, '{}', '', false, 10, 'Coleção Veritas'),
  ('AVT-111', 'nossa-senhora-das-gracas', 'Nossa Senhora das Graças', 'nossa-senhora', NULL, '{}', '', false, 11, 'Coleção Veritas'),
  ('AVT-112', 'nossa-senhora-do-carmo', 'Nossa Senhora do Carmo', 'nossa-senhora', NULL, '{}', '', false, 12, 'Coleção Veritas'),
  ('AVT-113', 'imaculado-coracao-de-maria', 'Imaculado Coração de Maria', 'nossa-senhora', NULL, '{}', '', false, 13, 'Coleção Veritas'),
  ('AVT-114', 'nossa-senhora-das-dores', 'Nossa Senhora das Dores', 'nossa-senhora', NULL, '{}', '', false, 14, 'Coleção Veritas'),
  ('AVT-115', 'sao-jose', 'São José', 'santos', 'SNT-002', '{}', '', false, 15, 'Coleção Veritas'),
  ('AVT-116', 'sao-bento', 'São Bento', 'santos', 'SNT-020', ARRAY['São Bento de Núrsia'], '', false, 16, 'Coleção Veritas'),
  ('AVT-117', 'santa-rita-de-cassia', 'Santa Rita de Cássia', 'santas', 'SNT-034', '{}', '', false, 17, 'Coleção Veritas'),
  ('AVT-118', 'sao-francisco-de-assis', 'São Francisco de Assis', 'santos', 'SNT-026', '{}', '', false, 18, 'Coleção Veritas'),
  ('AVT-119', 'santo-agostinho', 'Santo Agostinho', 'santos', 'SNT-018', '{}', '', false, 19, 'Coleção Veritas'),
  ('AVT-120', 'sao-tomas-de-aquino', 'São Tomás de Aquino', 'santos', 'SNT-030', '{}', '', false, 20, 'Coleção Veritas'),
  ('AVT-121', 'sao-padre-pio', 'São Padre Pio', 'santos', 'SNT-062', ARRAY['São Pio de Pietrelcina'], '', false, 21, 'Coleção Veritas'),
  ('AVT-122', 'santa-teresinha-do-menino-jesus', 'Santa Teresinha do Menino Jesus', 'santas', 'SNT-059', '{}', '', false, 22, 'Coleção Veritas'),
  ('AVT-123', 'santa-teresa-de-avila', 'Santa Teresa de Ávila', 'santas', 'SNT-039', '{}', '', false, 23, 'Coleção Veritas'),
  ('AVT-124', 'santa-monica', 'Santa Mônica', 'santas', 'SNT-013', '{}', '', false, 24, 'Coleção Veritas'),
  ('AVT-125', 'sao-joao-paulo-ii', 'São João Paulo II', 'santos', 'SNT-067', '{}', '', false, 25, 'Coleção Veritas'),
  ('AVT-126', 'sao-luis-maria-grignion-de-montfort', 'São Luís Maria Grignion de Montfort', 'santos', 'SNT-046', '{}', '', false, 26, 'Coleção Veritas'),
  ('AVT-127', 'sao-cristovao', 'São Cristóvão', 'santos', NULL, '{}', '', false, 27, 'Coleção Veritas'),
  ('AVT-128', 'santa-cecilia', 'Santa Cecília', 'santas', NULL, '{}', '', false, 28, 'Coleção Veritas'),
  ('AVT-129', 'sao-domingos-de-gusmao', 'São Domingos de Gusmão', 'santos', 'SNT-025', '{}', '', false, 29, 'Coleção Veritas'),
  ('AVT-130', 'santo-antonio-de-padua', 'Santo Antônio de Pádua', 'santos', 'SNT-027', ARRAY['Santo Antônio de Lisboa'], '', false, 30, 'Coleção Veritas'),
  ('AVT-131', 'sao-joao-bosco', 'São João Bosco', 'santos', 'SNT-056', '{}', '', false, 31, 'Coleção Veritas'),
  ('AVT-132', 'santa-clara-de-assis', 'Santa Clara de Assis', 'santas', NULL, '{}', '', false, 32, 'Coleção Veritas'),
  ('AVT-133', 'sao-jeronimo', 'São Jerônimo', 'santos', 'SNT-017', '{}', '', false, 33, 'Coleção Veritas'),
  ('AVT-134', 'santo-inacio-de-loyola', 'Santo Inácio de Loyola', 'santos', 'SNT-036', '{}', '', false, 34, 'Coleção Veritas'),
  ('AVT-135', 'sao-francisco-xavier', 'São Francisco Xavier', 'santos', 'SNT-037', '{}', '', false, 35, 'Coleção Veritas'),
  ('AVT-136', 'sao-joao-maria-vianney', 'São João Maria Vianney', 'santos', 'SNT-052', '{}', '', false, 36, 'Coleção Veritas'),
  ('AVT-137', 'sao-joao-da-cruz', 'São João da Cruz', 'santos', 'SNT-041', '{}', '', false, 37, 'Coleção Veritas'),
  ('AVT-138', 'sao-maximiliano-maria-kolbe', 'São Maximiliano Maria Kolbe', 'santos', 'SNT-063', '{}', '', false, 38, 'Coleção Veritas'),
  ('AVT-139', 'sao-carlo-acutis', 'São Carlo Acutis', 'santos', NULL, '{}', '', false, 39, 'Coleção Veritas'),
  ('AVT-140', 'santa-faustina-kowalska', 'Santa Faustina Kowalska', 'santas', NULL, '{}', '', false, 40, 'Coleção Veritas'),
  ('AVT-141', 'santa-catarina-de-sena', 'Santa Catarina de Sena', 'santas', 'SNT-033', '{}', '', false, 41, 'Coleção Veritas'),
  ('AVT-142', 'sao-pedro-apostolo', 'São Pedro Apóstolo', 'santos', 'SNT-001', '{}', '', false, 42, 'Coleção Veritas'),
  ('AVT-143', 'sao-paulo-apostolo', 'São Paulo Apóstolo', 'santos', NULL, '{}', '', false, 43, 'Coleção Veritas'),
  ('AVT-144', 'sao-miguel-arcanjo', 'São Miguel Arcanjo', 'arcanjos', NULL, '{}', '', false, 44, 'Coleção Veritas'),
  ('AVT-145', 'sao-gabriel-arcanjo', 'São Gabriel Arcanjo', 'arcanjos', NULL, '{}', '', false, 45, 'Coleção Veritas'),
  ('AVT-146', 'sao-rafael-arcanjo', 'São Rafael Arcanjo', 'arcanjos', NULL, '{}', '', false, 46, 'Coleção Veritas'),
  ('AVT-147', 'santissimo-sacramento', 'Santíssimo Sacramento', 'simbolos', NULL, '{}', '', false, 47, 'Coleção Veritas'),
  ('AVT-148', 'espirito-santo', 'Espírito Santo', 'simbolos', NULL, '{}', '', false, 48, 'Coleção Veritas'),
  ('AVT-149', 'medalha-de-sao-bento', 'Medalha de São Bento', 'simbolos', NULL, '{}', '', false, 49, 'Coleção Veritas'),
  ('AVT-150', 'santo-rosario', 'Santo Rosário', 'simbolos', NULL, '{}', '', false, 50, 'Coleção Veritas')
ON CONFLICT (avatar_code) DO NOTHING;
