# ShaadiInvite — Build TODO

A linear, blindly-followable build plan. Check items off in order. Each phase has a clear "done when" gate before moving on.

> Reference docs: [PRD.md](PRD.md) (what to build) · [CLAUDE.md](CLAUDE.md) (how to build)

**Legend:** 🔴 P0 (MVP-critical) · 🟡 P1 (MVP polish) · 🟢 P2 (post-MVP)

---

## Phase 0 — Foundation & Tooling (Week 1)

### 0.1 Repo & Tooling
- [ ] Initialize git repo (`git init`) and create GitHub remote
- [ ] Add `.gitignore` (Node, Next.js, env files, `.vscode`)
- [ ] Create `pnpm` workspace (`pnpm init`, set `packageManager` in `package.json`)
- [ ] Install Node 20 LTS via `nvm` / `volta`; commit `.nvmrc`
- [ ] Set up Prettier + ESLint (Next.js config) + Husky + lint-staged
- [ ] Add `tsconfig.json` with strict mode
- [ ] Add `.editorconfig`

### 0.2 Next.js Bootstrap
- [ ] `pnpm create next-app@latest` (TypeScript, App Router, Tailwind, ESLint, src=false)
- [ ] Install shadcn/ui (`pnpm dlx shadcn@latest init`)
- [ ] Install core shadcn primitives: `button card dialog form input label select textarea toast tabs dropdown-menu sheet skeleton`
- [ ] Configure Tailwind theme tokens (brand colors, font family)
- [ ] Add custom fonts via `next/font/google`: Inter (Latin) + Tiro Devanagari Hindi
- [ ] Create `app/layout.tsx` with theme provider, toaster
- [ ] Add favicon, OG image placeholder, manifest

### 0.3 Folder Scaffold
- [ ] Create folder tree per [CLAUDE.md](CLAUDE.md) (`app/`, `components/`, `lib/`, `locales/`, `supabase/`, `types/`, `tests/`)
- [ ] Add `lib/utils.ts` with `cn()` helper
- [ ] Add `lib/env.ts` — Zod-validated env var loader (server + client split)

### 0.4 Supabase Setup
- [ ] Create Supabase project in `ap-south-1` (Mumbai)
- [ ] Install `@supabase/supabase-js` + `@supabase/ssr`
- [ ] Create `lib/supabase/client.ts` (browser)
- [ ] Create `lib/supabase/server.ts` (server, cookie-aware)
- [ ] Create `lib/supabase/admin.ts` (service-role; `import "server-only"`)
- [ ] Install Supabase CLI; `supabase init`, link to remote
- [ ] Add `pnpm db:types` script (generates `types/database.ts`)
- [ ] Add `pnpm db:migrate`, `pnpm db:reset`, `pnpm db:diff` scripts

### 0.5 Hosting & CI
- [ ] Connect repo to Vercel; set `NEXT_PUBLIC_SITE_URL`
- [ ] Add Vercel env vars (anon key only — no secrets in preview)
- [ ] Set up production env vars (service role, Razorpay secret, Anthropic key)
- [ ] Add GitHub Actions: `lint`, `typecheck`, `test`, `build` on PRs
- [ ] Configure branch protection on `main`

**🚦 Phase 0 done when:** `pnpm dev` renders a Tailwind-styled page; `pnpm db:types` runs cleanly; CI passes on a PR.

---

## Phase 1 — Database Schema & RLS (Week 1–2) 🔴

### 1.1 Migrations (SQL files in `supabase/migrations/`)
- [ ] `0001_init.sql`: enable extensions (`uuid-ossp`, `pgcrypto`)
- [ ] `0002_enums.sql`: create enums (`plan_type`, `language_code`, `food_preference`, `media_type`, `payment_status`)
- [ ] `0003_users.sql`: `users` table (PRD §10) — extends `auth.users` via trigger
- [ ] `0004_weddings.sql`: `weddings` table + slug uniqueness constraint
- [ ] `0005_events.sql`: `events` table
- [ ] `0006_rsvps.sql`: `rsvps` + UNIQUE(wedding_id, guest_phone)
- [ ] `0007_rsvp_events.sql`: junction table
- [ ] `0008_gallery_media.sql`
- [ ] `0009_payments.sql`
- [ ] `0010_indexes.sql`: indexes on `slug`, `wedding_id`, `guest_phone`, `created_at`

