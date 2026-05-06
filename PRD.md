# Product Requirements Document (PRD)
## ShaadiInvite — Digital Wedding Invitation SaaS Platform

**Document Version:** 1.0
**Date:** 2026-05-05
**Owner:** Product Management
**Status:** Draft for Engineering Kickoff

---

## 1. Executive Summary

ShaadiInvite is a mobile-first SaaS platform that enables Indian couples and families to create beautiful, personalized digital wedding invitations and manage their wedding events end-to-end. The product replaces traditional paper invites and fragmented WhatsApp guest tracking with a unified, shareable wedding website that handles RSVPs, multi-event timelines (Haldi, Mehendi, Sangeet, Wedding, Reception), and guest management.

**Vision:** Become the default digital invitation layer for the ₹10 lakh crore Indian wedding industry.

**MVP Timeline:** 12 weeks
**Target Launch:** Q3 2026 (pre-wedding-season — October onwards)
**Tech Stack:** Next.js + Tailwind, Supabase, Vercel, Razorpay

---

## 2. Problem Statement

Indian weddings involve 5–7 distinct events, 200–1,000+ guests across multiple cities, and coordination between two extended families. Current solutions break down on three axes:

| Problem | Current Workaround | Pain |
|---|---|---|
| Sharing invites | PDF/JPEG forwarded on WhatsApp | No RSVP tracking, broken on small screens, no updates if venue changes |
| Tracking RSVPs | Excel sheets, phone calls | Manual, error-prone, no food/guest count visibility |
| Event details | Multiple PDFs per event | Guests lose track of timings, venues, dress codes |
| Existing competitors (WedMeGood, Zola) | Not India-first; English-only; not WhatsApp-native | Poor fit for tier-2/3 cities and elder family members |

**Opportunity:** ~10M Indian weddings/year. Even 0.5% capture at ₹999 ARPU = ₹50 Cr revenue ceiling for MVP cohort.

---

## 3. Goals & Success Metrics

### Business Goals
- Acquire **5,000 paying customers** in first 12 months post-launch
- Achieve **₹1.5 Cr ARR** by month 18
- Maintain **CAC < ₹400**, **LTV/CAC > 3**

### Product Success Metrics

| Metric | Target (6 months) | Target (12 months) |
|---|---|---|
| Wedding sites created (free + paid) | 15,000 | 50,000 |
| Free → Paid conversion | 8% | 12% |
| RSVP response rate per invite | 40% | 55% |
| Average guests per wedding | 150 | 200 |
| WhatsApp share-throughs per invite | 30 | 50 |
| NPS | > 40 | > 55 |
| Mobile load time (3G, India) | < 3s | < 2s |

---

## 4. User Personas

### Persona 1: "Priya, the Bride" (Primary)
- **Age:** 27, Bengaluru, marketing professional
- **Tech literacy:** High (uses Instagram, Notion, Canva)
- **Goals:** Create an Instagram-worthy invite; track who's coming; coordinate with mom/in-laws
- **Pain:** Doesn't want to call 200 guests asking "are you coming?"
- **Devices:** iPhone primarily; laptop for setup

### Persona 2: "Rajesh Uncle, the Father of the Bride"
- **Age:** 56, Lucknow, business owner
- **Tech literacy:** Low–medium (WhatsApp, UPI, basic email)
- **Goals:** Share invite with relatives across India; ensure elders can read it
- **Pain:** Doesn't understand "links" or "QR codes"; needs Hindi text; large fonts
- **Devices:** Android phone, often forwards via WhatsApp Family group

### Persona 3: "Anjali, the Wedding Planner" (B2B persona)
- **Age:** 33, Mumbai, runs a 4-person wedding planning firm
- **Tech literacy:** High
- **Goals:** Offer digital invites as a value-add; manage 8–12 weddings simultaneously
- **Pain:** Each client wants something different; needs white-label/branded option
- **Devices:** Laptop + iPad for client meetings

---

## 5. User Journey / Flow

### Primary Flow: Couple Creates and Shares Invite

