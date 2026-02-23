import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as path from 'path';
import { existsSync } from 'fs';
import { PrismaPg } from '@prisma/adapter-pg';

// Ensure .env is loaded (in case env.ts did not run first in load order)
if (!process.env.DATABASE_URL) {
  const { config } = require('dotenv');
  const possiblePaths = [
    path.join(process.cwd(), 'apps/api/.env'),
    path.join(process.cwd(), '.env'),
    path.resolve(__dirname, '..', '..', '.env'),
  ];
  for (const p of possiblePaths) {
    if (existsSync(p)) {
      config({ path: p });
      break;
    }
  }
}

// Load generated client from package path (works with monorepo)
const clientPath = path.join(__dirname, '..', '..', '..', 'node_modules', '.prisma', 'client');
const { PrismaClient } = require(clientPath);

const connectionString = process.env.DATABASE_URL;
if (typeof connectionString !== 'string' || !connectionString.trim()) {
  throw new Error(
    'DATABASE_URL is not set or invalid. Create apps/api/.env with DATABASE_URL="postgresql://..."',
  );
}

const adapter = new PrismaPg({ connectionString });

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
