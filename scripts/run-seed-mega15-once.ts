import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

async function main(): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const before = await client.query(`
      SELECT partner_id, game_type, sigla
      FROM partner_siglas
      WHERE deleted_at IS NULL
      ORDER BY partner_id, game_type, sigla
    `);
    console.log('=== BEFORE (partner_siglas ativas) ===');
    console.table(before.rows);

    const eligible = await client.query(`
      SELECT ps.partner_id, ps.sigla AS mega_sigla, ps.sigla AS mega15_sigla
      FROM partner_siglas ps
      WHERE ps.game_type = 'Mega'
        AND ps.deleted_at IS NULL
        AND NOT EXISTS (
          SELECT 1 FROM partner_siglas existing
          WHERE existing.partner_id = ps.partner_id
            AND existing.game_type = 'Mega15'
            AND existing.deleted_at IS NULL
        )
    `);
    console.log('=== WILL INSERT (Mega15, same sigla as Mega) ===');
    console.table(eligible.rows);

    const insert = await client.query(`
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
        )
      RETURNING partner_id, game_type, sigla
    `);
    console.log('=== INSERTED ===');
    console.table(insert.rows);
    console.log('rows inserted:', insert.rowCount);

    const updated = await client.query(`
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
        AND mega15.sigla IS DISTINCT FROM mega.sigla
      RETURNING mega15.partner_id, mega15.game_type, mega15.sigla
    `);
    console.log('=== UPDATED (aligned with Mega) ===');
    console.table(updated.rows);

    const afterMega15 = await client.query(`
      SELECT partner_id, game_type, sigla
      FROM partner_siglas
      WHERE game_type = 'Mega15' AND deleted_at IS NULL
      ORDER BY partner_id, sigla
    `);
    console.log('=== ALL Mega15 AFTER ===');
    console.table(afterMega15.rows);

    await client.query('COMMIT');
    console.log('COMMIT OK — Mega15 siglas match Mega. Nothing deleted.');
  } catch (error) {
    await client.query('ROLLBACK');
    const message = error instanceof Error ? error.message : String(error);
    console.error('ROLLBACK:', message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
