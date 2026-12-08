import { Request, Response } from 'express';
import { getDatabaseConnection } from '../database/connection';

export class SeedController {
  seedMega15Siglas = async (req: Request, res: Response): Promise<void> => {
    const secret = req.headers['x-seed-secret'];

    if (!process.env.JWT_SECRET || secret !== process.env.JWT_SECRET) {
      res.status(403).json({ message: 'Acesso negado.' });
      return;
    }

    try {
      const connection = getDatabaseConnection();

      // Mega15 uses the same sigla as Mega (e.g. JE, not JE15).
      const insert = await connection.query(`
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

      const updated = await connection.query(`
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

      const allMega15 = await connection.query(`
        SELECT partner_id, game_type, sigla
        FROM partner_siglas
        WHERE game_type = 'Mega15' AND deleted_at IS NULL
        ORDER BY partner_id, sigla
      `);

      res.json({
        message: 'Seed Mega15 concluído. Siglas alinhadas com a Mega. Nada foi apagado.',
        insertedCount: insert.rowCount ?? 0,
        inserted: insert.rows,
        updatedCount: updated.rowCount ?? 0,
        updated: updated.rows,
        allMega15: allMega15.rows,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      res.status(500).json({
        message: 'Erro ao executar seed Mega15.',
        error: errorMessage,
      });
    }
  };
}
