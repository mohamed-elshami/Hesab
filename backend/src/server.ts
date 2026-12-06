import { env } from './config/env';
import { prisma } from './config/prisma';
import app from './app';

/**
 * Local / traditional Node hosting entry (`npm run dev`, `npm start`).
 * On Vercel, `api/index.ts` exports `app` and this file is never executed.
 */
if (process.env.VERCEL) {
  // Safety: never call listen inside a Vercel serverless runtime.
} else {
  const server = app.listen(env.PORT, () => {
    console.log(
      `Hesab backend listening on port ${env.PORT} (${env.NODE_ENV})`,
    );
  });

  async function shutdown(signal: string): Promise<void> {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
    server.closeAllConnections();
  }

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}