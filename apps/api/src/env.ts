import { config } from 'dotenv';
import * as path from 'path';
import { existsSync } from 'fs';

// Load .env before any module that uses process.env (e.g. PrismaService).
// Try multiple paths: cwd when run from monorepo root, then api root relative to this file.
const possiblePaths = [
  path.join(process.cwd(), 'apps/api/.env'),
  path.join(process.cwd(), '.env'),
  path.resolve(__dirname, '..', '.env'),
];

for (const envPath of possiblePaths) {
  if (existsSync(envPath)) {
    config({ path: envPath });
    break;
  }
}