```
Discovery (Instagram ad / WhatsApp forward)
   ↓
Landing Page → "Create Free Invite"
   ↓
Sign up (Google / Phone OTP)
   ↓
Onboarding wizard (5 steps, < 4 min)
   1. Couple names + wedding date
   2. Pick theme (6 templates)
   3. Add events (Haldi, Mehendi, Wedding, Reception)
   4. Upload cover photo
   5. Write story (or use AI generator)
   ↓
Preview on mobile
   ↓
Publish → unique URL (shaadiinvite.in/priya-rohan)
   ↓
Share menu (WhatsApp / QR / Copy link)
   ↓
Track RSVPs in Dashboard
   ↓
Upgrade prompt (custom domain, gallery, > 100 RSVPs)
```

### Guest Flow

```
Receive WhatsApp link
   ↓
Open mobile-optimized invite (no signup)
   ↓
Browse events → tap venue → opens Google Maps
   ↓
Tap "RSVP" → select attending events, # of guests, veg/non-veg
   ↓
Submit (saves with phone number)
   ↓
Add to calendar (optional)
```

---

## 6. Feature Requirements (with User Stories)

### 6.1 Wedding Page Builder (MVP)

**User Stories:**
- As a couple, I want to enter our names and wedding date, so that the invite has the basic info upfront.
- As a bride, I want to upload a cover photo, so that the invite reflects our personality.
- As a couple, I want to add our "How We Met" story, so that guests feel personally connected.
- As a user with low tech-literacy, I want a guided wizard, so that I don't get stuck.

**Acceptance Criteria:**
- Wizard with progress indicator (5 steps)
- Live preview pane on desktop; preview screen on mobile
- Auto-save every 10 seconds
- Cover image: max 10MB, auto-compressed, supports JPG/PNG/HEIC
- Story field: 50–500 character limit with counter

### 6.2 Multi-Event Timeline (MVP)

**User Stories:**
- As a host, I want to add multiple events (Haldi, Mehendi, Sangeet, Wedding, Reception), so that guests see the full schedule.
- As a guest, I want to tap a venue and have Google Maps open, so that I can navigate easily.

**Acceptance Criteria:**
- Add/edit/delete events; drag to reorder
- Each event: name, date, time, venue address, map link (auto-generated from address), dress code (optional), description
- Default event templates with Hindi/English names
- Timeline view sorted chronologically; sticky date headers

### 6.3 RSVP System (MVP)

**User Stories:**
- As a guest, I want to RSVP without creating an account, so that it's friction-free.
- As a host, I want to see who's attending which event and food preference, so that I can plan catering.
- As a host, I want to export the guest list to Excel, so that I can share with caterers/planners.

**Acceptance Criteria:**
- Guest enters: Name, Phone (OTP optional in MVP), # of attendees, attending events (checkbox per event), food preference (Veg/Non-veg/Jain), message to couple
- Hosts see real-time dashboard: total RSVPs, attending count per event, food breakdown
- CSV/Excel export
- Edit/delete RSVP from host side
- Phone-based deduplication (one RSVP per phone)

### 6.4 Share System (MVP)

**User Stories:**
- As a host, I want to share via WhatsApp in one tap, so that I can blast invites to family groups.
- As a host, I want a printable QR code, so that I can include it in physical save-the-dates.

**Acceptance Criteria:**
- Custom URL slug: `shaadiinvite.in/priya-rohan-2026` (validated, profanity-filtered)
- WhatsApp share with pre-filled message + image preview (Open Graph tags)
- QR code: PNG download, 1024×1024, optional couple-name caption
- "Copy Link" with toast confirmation
- Open Graph image auto-generated with couple names + date

### 6.5 Post-MVP Features

#### Theme Templates
- 6 launch themes: Royal (Rajasthani), Floral, Minimal, South Indian, Punjabi/Sikh, Muslim/Nikah
- Theme customization: primary color, font pair (curated only — no free-form fonts in MVP)
- User Story: *As a Punjabi couple, I want a theme that matches our cultural aesthetic, so that the invite feels authentic.*

#### AI Content Generator
- Input: couple names, how-we-met details (3–4 keywords)
- Output: 3 story variants, invite message variants
- Powered by Claude Haiku 4.5 (cost-efficient)
- Hindi + English output
- User Story: *As a busy couple, I want AI to draft our story, so that we don't stare at a blank page.*

#### Guest Management Dashboard
- Filter by: event, RSVP status, food preference
- Bulk actions: send WhatsApp reminder, export
- Search by name/phone
- Tag guests (Family / Friends / Colleagues / Bride-side / Groom-side)

#### Photo/Video Gallery
- Pre-wedding shoot uploads (max 50 photos free, 500 paid)
- Video embed (YouTube/Vimeo)
- Lightbox view on mobile

