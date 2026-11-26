# Roomify — Kontrakan Herachan (Vercel + Supabase)

Web application for managing 15 rental units across **RT 015**, **RT 001**, and **RT 011**, built with **React + TypeScript + Vite + Tailwind CSS**, deployed on **Vercel**, and backed by **Supabase** (PostgreSQL, Row Level Security, Auth, and Storage).

> Note: The legacy PHP Native + MySQL version remains preserved in [`htdocs_roomify/`](./htdocs_roomify).

---

## Deployment Guide: Vercel + Supabase

### 1. Create a Supabase Project
1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** and execute [`supabase/schema.sql`](./supabase/schema.sql) to create tables (`units`, `profiles`, `payments`, `reports`, `inquiries`), RLS policies, and the private `payment-proofs` Storage bucket.
3. Execute [`supabase/seed.sql`](./supabase/seed.sql) to populate the 15 rental units, sample payments, reports, and inquiries.

### 2. Configure Environment Variables Locally & Seed Auth Users
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in your Supabase credentials from **Project Settings → API**:
   - `VITE_SUPABASE_URL` & `SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side only, never prefix with `VITE_`)
3. Install dependencies and run the auth user seeder (creates Herachan owner account + Budi & Siti tenant accounts in Supabase Auth and `public.profiles`):
   ```bash
   npm install
   npm run seed:users
   ```

Default seeded credentials (override via `SEED_OWNER_PASSWORD`, `SEED_TENANT_SITI_PASSWORD`, `SEED_TENANT_BUDI_PASSWORD` before running `seed:users`):
- **Owner (Herachan):** `genieherawati25@gmail.com` / `genieheracantik05`
- **Tenant 1 (Budi Santoso):** `budi@example.com` / `budi123`
- **Tenant 2 (Siti Rahmawati):** `siti@example.com` / `siti123`

> Change default passwords immediately after your first login in production.

### 3. Run Locally
```bash
npm run dev
```
> Note: `POST /api/create-tenant` is a Vercel Serverless Function. To test owner tenant-account creation locally, use `vercel dev`.

### 4. Deploy to Vercel
1. Push this repository to GitHub / GitLab / Bitbucket and import it into [Vercel](https://vercel.com/).
2. Vercel will auto-detect `vercel.json` (`vite` framework, output `dist`, SPA rewrites excluding `/api/*`).
3. Add these **Environment Variables** in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy!

### 5. Preventing Supabase Free-Tier Pauses
Supabase free projects pause after 7 days without database activity. You can schedule a lightweight weekly/daily ping (e.g., via cron-job.org or GitHub Actions) to:
```
GET https://<your-vercel-domain>/api/health
```
