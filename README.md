# Almaram — Your Career Destination

Almaram is a bilingual (Arabic / English) career platform. Users upload a PDF resume, Almaram parses it, searches real job listings that fit their experience, scores each match, and generates a tailored resume and application kit per job. Pro subscribers get a daily email digest of new matches.

Built with Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4 and shadcn/ui, with Firebase for auth and data.

## Getting Started

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm run start
```

The app builds and runs with no environment variables: pages load, and features whose keys are missing stay disabled (`GET /api/config` reports what is configured). Add a `.env.local` to turn features on (see below).

## Scripts

| Script | What it does |
|--------|--------------|
| `npm run dev` | Dev server on port 3000 |
| `npm run dev:clean` | Kill stale Next processes, clear `.next/dev`, start dev |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run site` | Build, then start |
| `npm run lint` | ESLint |
| `npm run setup:n8n` | Connect the site to a local n8n instance (`scripts/setup-site-connection.sh`) |
| `npm run stop:n8n` | Stop that connection |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Sign in (Firebase Auth) |
| `/upload` | Upload a PDF resume |
| `/onboarding/analysis` | Resume analysis results |
| `/onboarding/location` | Preferred locations |
| `/onboarding/search` | Job search preferences |
| `/jobs` | Matched jobs |
| `/jobs/[id]` | Job details and match score |
| `/jobs/[id]/resume` | Tailored resume for the job |
| `/jobs/[id]/apply` | Application kit |
| `/pricing` | Plans and checkout (`/pricing/pay`, `/pricing/callback`) |
| `/profile` | Editable user profile |

## API Routes

| Route | Purpose |
|-------|---------|
| `/api/resume/parse` | Parse an uploaded PDF resume |
| `/api/jobs/search` | Search real job listings (Adzuna + public boards) |
| `/api/jobs/generate` | Generate tailored documents for a job (OpenAI) |
| `/api/pipeline/run` | Run the full fetch → filter → score → generate pipeline |
| `/api/applications`, `/api/applications/[id]`, `/api/applications/[id]/[file]` | Application history and generated files |
| `/api/applications/ingest` | Receive results pushed from n8n |
| `/api/profile`, `/api/user/profile` | Profile read/write |
| `/api/dashboard` | Dashboard stats |
| `/api/config` | Which integrations are configured |
| `/api/billing/tap/*` | Tap Payments checkout, verify, webhook |
| `/api/billing/moyasar/verify` | Moyasar payment verification |
| `/api/billing/checkout`, `/api/billing/webhook` | Stripe checkout and webhook |
| `/api/cron/digest` | Daily Pro digest email (Vercel cron, 08:00 UTC — see `vercel.json`) |

## Environment Variables

Put these in `.env.local` (git-ignored). Each group is optional; set only what you use.

**Firebase (client)**: defaults to the `almaram-2b443` project (see `src/lib/firebase/client.ts`); override with `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`

**Firebase (admin)**: `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`

**AI**: `OPENAI_API_KEY`, `OPENAI_MODEL`

**Job search**: `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`

**Email (SMTP)**: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

**Payments**
- Tap: `TAP_SECRET_KEY`, `TAP_MERCHANT_ID`, `TAP_PRO_AMOUNT`, `NEXT_PUBLIC_TAP_PRO_AMOUNT`
- Moyasar: `MOYASAR_SECRET_KEY`, `NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY`, `MOYASAR_PRO_AMOUNT_HALALAS`, `NEXT_PUBLIC_MOYASAR_PRO_AMOUNT_HALALAS`
- Stripe: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_PRO`

**App / cron**: `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`

**n8n**: `N8N_API_URL`, `N8N_API_KEY`, `N8N_APPLICATIONS_TABLE_ID`, `N8N_APPLICATIONS_WEBHOOK_URL`, `N8N_WEBHOOK_LOGIN`, `JOBPILOT_APP_URL`, `JOBPILOT_INGEST_SECRET`

## Firebase Setup

In the [Firebase console](https://console.firebase.google.com/) for `almaram-2b443`:

1. **Authentication → Sign-in method** → enable **Email/Password**.
2. **Firestore Database** → create the database, then paste `firestore.rules` into the **Rules** tab and publish.
3. **Authentication → Settings → Authorized domains** → add your Vercel domain.

## n8n Integration

Optional workflows live in [`n8n/`](n8n/README.md): a daily job agent (Adzuna, Greenhouse, Lever, Ashby, RSS), match scoring, resume/cover-letter PDFs, and a webhook for manual runs. Results can be pushed back to the site via `/api/applications/ingest`. See [`n8n/README.md`](n8n/README.md) and [`n8n/API-SETUP.md`](n8n/API-SETUP.md) for setup.

## Project Structure

```
src/
  app/            pages and API routes
  components/     UI (shadcn/ui), brand, career, forms, layout
  contexts/       auth and career state
  lib/
    career/       resume parser, job search, digest email
    pipeline/     fetch, filter, score, AI documents
    firebase/     client + admin
    tap/ moyasar/ stripe/   payment providers
    i18n/         Arabic and English strings
n8n/              n8n workflows and config
scripts/          n8n connection scripts
```

## Deployment

Designed for Vercel. `vercel.json` schedules the daily digest cron. Set the environment variables above in the Vercel project settings.