#### Background Music
- Curated royalty-free library (10 tracks)
- User-uploaded audio (paid tier only; copyright disclaimer)
- Auto-play OFF by default (mobile data conservation)

#### Private/Password-Protected Invites
- Optional 4-digit PIN
- Unique tokenized links per guest (advanced tier)

#### Notifications
- WhatsApp: RSVP received, event reminders (via Gupshup/Interakt API)
- Email: Daily digest for hosts
- SMS fallback for non-WhatsApp users

---

## 7. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | User can sign up via Google OAuth or phone OTP | P0 |
| FR-2 | User can create exactly 1 wedding site on Free plan, unlimited on Paid | P0 |
| FR-3 | Wedding site is publicly accessible at `/{slug}` without login | P0 |
| FR-4 | Guests can RSVP without authentication | P0 |
| FR-5 | Host can view RSVP dashboard with live count | P0 |
| FR-6 | System generates QR code on demand | P0 |
| FR-7 | All UI strings support Hindi + English locale switch | P0 |
| FR-8 | Images auto-compressed to WebP < 200KB | P0 |
| FR-9 | Razorpay payment for upgrade with auto-renewal toggle | P1 |
| FR-10 | Host can export RSVP list as CSV | P1 |
| FR-11 | WhatsApp notification on RSVP submission | P2 |
| FR-12 | AI story generator (Claude API) | P2 |

---

## 8. Non-Functional Requirements

### Performance
- **First Contentful Paint < 1.8s** on 4G, <3s on 3G (India avg)
- **Time to Interactive < 3.5s** mobile
- **Lighthouse Mobile Score ≥ 90**
- API p95 latency < 400ms

### Scalability
- Support **10,000 concurrent invite views** during peak (large wedding broadcast)
- Support **50,000 RSVPs/day** at scale
- CDN-backed static assets (Vercel Edge + Cloudinary)
- Supabase connection pooling (PgBouncer)

### Security
- HTTPS everywhere; HSTS enabled
- Supabase Row-Level Security (RLS) on all tables
- Rate limiting: 5 RSVPs/IP/min, 60 API calls/user/min
- OWASP Top 10 hardening
- PII encryption at rest (Supabase native)
- DPDP Act 2023 (India) compliance: explicit consent, data export, deletion within 30 days

### Reliability
- 99.5% uptime SLA (paid tiers)
- Daily automated backups (Supabase)
- Error tracking via Sentry

### Accessibility
- WCAG 2.1 AA
- Font scalable to 200% without breakage
- Sufficient color contrast (4.5:1 minimum)

### Localization
- i18n via `next-intl`
- Hindi (Devanagari) + English at MVP
- Tamil, Telugu, Marathi, Bengali post-MVP

---

## 9. System Architecture (High-Level)

```
┌─────────────────────────────────────────────────────┐
│  Client (Mobile Web — Next.js 14 App Router)        │
│  ─ Tailwind CSS + shadcn/ui                          │
│  ─ React Server Components for invite pages         │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
┌──────────────┐ ┌──────────┐ ┌────────────────┐
│  Vercel Edge │ │ Supabase │ │  Cloudinary    │
│  (SSR/ISR,   │ │ (Auth,   │ │  (Image/Video  │
│   API routes)│ │  Postgres│ │   transforms)  │
│              │ │  Storage)│ │                │
└──────┬───────┘ └─────┬────┘ └────────────────┘
       │               │
       ▼               ▼
┌──────────────┐ ┌──────────────────────────────┐
│  Razorpay    │ │  External Services           │
│  (Payments)  │ │  ─ Claude API (AI content)   │
│              │ │  ─ Interakt (WhatsApp)       │
│              │ │  ─ MSG91 (SMS/OTP)           │
│              │ │  ─ PostHog (Analytics)       │
└──────────────┘ └──────────────────────────────┘
```

**Key Architectural Decisions:**
- **ISR (Incremental Static Regeneration)** for public invite pages — sub-second loads, cheap to scale
- **Supabase Edge Functions** for RSVP submission (low cold-start in Mumbai region)
- **Cloudinary** for image transforms (better than Supabase Storage for on-the-fly resizing in MVP)

---

## 10. Database Schema

### Tables

#### `users`
| Field | Type | Notes |
|---|---|---|
| id | uuid (PK) | Supabase auth.users |
| email | text | nullable (phone signup) |
| phone | text | nullable, E.164 format |
| full_name | text | |
| created_at | timestamptz | |
| plan | enum | free / pro / premium |