### 1.2 RLS Policies
- [ ] `weddings`: SELECT public if `is_published=true`; ALL for owner
- [ ] `events`: SELECT public if parent wedding is published; ALL for wedding owner
- [ ] `rsvps`: INSERT public (with rate limit); SELECT/UPDATE/DELETE only for wedding owner
- [ ] `rsvp_events`: tied to parent rsvp
- [ ] `gallery_media`: SELECT public if wedding published; mutate by owner
- [ ] `payments`: SELECT/INSERT only for owner; service-role can write all
- [ ] `users`: SELECT/UPDATE own row only

### 1.3 Triggers & Functions
- [ ] `handle_new_user()` trigger — creates `users` row from `auth.users` on signup
- [ ] `update_updated_at()` trigger on `weddings`
- [ ] Slug profanity check function (basic word list)

### 1.4 Seed & Types
- [ ] `supabase/seed.sql`: 1 demo user, 1 demo wedding with all events, 5 sample RSVPs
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
- [ ] `app/(auth)/sign-in/page.tsx` — Google + phone tabs
- [ ] `app/(auth)/verify-otp/page.tsx` — OTP entry
- [ ] `app/auth/callback/route.ts` — OAuth callback handler
- [ ] `app/auth/sign-out/route.ts` — sign-out POST handler
- [ ] Middleware (`middleware.ts`) — refresh session, protect `/dashboard/*`

### 2.3 Session Helpers
- [ ] `lib/auth/get-user.ts` — server helper, returns user or redirects
- [ ] `lib/auth/use-user.ts` — client hook
- [ ] Test: sign in with Google → redirected to dashboard; sign out clears session

**🚦 Phase 2 done when:** Sign in via Google + phone OTP both work; protected routes redirect; user row appears in `users` table on first signup.

---

## Phase 3 — Onboarding Wizard & Wedding Builder (Week 3–4) 🔴

### 3.1 State Management
- [ ] Install `zustand` for wizard state (or use URL params if simpler)
- [ ] Define `WizardState` type covering all 5 steps

### 3.2 Wizard Flow
- [ ] `app/(dashboard)/onboarding/page.tsx` — orchestrator
- [ ] Step 1: Couple names + wedding date (`react-hook-form` + Zod)
- [ ] Step 2: Theme picker (6 themes — placeholder cards for now)
- [ ] Step 3: Events list (default templates: Haldi/Mehendi/Sangeet/Wedding/Reception); add/remove/reorder
- [ ] Step 4: Cover photo upload (drag-drop, preview, compress client-side with `browser-image-compression`)
- [ ] Step 5: Story textarea (50–500 chars, counter); skip option
- [ ] Progress indicator (1/5 → 5/5)
- [ ] Auto-save: debounced PATCH every 10s to `/api/weddings/{id}`

### 3.3 API Routes
- [ ] `POST /api/weddings` — create wedding draft, return id + slug
- [ ] `PATCH /api/weddings/[id]` — partial update (Zod-validated)
- [ ] `POST /api/weddings/[id]/events` — add event
- [ ] `PATCH /api/weddings/[id]/events/[eventId]` — update event
- [ ] `DELETE /api/weddings/[id]/events/[eventId]`
- [ ] `POST /api/weddings/[id]/publish` — flips `is_published`, runs slug validation

### 3.4 Slug Generation
- [ ] Auto-generate slug from couple names + year (e.g. `priya-rohan-2026`)
- [ ] Allow manual override on publish step
- [ ] Profanity check + uniqueness check before publish

**🚦 Phase 3 done when:** New user can complete onboarding in < 4 minutes and see a draft wedding in their dashboard.

---

## Phase 4 — Public Invite Page (Week 4–5) 🔴

### 4.1 Routing & Rendering
- [ ] `app/invite/[slug]/page.tsx` — Server Component
- [ ] Use `generateStaticParams` + ISR with `revalidate: 60`
- [ ] On-demand revalidation: call `revalidatePath` from `/api/weddings/[id]/publish`
- [ ] 404 page if slug not found / not published

### 4.2 Invite Layout (Theme: Default)
- [ ] Hero: cover photo + couple names + wedding date countdown
- [ ] **Hosts/Parents section** above couple names (cultural requirement)
- [ ] Story section ("How We Met")
- [ ] Events timeline — sticky date headers, sorted chronologically
- [ ] Each event card: name, date, time, venue, dress code, "Get Directions" button → opens Google Maps
- [ ] RSVP button (sticky bottom on mobile)
- [ ] Footer: "Made with ❤ on ShaadiInvite" (removable on paid tiers)

