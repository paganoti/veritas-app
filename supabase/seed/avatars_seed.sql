-- =============================================================================
-- VERITAS — Seed da Galeria de Avatares Católicos (14 emblemas autorais SVG)
-- =============================================================================

INSERT INTO veritas_knowledge.avatars (avatar_code, label, category, image_path, credit, sort_order)
VALUES
  ('AVT-01', 'Cristo Pantocrator (Chi-Rho)', 'Nosso Senhor', '/avatars/cristo-chi-rho.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 1),
  ('AVT-02', 'Nossa Senhora (Monograma Mariano)', 'Nossa Senhora', '/avatars/nossa-senhora.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 2),
  ('AVT-03', 'Medalha de São Bento', 'Santos', '/avatars/sao-bento.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 3),
  ('AVT-04', 'São Miguel Arcanjo', 'Anjos', '/avatars/sao-miguel.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 4),
  ('AVT-05', 'São José (Lírio e Esquadro)', 'Santos', '/avatars/sao-jose.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 5),
  ('AVT-06', 'Santo Agostinho (Coração Inflamado)', 'Doutores da Igreja', '/avatars/santo-agostinho.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 6),
  ('AVT-07', 'São Tomás de Aquino (Sol de Sabedoria)', 'Doutores da Igreja', '/avatars/sao-tomas.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 7),
  ('AVT-08', 'São Francisco de Assis (Cruz Tau)', 'Santos', '/avatars/sao-francisco.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 8),
  ('AVT-09', 'Santa Teresinha (Chuva de Rosas)', 'Doutores da Igreja', '/avatars/santa-teresinha.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 9),
  ('AVT-10', 'Santa Teresa de Ávila (Castelo Interior)', 'Doutores da Igreja', '/avatars/santa-teresa.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 10),
  ('AVT-11', 'São Padre Pio (Cruz e Oração)', 'Santos', '/avatars/padre-pio.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 11),
  ('AVT-12', 'Santíssima Eucaristia (Ostensório)', 'Sacramentos', '/avatars/eucaristia.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 12),
  ('AVT-13', 'Vitral Gótico (Arte Sacra)', 'Arte Sacra', '/avatars/arte-sacra.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 13),
  ('AVT-14', 'Chaves de São Pedro', 'Símbolos Católicos', '/avatars/chaves-pedro.svg', 'Emblema iconográfico original Veritas (domínio livre do projeto)', 14)
ON CONFLICT (avatar_code) DO UPDATE SET
  label = EXCLUDED.label,
  category = EXCLUDED.category,
  image_path = EXCLUDED.image_path,
  credit = EXCLUDED.credit,
  sort_order = EXCLUDED.sort_order;