#### `weddings`
| Field | Type | Notes |
|---|---|---|
| id | uuid (PK) | |
| user_id | uuid (FK → users) | owner |
| slug | text (unique) | URL slug |
| bride_name | text | |
| groom_name | text | |
| wedding_date | date | |
| cover_image_url | text | |
| story | text | |
| theme_id | text | FK → themes |
| language | enum | en / hi |
| password_hash | text | nullable |
| is_published | boolean | |
| created_at | timestamptz | |
| updated_at | timestamptz | |

#### `events`
| Field | Type | Notes |
|---|---|---|
| id | uuid (PK) | |
| wedding_id | uuid (FK → weddings) | |
| name | text | Haldi, Mehendi, etc. |
| event_date | date | |
| start_time | time | |
| end_time | time | nullable |
| venue_name | text | |
| venue_address | text | |
| map_link | text | |
| dress_code | text | nullable |
| description | text | nullable |
| sort_order | int | |

#### `rsvps`
| Field | Type | Notes |
|---|---|---|
| id | uuid (PK) | |
| wedding_id | uuid (FK → weddings) | |
| guest_name | text | |
| guest_phone | text | |
| attending | boolean | |
| guest_count | int | default 1 |
| food_preference | enum | veg / non_veg / jain |
| message | text | nullable |
| created_at | timestamptz | |
| **UNIQUE** | (wedding_id, guest_phone) | |

#### `rsvp_events` (junction)
| Field | Type | Notes |
|---|---|---|
| rsvp_id | uuid (FK) | |
| event_id | uuid (FK) | |
| **PK** | (rsvp_id, event_id) | |

#### `gallery_media`
| Field | Type | Notes |
|---|---|---|
| id | uuid (PK) | |
| wedding_id | uuid (FK) | |
| media_url | text | |
| media_type | enum | image / video |
| caption | text | |
| sort_order | int | |

#### `payments`
| Field | Type | Notes |
|---|---|---|
| id | uuid (PK) | |
| user_id | uuid (FK) | |
| razorpay_payment_id | text | |
| amount | int | paise |
| plan | text | |
| status | enum | created / paid / failed / refunded |
| created_at | timestamptz | |

### Relationships
- `users` 1—∞ `weddings`
- `weddings` 1—∞ `events`, `rsvps`, `gallery_media`
- `rsvps` ∞—∞ `events` (via `rsvp_events`)

### RLS Policies
- `weddings`: SELECT public if `is_published = true`; INSERT/UPDATE only `auth.uid() = user_id`
- `rsvps`: INSERT public; SELECT only by wedding owner
- `events`: SELECT public if parent wedding is published

---

## 11. API Design

REST + Supabase auto-generated; custom endpoints via Next.js API routes / Supabase Edge Functions.

### Public Endpoints (no auth)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/invite/{slug}` | Fetch published wedding (with events) |
| POST | `/api/invite/{slug}/rsvp` | Submit RSVP |
| GET | `/api/invite/{slug}/qr` | Generate QR PNG |

### Authenticated Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/weddings` | Create wedding |
| PATCH | `/api/weddings/{id}` | Update wedding |
| DELETE | `/api/weddings/{id}` | Delete wedding |
| POST | `/api/weddings/{id}/events` | Add event |
| GET | `/api/weddings/{id}/rsvps` | List RSVPs |
| GET | `/api/weddings/{id}/rsvps/export` | Export CSV |
| POST | `/api/weddings/{id}/publish` | Publish/unpublish |
| POST | `/api/ai/story` | Generate AI story |
| POST | `/api/payments/order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify Razorpay signature |

### Sample Request: Submit RSVP
```http
POST /api/invite/priya-rohan-2026/rsvp
Content-Type: application/json