### 4.3 Mobile Optimizations
- [ ] Test at 375px, 414px, 768px breakpoints
- [ ] Lighthouse mobile score ≥ 90 (run `pnpm dlx unlighthouse`)
- [ ] Lazy load below-fold images (`loading="lazy"`)
- [ ] Use `next/image` with Cloudinary loader

### 4.4 OG Tags & Meta
- [ ] `generateMetadata()` returns OG title, description, image
- [ ] Auto-generate OG image via `@vercel/og` (couple names + date overlay on cover)
- [ ] Test WhatsApp link preview manually (iOS + Android)

**🚦 Phase 4 done when:** Published wedding loads at `/invite/{slug}` in < 3s on simulated 3G; WhatsApp preview shows correct image.

---

## Phase 5 — RSVP System (Week 5) 🔴

### 5.1 Guest-Facing RSVP
- [ ] `components/invite/RsvpDialog.tsx` — modal triggered from invite page
- [ ] Form: name, phone (with `+91` default), attending (Yes/No), guest count (1–10), event checkboxes, food pref (Veg/Non-veg/Jain), message
- [ ] Phone validation via `libphonenumber-js`
- [ ] Submit → `POST /api/invite/[slug]/rsvp`
- [ ] Success state: thank you message + add-to-calendar buttons (Google/Apple `.ics`)

### 5.2 RSVP API
- [ ] `POST /api/invite/[slug]/rsvp` — Zod validation, rate limit (5/IP/min via Upstash)
- [ ] Upsert on `(wedding_id, guest_phone)`
- [ ] Insert into `rsvp_events` for selected events
- [ ] Return 200 with "created" or "updated" status

### 5.3 Host Dashboard — RSVP View
- [ ] `app/(dashboard)/weddings/[id]/rsvps/page.tsx`
- [ ] Stats cards: total responses, attending, not attending, breakdown by event, food prefs
- [ ] Table: sortable by name/date/event; filter by attending/event/food
- [ ] Search by name/phone
- [ ] Edit RSVP modal
- [ ] Delete RSVP (soft confirm)
- [ ] Export CSV: `GET /api/weddings/[id]/rsvps/export` — streams CSV

### 5.4 Realtime
- [ ] Subscribe to `rsvps` changes via Supabase Realtime; update dashboard counts live

**🚦 Phase 5 done when:** Guest can RSVP without signup; host sees the RSVP appear within 2s; CSV export downloads correctly.

---

## Phase 6 — Share System (Week 5–6) 🔴

### 6.1 Share UI
- [ ] `components/dashboard/ShareDialog.tsx` — opened from wedding settings
- [ ] WhatsApp share button — `wa.me/?text=` with pre-filled message + URL
- [ ] Copy Link button with toast
- [ ] QR code preview + download (PNG, 1024×1024) — use `qrcode` npm package
- [ ] Print-friendly QR with couple-name caption (canvas composite)

### 6.2 QR Endpoint
- [ ] `GET /api/invite/[slug]/qr` — returns PNG; `Cache-Control: public, max-age=3600`

**🚦 Phase 6 done when:** WhatsApp share works on mobile; QR scans to invite URL; downloaded PNG is print-quality.

---

## Phase 7 — Payments (Week 6–7) 🔴

### 7.1 Razorpay Integration
- [ ] Install `razorpay` SDK
- [ ] Create `lib/razorpay/client.ts` (server-only)
- [ ] `POST /api/payments/order` — creates Razorpay order, returns `order_id`
- [ ] `POST /api/payments/verify` — verifies signature, updates `payments` table, upgrades user `plan`

### 7.2 Pricing Page
- [ ] `app/(marketing)/pricing/page.tsx` — 4-tier table (Free / Pro ₹999 / Premium ₹2,999 / Royal ₹4,999)
- [ ] "Upgrade" buttons → trigger Razorpay Checkout JS

### 7.3 Webhook Handler
- [ ] `POST /api/payments/webhook` — verify `RAZORPAY_WEBHOOK_SECRET`, idempotent on `payment_id`
- [ ] Handle `payment.captured`, `payment.failed`, `refund.created`

### 7.4 Plan Gating
- [ ] `lib/auth/check-plan.ts` — middleware helper
- [ ] Gate features in API routes (RSVP cap, gallery limit, custom domain, etc.)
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
- [ ] Update [CLAUDE.md](CLAUDE.md) when conventions evolve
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
