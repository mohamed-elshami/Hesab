import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env';
import { globalErrorHandler } from './middlewares/globalErrorHandler';
import authRoutes from './modules/auth/auth.routes';
import billRoutes from './modules/bills/bill.routes';
import userRoutes from './modules/users/user.routes';
import { sendError, sendSuccess } from './utils/apiResponse';

const app = express();

const allowedOrigins = env.CORS_ORIGIN.split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0 && origin !== '*');

if (env.CORS_ORIGIN.split(',').some((origin) => origin.trim() === '*')) {
  console.warn(
    '[hesab] CORS_ORIGIN=* is ignored because credentialed cookies require explicit origins.'
  );
}

// Required so Secure cookies and protocol detection work behind Vercel / reverse proxies.
if (env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)) {
  app.set('trust proxy', 1);
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      data: null,
      message: 'Too many authentication attempts, please try again later.',
      errors: [],
    });
  },
});

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (no Origin) and explicitly configured frontends only.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

function healthHandler(_req: Request, res: Response): void {
  sendSuccess(res, {
    statusCode: 200,
    data: { status: 'ok', timestamp: new Date().toISOString() },
    message: 'Hesab API is healthy',
  });
}

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bills', billRoutes);

app.use((_req: Request, res: Response) => {
  sendError(res, 404, 'Route not found');
});

app.use(globalErrorHandler);

export default app;
export { app };
