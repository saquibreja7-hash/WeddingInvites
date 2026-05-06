# AGENTS.md

Operational guide for Codex and other AI agents working on **ShaadiInvite** - a mobile-first digital wedding invitation SaaS for Indian users.

> Product spec lives in [PRD.md](PRD.md). This file is for *how we build*, not *what we build*. Read PRD.md for features, schema, pricing, and roadmap.

---

## Project Snapshot

- **Stack:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Backend:** Supabase (Postgres + Auth + Storage + Edge Functions), region `ap-south-1` (Mumbai)
- **Hosting:** Vercel (Edge runtime where possible)
- **Payments:** Razorpay (UPI / cards / netbanking / wallets)
- **Media:** Cloudinary for transforms; Supabase Storage as origin
- **AI:** Anthropic Claude API (Haiku 4.5 for cost; Sonnet 4.6 for quality)
- **Messaging:** Interakt (WhatsApp), MSG91 (SMS/OTP)
- **Analytics:** PostHog + GA4; Sentry for errors
- **i18n:** `next-intl`, locales `en` + `hi`

---

## Folder Structure (target)

```text
/
|-- app/                        # Next.js App Router
|   |-- (marketing)/            # Public landing, pricing, blog
|   |-- (dashboard)/            # Authenticated host dashboard
|   |-- invite/[slug]/          # Public wedding invite page (ISR)
|   |-- api/                    # Route handlers
|   |   |-- invite/[slug]/
|   |   |-- weddings/
|   |   |-- payments/
|   |   `-- ai/
|   `-- layout.tsx
|-- components/
|   |-- ui/                     # shadcn primitives
|   |-- invite/                 # Invite-page components (theme-aware)
|   |-- dashboard/              # Host dashboard widgets
|   `-- shared/
|-- lib/
|   |-- supabase/               # Client + server + admin clients
|   |-- razorpay/               # Order create + signature verify
|   |-- claude/                 # AI story generator
|   |-- cloudinary/
|   |-- whatsapp/               # Interakt wrapper
|   `-- utils/
|-- locales/
|   |-- en.json
|   `-- hi.json
|-- supabase/
|   |-- migrations/             # SQL migrations (source of truth)
|   |-- functions/              # Edge Functions
|   `-- seed.sql
|-- types/                      # Shared TS types (DB types generated)
|-- public/
`-- tests/
```

**Rules:**
- DB types are **generated** from Supabase, never hand-written. Run `pnpm db:types` after every migration.
- Server-only code (service-role key, Razorpay secret, Claude key) lives in `lib/*/server.ts`. Never import these from client components.
- shadcn components stay in `components/ui/`. Do not fork them - wrap them in `components/shared/` if you need variants.

---

## Common Commands

```bash
pnpm dev                # Next dev server on :3000
pnpm build              # Production build
pnpm lint               # ESLint
pnpm typecheck          # tsc --noEmit
pnpm test               # Vitest
pnpm db:types           # Generate types/database.ts from Supabase
pnpm db:migrate         # Apply migrations to local Supabase
pnpm db:reset           # Wipe local DB + reapply migrations + seed
supabase functions serve  # Run Edge Functions locally
```

Always run `pnpm typecheck && pnpm lint` before declaring a task complete.

---

## Environment Variables

Required in `.env.local` (and Vercel for prod). **Never commit** these.

```text
# Public (client-safe)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
NEXT_PUBLIC_POSTHOG_KEY=

# Server-only
SUPABASE_SERVICE_ROLE_KEY=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
ANTHROPIC_API_KEY=
INTERAKT_API_KEY=
MSG91_AUTH_KEY=
CLOUDINARY_API_SECRET=
SENTRY_AUTH_TOKEN=
```

**Never hardcode keys.** If you find one in code, treat it as a leak - flag it, do not just refactor.

---

## Backend Logic Rules

### Supabase
- **Always enable RLS** on every new table. A missing policy = a security bug, not a TODO.
- Server-side mutations from API routes use the **anon client + user JWT**, not the service-role key. Service role is for cron jobs, webhooks, and admin scripts only.
- Migrations are **append-only and reviewed**. Never edit a committed migration - write a new one.
- Use Postgres `enum` types (defined in PRD section 10) - do not use `text` with CHECK constraints.

### API Routes
- All POST/PATCH/DELETE handlers must:
  1. Validate input with **Zod**.
  2. Authenticate via Supabase session (except public RSVP endpoint).
  3. Return typed responses; no `any`.
- Use **Next.js Route Handlers** (`app/api/*/route.ts`), not the legacy `pages/api`.
- Public invite pages use **ISR with on-demand revalidation** triggered when host edits the wedding.

### Razorpay
- **Never trust client-side payment success.** Always verify the signature server-side using `RAZORPAY_KEY_SECRET`.
- Handle the `payment.captured` webhook idempotently (use `razorpay_payment_id` as the dedup key in `payments` table).
- 7-day refund window - refunds go through Razorpay API, not by deleting `payments` rows.

### RSVP Flow
- One RSVP per `(wedding_id, guest_phone)` - enforced by UNIQUE constraint.
- Submitting an RSVP for an existing phone = update, not insert. Surface this clearly in the UI ("We've updated your response").
- Phone numbers stored in **E.164 format**. Use `libphonenumber-js` to normalize Indian numbers (`+91` prefix).

### Claude API
- AI story generation: cache results by `(input_hash, model)` - wedding stories are regenerated rarely.
- Always pass `cache_control: { type: "ephemeral" }` on the system prompt for prompt caching.
- Prefer **Haiku 4.5** (`claude-haiku-4-5-20251001`) for story/message generation; **Sonnet 4.6** only for theme customization or complex multi-event content.

### Images
- Upload to Supabase Storage, return public URL, then transform via Cloudinary on the fly.
- Strip EXIF data on upload (privacy).
- Cover images: max 10MB input, output to WebP < 200KB at 1600px wide.

### WhatsApp / SMS
- Notifications are **opt-in** at signup (DPDP Act). Default OFF.
- Rate-limit guest reminders: max 1 reminder per guest per event.
- Always include sender identity ("From ShaadiInvite for Priya & Rohan's Wedding").

---

## Frontend Rules

- **Mobile-first.** Design at 375px width first, then scale up.
- Server Components by default; `"use client"` only when you need state, effects, or browser APIs.
- All user-facing strings go through `next-intl` - never inline English text.
- Loading states: **skeletons**, not spinners, on the invite page.
- Use `next/image` with Cloudinary loader. No raw `<img>` tags.
- Tap targets minimum 48x48 dp.

---

## Indian Context (do not forget)

- **Family hierarchy on invites**: parent/host names render *above* couple names. This is a hard cultural requirement, not an A/B test.
- Currency: INR symbol, Indian numbering (`1,00,000` not `100,000`).
- Date display: `DD MMM YYYY` (e.g. `15 Nov 2026`) - never `MM/DD/YYYY`.
- Hindi text uses **Devanagari** with the `Tiro Devanagari Hindi` font. Always test rendering - Latin-only fonts will substitute and look wrong.
- Phone validation: accept Indian mobiles only at MVP (10 digits, starting 6/7/8/9).

---

## Security Defaults

- HTTPS only; HSTS in `next.config.js`.
- Rate limit public endpoints with **Upstash Redis** (5 RSVPs/IP/min, 60 API calls/user/min).
- CSP headers configured to allow Cloudinary, Supabase, Razorpay, PostHog only.
- DPDP Act compliance: explicit consent checkboxes, data export endpoint, deletion within 30 days of request.
- Never log PII (phone, email, name) at INFO level. DEBUG only, scrubbed in prod.

---

## Things to NEVER Do

- Use `WidthType.PERCENTAGE` in any tooling that emits Office docs (breaks in Google Docs).
- Bypass RLS by using service-role key in user-facing code paths.
- Hardcode `localhost:3000` - always use `NEXT_PUBLIC_SITE_URL`.
- Commit `.env*` files (already in `.gitignore`, but double-check).
- Auto-play music or video on the invite page.
- Charge users in a currency other than INR at MVP.
- Send WhatsApp/SMS without explicit opt-in.
- Trust `payment_id` from the client without server-side signature verification.
- Create features beyond what the PRD scopes for the current phase.

---

## Workflow Conventions

- **Branching:** `main` is deployable. Feature branches: `feat/<short-name>`. Bug fixes: `fix/<short-name>`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).
- **PRs:** Must pass `typecheck`, `lint`, `test`. Include screenshot for any UI change.
- **Migrations:** New SQL file per change. Never edit committed migrations.

---

## Open Questions (track here, not in code)

- Razorpay subscriptions vs. one-time payments - pricing test pending soft launch
- WhatsApp Business: Interakt vs. direct Meta API
- AI cost ceiling per user - set monthly cap once we see real usage

---

## When in Doubt

- Check the PRD first - most product questions are answered there.
- For new patterns, propose in chat before scaffolding folders/files.
- For anything touching auth, payments, or RLS - confirm with user before pushing.
