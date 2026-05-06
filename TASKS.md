# ShaadiInvite — Build TODO

A linear, blindly-followable build plan. Check items off in order. Each phase has a clear "done when" gate before moving on.

> Reference docs: [PRD.md](PRD.md) (what to build) · [AGENTS.md](AGENTS.md) (how to build)

**Legend:** 🔴 P0 (MVP-critical) · 🟡 P1 (MVP polish) · 🟢 P2 (post-MVP)

---

## Phase 0 — Foundation & Tooling (Week 1)

### 0.1 Repo & Tooling
- [x] Initialize git repo (`git init`) and create GitHub remote
- [x] Add `.gitignore` (Node, Next.js, env files, `.vscode`)
- [x] Create `pnpm` workspace (`pnpm init`, set `packageManager` in `package.json`)
- [ ] Install Node 20 LTS via `nvm` / `volta`; commit `.nvmrc`
- [x] Set up Prettier + ESLint (Next.js config) + Husky + lint-staged
- [x] Add `tsconfig.json` with strict mode
- [x] Add `.editorconfig`

### 0.2 Next.js Bootstrap
- [x] `pnpm create next-app@latest` (TypeScript, App Router, Tailwind, ESLint, src=false)
- [x] Install shadcn/ui (`pnpm dlx shadcn@latest init`)
- [x] Install core shadcn primitives: `button card dialog form input label select textarea toast tabs dropdown-menu sheet skeleton`
- [x] Configure Tailwind theme tokens (brand colors, font family)
- [x] Add custom fonts via `next/font/google`: Inter (Latin) + Tiro Devanagari Hindi
- [x] Create `app/layout.tsx` with theme provider, toaster
- [x] Add favicon, OG image placeholder, manifest

### 0.3 Folder Scaffold
- [x] Create folder tree per [AGENTS.md](AGENTS.md) (`app/`, `components/`, `lib/`, `locales/`, `supabase/`, `types/`, `tests/`)
- [x] Add `lib/utils.ts` with `cn()` helper
- [x] Add `lib/env.ts` - Zod-validated env var loader (server + client split)

### 0.4 Supabase Setup
- [x] Create Supabase project in `ap-south-1` (Mumbai)
- [x] Install `@supabase/supabase-js` + `@supabase/ssr`
- [x] Create `lib/supabase/client.ts` (browser)
- [x] Create `lib/supabase/server.ts` (server, cookie-aware)
- [x] Create `lib/supabase/admin.ts` (service-role; `import "server-only"`)
- [x] Install Supabase CLI; `supabase init`, link to remote
- [x] Add `pnpm db:types` script (generates `types/database.ts`)
- [x] Add `pnpm db:migrate`, `pnpm db:reset`, `pnpm db:diff` scripts

### 0.5 Hosting & CI
- [ ] Connect repo to Vercel; set `NEXT_PUBLIC_SITE_URL`
- [ ] Add Vercel env vars (anon key only — no secrets in preview)
- [ ] Set up production env vars (service role, Razorpay secret, Anthropic key)
- [x] Add GitHub Actions: `lint`, `typecheck`, `test`, `build` on PRs
- [ ] Configure branch protection on `main`

**🚦 Phase 0 done when:** `pnpm dev` renders a Tailwind-styled page; `pnpm db:types` runs cleanly; CI passes on a PR.

---

## Phase 1 — Database Schema & RLS (Week 1–2) 🔴

### 1.1 Migrations (SQL files in `supabase/migrations/`)
- [x] `0001_init.sql`: enable extensions (`uuid-ossp`, `pgcrypto`)
- [x] `0002_enums.sql`: create enums (`plan_type`, `language_code`, `food_preference`, `media_type`, `payment_status`)
- [x] `0003_users.sql`: `users` table (PRD section 10) - extends `auth.users` via trigger
- [x] `0004_weddings.sql`: `weddings` table + slug uniqueness constraint
- [x] `0005_events.sql`: `events` table
- [x] `0006_rsvps.sql`: `rsvps` + UNIQUE(wedding_id, guest_phone)
- [x] `0007_rsvp_events.sql`: junction table
- [x] `0008_gallery_media.sql`
- [x] `0009_payments.sql`
- [x] `0010_indexes.sql`: indexes on `slug`, `wedding_id`, `guest_phone`, `created_at`

