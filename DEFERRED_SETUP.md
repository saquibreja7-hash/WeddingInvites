# Deferred Setup

These items require external account setup, local machine changes, or project credentials. Keep them out of the main build path until the required accounts/values are ready.

## Current Unchecked Items From TASKS.md

### Phase 0 - Foundation, Hosting, CI

- Install Node 20 LTS via `nvm` / `volta`; `.nvmrc` is committed, but this machine is currently on Node `v24.14.0`.
- Connect repo to Vercel and set `NEXT_PUBLIC_SITE_URL`.
- Add Vercel env vars with only client-safe values in preview.
- Set production env vars: service role, Razorpay secret, Anthropic key, Interakt, MSG91, Cloudinary, Sentry.
- Configure GitHub branch protection on `main`.

### Phase 1 - Database Verification

- Run `pnpm db:reset && pnpm db:types`.
- Verify generated types in `types/database.ts`.

### Phase 2 - Auth Provider Setup

- Enable Google OAuth provider in Supabase dashboard.
- Enable Phone OTP with Supabase + MSG91 SMS provider / India route.
- Set redirect URLs for local, Vercel preview, and production.
- Test Google sign-in redirect to dashboard and sign-out session clearing.

### Phase 4 - Public Invite QA

- Test invite page at 375px, 414px, and 768px breakpoints.
- Run Lighthouse mobile score check, target `>= 90`.
- Test WhatsApp link preview manually on iOS and Android.

### Phase 6 - Share Polish

- Print-friendly QR with couple-name caption using canvas/image composition.

### Phase 7 - Payments Polish and Verification

- Show upgrade modal on client when hitting plan limits.
- Add Razorpay keys and webhook secret.
- Run Razorpay test-mode payment end-to-end.
- Replay-test Razorpay webhook idempotency.

### Phase 8 - Internationalization

- Install `next-intl`; configure middleware for `/en` and `/hi` routes.
- Expand `locales/en.json` and `locales/hi.json` with all strings.
- Wrap layout with `NextIntlClientProvider`.
- Replace hardcoded English with `t('key')` calls.
- Translate every key, with native review after first pass.
- Test Devanagari rendering on invite and dashboard pages.
- Add locale-aware date helper.
- Add Indian-numbering/currency helper.

### Phase 9 - MVP Polish

- Build Royal, Floral, and Minimal invite themes.
- Add theme switcher in wedding settings and update `theme_id`.
- Move each invite theme into `components/invite/themes/`.
- Set up Cloudinary account and upload preset.
- Add `lib/cloudinary/upload.ts` for server-signed uploads.
- Strip EXIF on upload.
- Add Cloudinary/next-image responsive WebP pipeline.
- Add friendly 404 / 500 pages.
- Add empty dashboard state.
- Add error boundaries on dashboard routes.
- Add Sentry integration.
- Run axe DevTools on top 5 pages and fix serious/critical issues.
- Run Lighthouse on mobile and desktop, target `>= 90`.
- Set `<html lang>` correctly for `en` / `hi`.
- Verify keyboard navigation on RSVP form.
- Verify color contrast at 4.5:1.
- Add Privacy Policy, Terms of Service, Refund Policy.
- Add privacy-friendly cookie consent banner.
- Add user data export endpoint.
- Add account deletion endpoint.

### Phase 10 - Analytics and Monitoring

- Install/init PostHog SDK.
- Track PRD events.
- Set up PostHog funnels.
- Install GA4.
- Build North Star dashboard for Weekly Active Weddings.
- Configure Sentry alerts.
- Enable Vercel analytics.
- Configure Supabase log drain.
- Add status page.
- Verify daily DB backup and monthly restore flow.

### Phase 11 - Launch Content

- Build landing page with hero, features, pricing CTA, FAQ.
- Build sample invite gallery with 3 demo weddings.
- Add MDX blog scaffold.
- Add sitemap, robots.txt, structured data.
- Add WhatsApp support widget.
- Recruit 50 beta users.
- Collect feedback via Tally / PostHog surveys.
- Fix top 10 reported issues before public launch.

