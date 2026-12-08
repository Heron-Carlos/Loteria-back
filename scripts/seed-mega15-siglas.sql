-- Seed Mega15 siglas for existing partners.
-- Mega15 uses the SAME sigla as Mega (e.g. JE, not JE15).

-- Insert Mega15 for partners that have Mega and still lack Mega15
INSERT INTO partner_siglas (id, partner_id, game_type, sigla, created_at, updated_at, deleted_at)
SELECT
  gen_random_uuid(),
  ps.partner_id,
  'Mega15',
  ps.sigla,
  NOW(),
  NOW(),
  NULL
FROM partner_siglas ps
WHERE ps.game_type = 'Mega'
  AND ps.deleted_at IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM partner_siglas existing
    WHERE existing.partner_id = ps.partner_id
      AND existing.game_type = 'Mega15'
      AND existing.deleted_at IS NULL
  );

-- Align existing Mega15 siglas with Mega (fixes JE15 -> JE, etc.)
UPDATE partner_siglas AS mega15
SET
  sigla = mega.sigla,
  updated_at = NOW()
FROM partner_siglas AS mega
WHERE mega15.partner_id = mega.partner_id
  AND mega15.game_type = 'Mega15'
  AND mega.game_type = 'Mega'
  AND mega15.deleted_at IS NULL
  AND mega.deleted_at IS NULL
  AND mega15.sigla IS DISTINCT FROM mega.sigla;

-- Review:
-- SELECT partner_id, game_type, sigla FROM partner_siglas WHERE game_type IN ('Mega', 'Mega15') AND deleted_at IS NULL ORDER BY partner_id, game_type;
