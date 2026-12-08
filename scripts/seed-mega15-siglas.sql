-- Seed Mega15 siglas for existing partners.
-- BEFORE RUNNING: replace REPLACE_MEGA15_SIGLA with the real sigla per partner.
-- Partners without a Mega15 sigla will not resolve on /:username/mega15 links.

-- Example (one partner):
-- INSERT INTO partner_siglas (id, partner_id, game_type, sigla, created_at, updated_at, deleted_at)
-- SELECT gen_random_uuid(), p.id, 'Mega15', 'REPLACE_MEGA15_SIGLA', NOW(), NOW(), NULL
-- FROM partners p
-- WHERE p.id = 'PARTNER_UUID_HERE'
--   AND NOT EXISTS (
--     SELECT 1 FROM partner_siglas ps
--     WHERE ps.partner_id = p.id
--       AND ps.game_type = 'Mega15'
--       AND ps.deleted_at IS NULL
--   );

-- Template: insert Mega15 for ALL partners that already have a Mega sigla,
-- using a placeholder that MUST be edited per partner (or update after insert).
INSERT INTO partner_siglas (id, partner_id, game_type, sigla, created_at, updated_at, deleted_at)
SELECT
  gen_random_uuid(),
  ps.partner_id,
  'Mega15',
  ps.sigla || '15',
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

-- Review and adjust siglas after insert:
-- SELECT partner_id, game_type, sigla FROM partner_siglas WHERE game_type = 'Mega15' AND deleted_at IS NULL;
