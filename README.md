<img src="assets/icon.svg" width="64" height="64" alt="FormBriefly">

# FormBriefly

One prompt. Client-ready questionnaires.

Generate tailored client questionnaires with AI, share a link, and collect answers without manually building a form.

## Product docs

- [MVP scope](docs/FormBriefly_MVP.md)
- [PRD](docs/FormBriefly_PRD.md)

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
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) |
