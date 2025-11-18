## Overview

Speqq is a Next.js + Prisma demo that showcases a workspace-style product requirements tool. The backend is powered by Prisma/Postgres, and authentication flows through NextAuth Credentials so we can demo multi-role access without custom infrastructure.

## Local Development

1. Copy environment variables:

   ```bash
   cp env.local.example .env.local
   ```

   Update `.env.local` with your Postgres connection string plus a `NEXTAUTH_SECRET` (use `openssl rand -hex 32`).

2. Install dependencies and generate the Prisma client:

   ```bash
   npm install
   npm run prisma:generate
   ```

3. Run pending migrations and seed the demo data:

   ```bash
   npm run prisma:migrate -- --name init
   npm run prisma:seed
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000). Choose a demo user to sign in (all accounts share the password `password`) and you’ll be redirected into the workspace shell.

## Authentication

- The root page (`/`) acts as the “user switcher.” Selecting a user calls `signIn("credentials")` with the shared demo password.
- Inside the workspace shell, the avatar menu’s log-out icon signs the user out via NextAuth and returns to the switcher.
- Server components and API routes use `auth()` from `@/lib/auth` plus Prisma workspace membership checks to enforce access.

## Seeding

`npm run prisma:seed` inserts:

- Four demo users (Justin, Aaron, Luke, Annelyse) with deterministic usernames and the shared password hash.
- Two workspaces plus workspace memberships that cover owner, editor, and viewer roles.
- Sample requirements tied to those users.

Update `prisma/seed.js` if you need additional demo entities, then re-run `npm run prisma:seed`.

## Useful Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Create a production build |
| `npm run prisma:generate` | Regenerate the Prisma client |
| `npm run prisma:migrate` | Run migrations against the local database |
| `npm run prisma:seed` | Seed the database with demo data |

## Deployment Notes

- Set `DATABASE_URL`, `NEXTAUTH_URL`, and `NEXTAUTH_SECRET` in your hosting provider.
- Run Prisma migrations as part of the deploy pipeline before starting the Next.js app.
- The demo password is intentionally simple—rotate secrets and enforce stronger policies before exposing the app to real users.