### 1.2 RLS Policies
- [x] `weddings`: SELECT public if `is_published=true`; ALL for owner
- [x] `events`: SELECT public if parent wedding is published; ALL for wedding owner
- [x] `rsvps`: INSERT public (rate limit will be enforced at API layer); SELECT/UPDATE/DELETE only for wedding owner
- [x] `rsvp_events`: tied to parent rsvp
- [x] `gallery_media`: SELECT public if wedding published; mutate by owner
- [x] `payments`: SELECT/INSERT only for owner; service-role can write all
- [x] `users`: SELECT/UPDATE own row only

### 1.3 Triggers & Functions
- [x] `handle_new_user()` trigger - creates `users` row from `auth.users` on signup
- [x] `update_updated_at()` trigger on `weddings`
- [x] Slug profanity check function (basic word list)

### 1.4 Seed & Types
- [x] `supabase/seed.sql`: 1 demo user, 1 demo wedding with all events, 5 sample RSVPs
- [ ] Run `pnpm db:reset && pnpm db:types`
- [ ] Verify generated types in `types/database.ts`

**🚦 Phase 1 done when:** Local Supabase has all tables; `select * from weddings` works as anon (public ones) and as logged-in user; types are generated.

---

## Phase 2 — Auth (Week 2) 🔴

### 2.1 Supabase Auth Setup
- [ ] Enable Google OAuth provider (Supabase dashboard)
- [ ] Enable Phone OTP (Supabase + MSG91 SMS provider, India route)
- [ ] Set redirect URLs (local + Vercel preview + prod)

### 2.2 Auth Pages
- [x] `app/(auth)/sign-in/page.tsx` - Google + phone tabs
- [x] `app/(auth)/verify-otp/page.tsx` - OTP entry
- [x] `app/auth/callback/route.ts` - OAuth callback handler
- [x] `app/auth/sign-out/route.ts` - sign-out POST handler
- [x] Middleware (`middleware.ts`) - refresh session, protect `/dashboard/*`

### 2.3 Session Helpers
- [x] `lib/auth/get-user.ts` - server helper, returns user or redirects
- [x] `lib/auth/use-user.ts` - client hook
- [ ] Test: sign in with Google → redirected to dashboard; sign out clears session

**🚦 Phase 2 done when:** Sign in via Google + phone OTP both work; protected routes redirect; user row appears in `users` table on first signup.

---

## Phase 3 — Onboarding Wizard & Wedding Builder (Week 3–4) 🔴

### 3.1 State Management
- [x] Install `zustand` for wizard state (or use URL params if simpler)
- [x] Define `WizardState` type covering all 5 steps

### 3.2 Wizard Flow
- [x] `app/(dashboard)/onboarding/page.tsx` - orchestrator
- [x] Step 1: Couple names + wedding date (`react-hook-form` + Zod)
- [x] Step 2: Theme picker (6 themes - placeholder cards for now)
- [x] Step 3: Events list (default templates: Haldi/Mehendi/Sangeet/Wedding/Reception); add/remove/reorder
- [x] Step 4: Cover photo upload (drag-drop, preview, compress client-side with `browser-image-compression`)
- [x] Step 5: Story textarea (50-500 chars, counter); skip option
- [x] Progress indicator (1/5 to 5/5)
- [x] Auto-save: debounced PATCH every 10s to `/api/weddings/{id}`

### 3.3 API Routes
- [x] `POST /api/weddings` - create wedding draft, return id + slug
- [x] `PATCH /api/weddings/[id]` - partial update (Zod-validated)
- [x] `POST /api/weddings/[id]/events` - add event
- [x] `PATCH /api/weddings/[id]/events/[eventId]` - update event
- [x] `DELETE /api/weddings/[id]/events/[eventId]`
- [x] `POST /api/weddings/[id]/publish` - flips `is_published`, runs slug validation

### 3.4 Slug Generation
- [x] Auto-generate slug from couple names + year (e.g. `priya-rohan-2026`)
- [x] Allow manual override on publish step
- [x] Profanity check + uniqueness check before publish

**🚦 Phase 3 done when:** New user can complete onboarding in < 4 minutes and see a draft wedding in their dashboard.

---

## Phase 4 — Public Invite Page (Week 4–5) 🔴

### 4.1 Routing & Rendering
- [x] `app/invite/[slug]/page.tsx` - Server Component
- [x] Use `generateStaticParams` + ISR with `revalidate: 60`
- [x] On-demand revalidation: call `revalidatePath` from `/api/weddings/[id]/publish`
- [x] 404 page if slug not found / not published

