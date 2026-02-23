import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const datasourceUrl = process.env.DATABASE_URL;
if (!datasourceUrl) throw new Error('DATABASE_URL is required for seed');

const adapter = new PrismaPg({ connectionString: datasourceUrl });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = process.env.SEED_SUPER_ADMIN_EMAIL ?? 'admin@petdashboard.local';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Super admin already exists:', email);
    return;
  }
  const hashedPassword = await bcrypt.hash(
    process.env.SEED_SUPER_ADMIN_PASSWORD ?? 'admin123',
    10,
  );
  await prisma.user.create({
    data: {
      email,
      name: 'Super Admin',
      password: hashedPassword,
      role: 'super_admin',
      active: true,
    },
  });
  console.log('Created super admin:', email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
