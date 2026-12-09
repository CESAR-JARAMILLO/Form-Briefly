<img src="assets/icon.svg" width="64" height="64" alt="FormBriefly">

# FormBriefly

One prompt. Client-ready questionnaires.

Generate tailored client questionnaires with AI, share a link, and collect answers without manually building a form.

## Product docs

- [MVP scope](docs/FormBriefly_MVP.md)
- [MVP scope V1.1](docs/FormBriefly_MVP_V_1.1.md)
- [PRD](docs/FormBriefly_PRD.md)
- [PRD V1.1](docs/FormBriefly_PRD_V_1.1.md)

## Stack

| Layer | Choice |
|---|---|
| App | Next.js (App Router) + TypeScript |
| UI | React + Tailwind CSS (+ shadcn/ui next) |
| AI | OpenAI via Vercel AI SDK |
| Forms | React Hook Form + Zod |
| Data / Auth | Supabase (PostgreSQL + Auth) |
| Email | Resend |
| Hosting | Vercel |
| Tests | Vitest + Playwright |

## Getting started

```bash
cp .env.example .env.local
npm install --legacy-peer-deps
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Supabase

1. Create a Supabase project.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.
3. Apply the schema: run [`supabase/migrations/20261208000000_init.sql`](supabase/migrations/20261208000000_init.sql) in the SQL editor (or via the Supabase CLI).
4. In Auth settings, add redirect URLs for `/auth/callback` and `/update-password`.

Server-only secrets (`SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`, `RESEND_*`) must never use the `NEXT_PUBLIC_` prefix.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) |