### 4.2 Invite Layout (Theme: Default)
- [x] Hero: cover photo + couple names + wedding date countdown
- [x] **Hosts/Parents section** above couple names (cultural requirement)
- [x] Story section ("How We Met")
- [x] Events timeline - sticky date headers, sorted chronologically
- [x] Each event card: name, date, time, venue, dress code, "Get Directions" button opens Google Maps
- [x] RSVP button (sticky bottom on mobile)
- [x] Footer: "Made with love on ShaadiInvite" (removable on paid tiers)

### 4.3 Mobile Optimizations
- [ ] Test at 375px, 414px, 768px breakpoints
- [ ] Lighthouse mobile score ≥ 90 (run `pnpm dlx unlighthouse`)
- [x] Lazy load below-fold images (`loading="lazy"`)
- [x] Use `next/image` for invite media

### 4.4 OG Tags & Meta
- [x] `generateMetadata()` returns OG title, description, image
- [x] Auto-generate OG image via `next/og` (couple names + date overlay)
- [ ] Test WhatsApp link preview manually (iOS + Android)

**🚦 Phase 4 done when:** Published wedding loads at `/invite/{slug}` in < 3s on simulated 3G; WhatsApp preview shows correct image.

---

## Phase 5 — RSVP System (Week 5) 🔴

### 5.1 Guest-Facing RSVP
- [x] `components/invite/RsvpDialog.tsx` - modal triggered from invite page
- [x] Form: name, phone (with `+91` default), attending (Yes/No), guest count (1-10), event checkboxes, food pref (Veg/Non-veg/Jain), message
- [x] Phone validation via `libphonenumber-js`
- [x] Submit to `POST /api/invite/[slug]/rsvp`
- [x] Success state: thank you message + add-to-calendar buttons (Google/Apple `.ics`)

### 5.2 RSVP API
- [x] `POST /api/invite/[slug]/rsvp` - Zod validation (rate limit deferred until Upstash is configured)
- [x] Upsert on `(wedding_id, guest_phone)`
- [x] Insert into `rsvp_events` for selected events
- [x] Return 200 with "created" or "updated" status

### 5.3 Host Dashboard — RSVP View
- [x] `app/(dashboard)/weddings/[id]/rsvps/page.tsx`
- [x] Stats cards: total responses, attending, not attending, breakdown by event, food prefs
- [x] Table: sortable by name/date/event; filter by attending/event/food
- [x] Search by name/phone
- [x] Edit RSVP modal
- [x] Delete RSVP (delete action implemented; soft confirm UI pending polish)
- [x] Export CSV: `GET /api/weddings/[id]/rsvps/export` - streams CSV

### 5.4 Realtime
- [x] Subscribe to `rsvps` changes via Supabase Realtime; refresh dashboard counts live

**🚦 Phase 5 done when:** Guest can RSVP without signup; host sees the RSVP appear within 2s; CSV export downloads correctly.

---

## Phase 6 — Share System (Week 5–6) 🔴

### 6.1 Share UI
- [x] `components/dashboard/ShareDialog.tsx` - opened from dashboard/settings area
- [x] WhatsApp share button - `wa.me/?text=` with pre-filled message + URL
- [x] Copy Link button with toast
- [x] QR code preview + download (PNG, 1024x1024) - use `qrcode` npm package
- [ ] Print-friendly QR with couple-name caption (canvas composite)

### 6.2 QR Endpoint
- [x] `GET /api/invite/[slug]/qr` - returns PNG; `Cache-Control: public, max-age=3600`

**🚦 Phase 6 done when:** WhatsApp share works on mobile; QR scans to invite URL; downloaded PNG is print-quality.

---

## Phase 7 — Payments (Week 6–7) 🔴

### 7.1 Razorpay Integration
- [x] Install `razorpay` SDK
- [x] Create `lib/razorpay/client.ts` (server-only)
- [x] `POST /api/payments/order` - creates Razorpay order, returns `order_id`
- [x] `POST /api/payments/verify` - verifies signature, updates `payments` table, upgrades user `plan`

### 7.2 Pricing Page
- [x] `app/(marketing)/pricing/page.tsx` - 4-tier table (Free / Pro ?999 / Premium ?2,999 / Royal ?4,999)
- [x] "Upgrade" buttons trigger Razorpay Checkout JS

