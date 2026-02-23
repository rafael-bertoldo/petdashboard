# Pet Dashboard

Monorepo for pet business management: store, grooming, hotel, daycare, and clinic.

## Structure

- **`apps/api`** – NestJS backend + Prisma (PostgreSQL)
- **`apps/web`** – Next.js 14 frontend (App Router) + Tailwind

## Prerequisites

- Node.js 18+
- PostgreSQL (or use [Neon](https://neon.tech) / [Supabase](https://supabase.com) free tier)

## Setup

```bash
# From monorepo root
npm install

# API: configure DB and generate Prisma client
cd apps/api
cp .env.example .env
# Edit .env and set DATABASE_URL
npm run prisma:generate
npm run prisma:migrate
cd ../..

# Run API and Web
npm run dev:api   # terminal 1 – http://localhost:3001
npm run dev:web   # terminal 2 – http://localhost:3002
```

Or from root:

```bash
npm run dev
```

(runs `dev` in all workspaces that define the script)

## Scripts (root)

| Script         | Description           |
|----------------|-----------------------|
| `npm run dev`  | Run dev in all apps   |
| `npm run dev:api` | API only (NestJS)  |
| `npm run dev:web` | Web only (Next.js) |
| `npm run build`   | Build all apps     |

## Next steps

1. Set `DATABASE_URL` and `JWT_SECRET` in API `.env` and run migrations.
2. Create first super user (contractor): `cd apps/api && npm run prisma:seed` (default: admin@petdashboard.local / admin123).
3. Sign in at http://localhost:3002/login – only `super_admin` users can access **Admin** (HR & Employees).
4. CRUD for Customer and Pet in the Reception module.
