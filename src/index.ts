import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler } from './infrastructure/middleware/error-handler.middleware';
import { betsRouter } from './infrastructure/routes/bets.routes';
import { authRouter } from './infrastructure/routes/auth.routes';
import { partnerPaymentInfoRouter } from './infrastructure/routes/partner-payment-info.routes';

dotenv.config();

const createApp = (): express.Application => {
  const app = express();

  // Handler de OPTIONS PRIMEIRO - antes de qualquer middleware
  app.options('*', (_req, res) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept, x-seed-secret');
    res.sendStatus(204);
  });

  // Configurar CORS para aceitar requisições de qualquer origem
  app.use(
    cors({
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'x-seed-secret'],
      credentials: false,
      preflightContinue: false,
      optionsSuccessStatus: 204,
    })
  );
  
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Rota de health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', message: 'Backend is running' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/bets', betsRouter);
  app.use('/api/partner-payment-info', partnerPaymentInfoRouter);

  app.use(errorHandler);

  return app;
};

const startServer = (): void => {
  const app = createApp();
  const port = process.env.PORT || 3000;

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

// Exportar o app para a Vercel
export const app = createApp();

// Iniciar o servidor apenas se não estiver em ambiente serverless
if (process.env.VERCEL !== '1') {
  startServer();
}