### 7.3 Webhook Handler
- [x] `POST /api/payments/webhook` - verify `RAZORPAY_WEBHOOK_SECRET`, idempotent on `payment_id`
- [x] Handle `payment.captured`, `payment.failed`, `refund.created`

### 7.4 Plan Gating
- [x] `lib/auth/check-plan.ts` - middleware helper
- [x] Gate features in API routes (RSVP cap implemented; gallery/custom domain gates pending feature routes)
- [ ] Show upgrade modal on client when hitting limit

**🚦 Phase 7 done when:** Test mode payment of ₹1 completes end-to-end; user `plan` upgrades; webhook is idempotent (replay test).

---

## Phase 8 — Internationalization (Week 7) 🔴

### 8.1 next-intl Setup
- [ ] Install `next-intl`; configure middleware for `/en` + `/hi` routes
- [ ] `locales/en.json` + `locales/hi.json` with all strings
- [ ] Wrap layout with `NextIntlClientProvider`
- [ ] Replace ALL hardcoded English with `t('key')` calls — zero exceptions

### 8.2 Hindi Pass
- [ ] Translate every key (use Claude Sonnet for first pass, native review for final)
- [ ] Test Devanagari rendering on both invite and dashboard pages
- [ ] Date format helper: respects locale (`15 नवंबर 2026` vs `15 Nov 2026`)
- [ ] Number format helper: Indian numbering for currency

**🚦 Phase 8 done when:** Toggle between EN/HI works on every page; no English strings leak in HI mode.

---

## Phase 9 — MVP Polish (Week 8) 🟡

### 9.1 Themes (3 of 6 for launch)
- [ ] Royal (Rajasthani) — maroon + gold
- [ ] Floral — pastel pink + sage
- [ ] Minimal — ivory + charcoal
- [ ] Theme switcher in wedding settings; updates `theme_id`
- [ ] Each theme = a folder under `components/invite/themes/` with its own components

### 9.2 Cloudinary Pipeline
- [ ] Set up Cloudinary account; configure upload preset
- [ ] `lib/cloudinary/upload.ts` — server-signed uploads
- [ ] Strip EXIF on upload
- [ ] Auto-WebP conversion + responsive `srcset` via `next/image` loader

### 9.3 Error & Empty States
- [ ] Friendly 404 / 500 pages
- [ ] Empty dashboard state ("Create your first wedding")
- [ ] Error boundaries on dashboard routes
- [ ] Sentry integration (`@sentry/nextjs`) — server + client

### 9.4 Accessibility & Performance Audit
- [ ] Run axe DevTools on top 5 pages; fix all serious/critical issues
- [ ] Run Lighthouse on mobile + desktop; target ≥90 on all
- [ ] Add `lang="en"` / `lang="hi"` correctly on `<html>`
- [ ] Keyboard navigation works on RSVP form
- [ ] Color contrast 4.5:1 verified

### 9.5 Legal
- [ ] Privacy Policy page (DPDP Act compliant)
- [ ] Terms of Service
- [ ] Refund Policy (7-day money-back)
- [ ] Cookie consent banner (privacy-friendly default)
- [ ] Data export endpoint: `GET /api/users/me/export`
- [ ] Account deletion endpoint: `DELETE /api/users/me`

**🚦 Phase 9 done when:** All MVP pages pass Lighthouse 90+, accessibility audit clean, legal pages live.

---

## Phase 10 — Soft Launch Prep (Week 9) 🟡

### 10.1 Analytics
- [ ] Install PostHog SDK; init in `app/layout.tsx`
- [ ] Track all events from PRD §15 (signup_completed, wedding_created, invite_viewed, rsvp_submitted, etc.)
- [ ] Set up funnels in PostHog dashboard
- [ ] GA4 install (acquisition tracking)
- [ ] North Star dashboard: Weekly Active Weddings

### 10.2 Monitoring & Ops
- [ ] Sentry alerts: error rate > 1% triggers Slack
- [ ] Vercel analytics enabled
- [ ] Supabase log drain to a viewer (Logflare or self-hosted)
- [ ] Status page (Statuspage.io free tier or Upptime on GitHub)
- [ ] Daily DB backup verified (Supabase native + manual export to S3 weekly)

