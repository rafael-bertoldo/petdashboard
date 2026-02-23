import './env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as path from 'path';
import { config } from 'dotenv';

// Ensure env is loaded (env.ts runs first; this handles cwd when run from monorepo root)
if (!process.env.DATABASE_URL) {
  config({ path: path.resolve(process.cwd(), 'apps/api/.env') });
  config({ path: path.resolve(process.cwd(), '.env') });
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const allowedOrigins = process.env.WEB_ORIGIN
    ? process.env.WEB_ORIGIN.split(',').map((o) => o.trim())
    : ['http://localhost:3000', 'http://localhost:3002'];
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });
  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  console.log(`API running at http://localhost:${port}`);
}
bootstrap();