### Post-MVP Backlog

- Add Anthropic story generator wrapper with prompt caching.
- Add AI system prompt for cultural context, tone, and length constraints.
- Add `POST /api/ai/story` returning 3 EN + HI variants.
- Add Step 5 "Generate with AI" UI.
- Track AI usage per user and enforce monthly cap.
- Add gallery bulk upload, drag reorder, lightbox, and video embed.
- Add music library, audio player, and paid custom audio upload.
- Add private invite PIN, cookie unlock, and Royal per-guest token links.
- Add Interakt WhatsApp integration, templates, opt-in settings, and reminder cron.
- Add custom-domain Vercel integration, DNS UI, and CNAME verification.
- Add South Indian, Punjabi/Sikh, Muslim/Nikah themes.
- Add Tamil, Telugu, Marathi, Bengali locales.
- Add guest tag taxonomy, bulk tag assignment, and tag filters.
- Add optional Tithi/Nakshatra display.
- Add B2B/Year 2 features: Wedding Planner plan, agency dashboard, white-labeling, photographer bundle, vendor marketplace, UPI gift registry.

### Ongoing Engineering Tasks

- Add focused unit/integration tests as features are built.
- Update PRD when scope changes.
- Update AGENTS when conventions evolve.
- Run `pnpm typecheck && pnpm lint && pnpm test` before every commit.
- Review Razorpay and Anthropic billing weekly.
- Verify backup restore monthly.

## Local Environment

- Install/use Node 20 LTS for this repo. `.nvmrc` is already set to `20`; the current machine is running Node `v24.14.0`.
- Install/start Docker Desktop so `supabase db reset` can run locally.

## GitHub

- Push the initial branch to `https://github.com/saquibreja7-hash/WeddingInvites.git`.
- Configure branch protection on `main` after the first push.

## Supabase

- Run `pnpm db:reset` after Docker is available.
- Run `pnpm db:types` after migrations have been applied.
- Set Supabase project secrets/env values when available.
- Enable Google OAuth provider in the Supabase dashboard.
- Enable Phone OTP with the India SMS provider.
- Configure auth redirect URLs for local, Vercel preview, and production.
- Validate Google sign-in and phone OTP end-to-end after Supabase credentials and providers are configured.
- Verify Phase 3 end-to-end after DB/auth are available: complete onboarding, autosave draft wedding, publish, and confirm the draft appears in the dashboard.
- Verify Phase 4 invite page against real published Supabase data after DB/auth are available.
- Run mobile viewport checks at 375px, 414px, and 768px after browser testing tooling is available.
- Run Lighthouse/unlighthouse mobile performance check after the app has a stable local or deployed URL.
- Test WhatsApp link preview manually on iOS and Android after deployment/public tunnel is available.
- Configure Upstash Redis or another rate-limit store before enforcing `POST /api/invite/[slug]/rsvp` at 5 requests/IP/min.
- Verify RSVP submit/update/event selection end-to-end after Supabase DB is available.
- Verify host RSVP dashboard stats, CSV export, delete/edit flows, and Supabase Realtime refresh after DB/auth are available.
- Replace the temporary dashboard share entry with real wedding settings data after the wedding settings page exists.
- Add print-friendly QR PNG composition with couple-name caption once an image composition approach is selected.
- Add Razorpay test/live keys and webhook secret before payment routes can be exercised.
- Run Razorpay test-mode payment end-to-end and verify `users.plan` upgrades after Supabase DB/auth are available.
- Test Razorpay webhook replay/idempotency with a public tunnel or deployed URL.
- Add upgrade modal UX for feature-limit responses.
- Add gallery/custom-domain plan gates when those feature routes exist.

## Vercel

- Connect the GitHub repo to Vercel.
- Set `NEXT_PUBLIC_SITE_URL`.
- Add preview env vars with only client-safe values.
- Add production secrets: Supabase service role, Razorpay secret, Anthropic key, Interakt, MSG91, Cloudinary, Sentry.