{
  "guest_name": "Amit Sharma",
  "guest_phone": "+919876543210",
  "attending": true,
  "guest_count": 2,
  "food_preference": "veg",
  "event_ids": ["uuid-haldi", "uuid-wedding"],
  "message": "So excited!"
}
```

---

## 12. UX/UI Guidelines

### Mobile-First Principles
- **Thumb-zone** primary CTAs (bottom 1/3 of screen)
- **Tap targets ≥ 48×48dp**
- **One-column layouts** until ≥ 768px
- **Skeleton loaders** instead of spinners for invite pages
- **Lazy load images** below the fold (Cloudinary)

### Indian Context
- **Family hierarchy:** Parents/hosts ("Mr. & Mrs. Sharma cordially invite...") prominent above couple names — culturally important
- **Religious symbols:** Optional Ganesh/Cross/Crescent/Khanda iconography per theme
- **Date formats:** Both Gregorian and Hindu calendar (Tithi/Nakshatra) optional
- **Number formatting:** Indian numbering (lakh/crore) where amounts shown
- **WhatsApp-first sharing** — share button always visible after publish

### Visual Design
- **Color palette per theme** with cultural sensitivity (Royal: maroon/gold; Minimal: ivory/sage; South Indian: temple gold/red)
- **Typography:** Pairings of Devanagari + Latin (Tiro Devanagari Hindi + Cormorant Garamond)
- **Spacing:** Generous whitespace; no cramped designs

### Accessibility for Low-Tech Users
- Single-screen onboarding with large buttons
- Friendly error messages in plain language ("Oops, your photo is too big. We'll shrink it for you.")
- WhatsApp-style share button (recognizable green)
- "Help" floating button → opens WhatsApp chat with support

---

## 13. Monetization Strategy

### Pricing Tiers (₹)

| Feature | Free | Pro (₹999) | Premium (₹2,999) | Royal (₹4,999) |
|---|---|---|---|---|
| Wedding sites | 1 | 1 | 1 | 1 |
| Custom URL slug | ✓ | ✓ | ✓ | ✓ |
| RSVPs | 50 | 250 | Unlimited | Unlimited |
| Themes | 2 | All 6 | All 6 + customization | All + custom design |
| Photo gallery | — | 50 photos | 500 photos | Unlimited + video |
| Custom domain (.com) | — | — | ✓ | ✓ |
| AI story generator | — | ✓ | ✓ | ✓ |
| WhatsApp notifications | — | — | ✓ | ✓ |
| Background music | — | — | ✓ | ✓ |
| Password protection | — | — | ✓ | ✓ |
| Remove "Made by ShaadiInvite" branding | — | ✓ | ✓ | ✓ |
| Priority support | — | Email | WhatsApp | Dedicated manager |
| Validity | 6 months | 1 year | 1 year | 2 years |

### Add-ons
- Custom domain (.in/.com setup): ₹599
- Extra 100 RSVPs (Pro): ₹299
- Premium theme pack (post-launch designer drops): ₹499–₹999
- Save-the-date video: ₹999 (AI-generated)

### Transaction Model
- **Razorpay** primary; UPI/cards/netbanking/wallets
- **One-time payment** preferred (Indian users wary of subscriptions)
- 7-day money-back guarantee

### B2B (Year 2)
- **Wedding Planner Plan** (₹19,999/year): manage 25 weddings, white-label, agency dashboard
- **Photographer Bundle**: bundle invites with shoot packages (revenue share)
- **Venue Partnerships**: featured venue listings (lead-gen revenue)

---

## 14. Go-To-Market Strategy

### Phase 1: Pre-Launch (Months 1–2)
- Build waitlist via Instagram Reels showcasing themes
- Partner with 5 micro-influencers in wedding niche (₹10K–₹50K range)
- SEO content: "Wedding invitation message in Hindi", "Haldi ceremony invite wording"

### Phase 2: Soft Launch (Month 3)
- Free for first 1,000 users (gather testimonials)
- Target Tier-1 cities first (Mumbai, Bengaluru, Delhi, Hyderabad)

### Phase 3: Scale (Months 4–12)
- **Instagram/Meta Ads** (primary channel, ₹3–₹8 CAC achievable)
- **Google Ads** on "wedding invitation maker" keywords
- **YouTube** tutorials in Hindi + English
- **Wedding planner partnerships** (referral fee 20%)
- **Wedding expo presence** (Vyah, Wedding Asia) starting Month 6

### Channel Mix Targets
- Paid social: 50%
- Organic/SEO: 25%
- Referral (existing customer): 15%
- B2B/Planner: 10%

### Seasonality
- Indian wedding seasons: Nov–Feb (peak), May–July (secondary)
- Stockpile ad budget for **Sept–Oct** (planning period)

---

## 15. Analytics & Tracking

### Tools
- **PostHog** (product analytics, session replay) — privacy-friendly, India-region option
- **Google Analytics 4** (acquisition)
- **Sentry** (error monitoring)
- **Razorpay dashboards** (revenue)

### Key Events to Track

| Event | Properties |
|---|---|
| `signup_completed` | method, source |
| `wedding_created` | theme_id, language |
| `wedding_published` | time_to_publish |
| `invite_viewed` | wedding_id, referrer (whatsapp/qr/direct) |
| `rsvp_submitted` | attending, food_pref, guest_count |
| `share_clicked` | channel (whatsapp/qr/copy) |
| `upgrade_started` | from_plan, to_plan |
| `payment_completed` | amount, plan |
| `ai_story_generated` | tokens_used |

### North Star Metric
**Weekly Active Weddings (WAW)** = weddings receiving ≥ 1 invite view per week

### Funnels to Monitor
1. Landing → Signup → Wedding Created → Published (target: 30% end-to-end)
2. Invite Viewed → RSVP Submitted (target: 40%)
3. Free → Pro upgrade (target: 8%)

---

## 16. Risks & Challenges

| Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|
| Low willingness to pay (Indian market) | High | Medium | Strong free tier; social proof; one-time pricing |
| WhatsApp link previews break | High | Low | Robust OG tags; test across iOS/Android WhatsApp versions |
| Seasonal revenue concentration | Medium | High | B2B planner contracts (recurring); engagement/anniversary cards as adjacent product |
| Existing competitors (WedMeGood, Canva) | Medium | High | India-specific features (Hindi, family hierarchy, multi-event); deep WhatsApp integration |
| DPDP Act compliance | High | Certain | Privacy-by-design; explicit consent flows; India data residency (Supabase ap-south-1) |
| Photo storage costs balloon | Medium | Medium | Aggressive Cloudinary compression; storage caps per tier |
| Razorpay payment failures (UPI flakiness) | Medium | Medium | Multiple payment methods; auto-retry; webhook reconciliation |
| AI content generates culturally inappropriate text | Medium | Low | Curated prompts; pre-defined cultural templates; human-reviewed output filters |
| Couple cancels wedding (refund disputes) | Low | Medium | 7-day money-back; clear T&Cs |
| Content moderation (offensive guest messages) | Medium | Low | Profanity filter; host moderation tools |

---

## 17. Future Roadmap

### Year 1 (Months 0–12)
- Q1: MVP launch (Page Builder, Events, RSVP, Share)
- Q2: AI generator, gallery, custom domain, Hindi launch
- Q3: WhatsApp notifications, password-protect, B2B planner plan
- Q4: Tamil/Telugu/Marathi/Bengali; expanded theme library (15+)

### Year 2 (Months 13–24)
- **Adjacent products:**
  - Engagement/anniversary cards
  - Save-the-date AI video maker
  - Digital guest registry / blessings wall
  - Live wedding streaming integration
- **Vendor marketplace:** Photographers, MUAs, decorators (lead-gen)
- **Gift registry** with UPI/cash gift integration
- **Mobile app (React Native)** for hosts (push notifications crucial)

### Year 3+
- International Indian diaspora (US, UK, Canada, UAE)
- Integration with WedMeGood / WeddingWire APIs
- White-label SaaS for hotel chains (Taj, Oberoi, ITC) — venue + invite bundle
- AI wedding planner assistant (multi-event coordination)

---

## Appendix A: Open Questions for Stakeholders

1. **Branding name:** ShaadiInvite vs. alternatives (final brand check pending)
2. **Pricing test:** Should ₹999 Pro be lifetime or 1-year? A/B test in soft launch
3. **WhatsApp Business API:** Build via Interakt or directly with Meta (cost vs. control)
4. **Refund policy:** Industry-standard 7-day or extend to 30 days for trust?
5. **AI provider:** Claude Haiku 4.5 vs. fine-tuned open model (cost trajectory at scale)

---

## Appendix B: MVP Definition of Done

- [ ] Couple can sign up, create wedding, add 5 events, publish
- [ ] Guest can view invite on mobile, RSVP without signup
- [ ] Host sees real-time RSVP dashboard
- [ ] WhatsApp share + QR code generation work
- [ ] Razorpay upgrade flow live (Pro tier minimum)
- [ ] Hindi + English language toggle functional
- [ ] Lighthouse Mobile score ≥ 90
- [ ] DPDP Act consent flows in place
- [ ] 50 beta users onboarded successfully

---

**End of Document**
