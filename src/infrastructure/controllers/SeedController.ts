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

      const result = await connection.query(`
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
          )
        RETURNING partner_id, game_type, sigla
      `);

      const allMega15 = await connection.query(`
        SELECT partner_id, game_type, sigla
        FROM partner_siglas
        WHERE game_type = 'Mega15' AND deleted_at IS NULL
        ORDER BY partner_id, sigla
      `);

      res.json({
        message: 'Seed Mega15 concluído. Nenhuma linha existente foi apagada ou alterada.',
        insertedCount: result.rowCount ?? 0,
        inserted: result.rows,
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