### 10.3 Marketing Site
- [ ] Landing page (hero, features, pricing CTA, FAQ)
- [ ] Sample invite gallery (3 demo weddings, fully styled)
- [ ] Blog scaffold (MDX)
- [ ] SEO: sitemap.xml, robots.txt, structured data
- [ ] WhatsApp support widget (link to business number)

### 10.4 Beta Testing
- [ ] Recruit 50 beta users from waitlist
- [ ] Collect feedback via Tally / PostHog surveys
- [ ] Fix top 10 reported issues before public launch

**🚦 Phase 10 done when:** Analytics firing correctly, 50 beta users onboarded, status page live.

---

## Phase 11 — Post-MVP Features 🟢

### 11.1 AI Story Generator
- [ ] `lib/claude/story.ts` — wraps Anthropic SDK with prompt caching
- [ ] System prompt: cultural context, tone guidelines, length constraints
- [ ] `POST /api/ai/story` — accepts keywords, returns 3 variants in EN + HI
- [ ] UI: button on Step 5 of wizard, "Generate with AI"
- [ ] Track usage per user, enforce monthly cap

### 11.2 Photo Gallery
- [ ] Bulk upload (50 free / 500 paid)
- [ ] Drag-to-reorder
- [ ] Lightbox on invite page
- [ ] Video embed (YouTube/Vimeo URL)

### 11.3 Background Music
- [ ] Curated track library (10 royalty-free tracks)
- [ ] Audio player on invite page (auto-play OFF, user toggles)
- [ ] Paid tier: custom upload with copyright disclaimer

### 11.4 Password-Protected Invites
- [ ] 4-digit PIN field on wedding settings
- [ ] Cookie-based unlock on invite page
- [ ] Per-guest tokenized links (Royal tier only)

### 11.5 WhatsApp Notifications
- [ ] Interakt integration (`lib/whatsapp/interakt.ts`)
- [ ] Templates: RSVP received (host), event reminder (guest, 1 day before)
- [ ] Opt-in toggle in settings — default OFF
- [ ] Cron job (Vercel Cron) for daily reminder dispatch

### 11.6 Custom Domain
- [ ] Vercel API integration to add domain to project
- [ ] DNS instructions UI
- [ ] Auto-verify CNAME

### 11.7 Additional Themes (3 more for launch + ongoing)
- [ ] South Indian
- [ ] Punjabi/Sikh
- [ ] Muslim/Nikah

### 11.8 Additional Languages
- [ ] Tamil, Telugu, Marathi, Bengali (one per quarter)

### 11.9 Guest Tagging
- [ ] Tag taxonomy (Family / Friends / Bride-side / Groom-side)
- [ ] Bulk tag assignment
- [ ] Filter dashboard by tag

### 11.10 Hindu Calendar
- [ ] Tithi/Nakshatra display on invite (optional)
- [ ] Use a JS library or precomputed table

---

## Phase 12 — B2B (Year 2) 🟢

- [ ] Wedding Planner Plan (₹19,999/year)
- [ ] Multi-wedding agency dashboard
- [ ] White-label / custom branding
- [ ] Photographer bundle revenue share
- [ ] Vendor marketplace MVP
- [ ] Gift registry with UPI

---

## Cross-Cutting Tasks (do throughout, don't skip)

- [ ] Write tests as you build: unit (Vitest) for `lib/`, integration (Playwright) for critical flows
- [ ] Update [PRD.md](PRD.md) when scope changes
- [ ] Update [AGENTS.md](AGENTS.md) when conventions evolve
- [ ] Run `pnpm typecheck && pnpm lint && pnpm test` before every commit
- [ ] Review Razorpay + Anthropic billing weekly
- [ ] Backup verification: monthly test-restore from a Supabase backup

---

## Critical Path to MVP Launch

```
Phase 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10
(Foundation) → (DB) → (Auth) → (Builder) → (Invite) → (RSVP) → (Share) → (Payments) → (i18n) → (Polish) → (Launch prep)
```

**Estimated total: 9–10 weeks of focused solo build.**

Don't start Phase N+1 until Phase N's "done when" gate passes.

---

## When You're Stuck

1. Re-read the relevant PRD section.
2. Re-read CLAUDE.md "Backend Logic Rules" or "Things to NEVER Do".
3. Ask Claude with a focused question — paste the failing code and the error.
4. If a feature feels too big, split it into the smallest shippable piece.

Build something every day. Ship Phase 0–10 before adding anything from Phase 11+.
