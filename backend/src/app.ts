import cors from 'cors';
import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { userRouter } from './modules/users/user.routes.js';
import { sendSuccess } from './utils/apiResponse.js';

export function createApp(): Application {
  const app = express();

  app.use(helmet());

  const corsOrigin =
    env.CORS_ORIGIN === '*'
      ? true
      : env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '10kb' }));

  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  app.get('/health', (_req: Request, res: Response) => {
    const dbStates: Record<number, string> = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    sendSuccess(res, 200, 'Service is healthy', {
      status: 'ok',
      environment: env.NODE_ENV,
      database: dbStates[mongoose.connection.readyState] ?? 'unknown',
      uptimeSeconds: Math.floor(process.uptime()),
    });
  });

  app.use('/api/v1/users', userRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
