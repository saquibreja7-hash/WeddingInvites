const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, PageOrientation, LevelFormat,
  ExternalHyperlink, HeadingLevel, BorderStyle, WidthType, ShadingType,
  PageNumber, PageBreak, TabStopType, TabStopPosition
} = require('docx');

// ---------- helpers ----------
const border = { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" };
const borders = { top: border, bottom: border, left: border, right: border };
const CONTENT_W = 9360;

const P = (text, opts = {}) => new Paragraph({
  spacing: { after: 120 },
  ...opts,
  children: Array.isArray(text) ? text : [new TextRun({ text, ...(opts.run || {}) })],
});

const H1 = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_1, spacing: { before: 320, after: 200 },
  children: [new TextRun({ text: t })],
});
const H2 = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_2, spacing: { before: 260, after: 140 },
  children: [new TextRun({ text: t })],
});
const H3 = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 },
  children: [new TextRun({ text: t })],
});

const bullet = (t, level = 0) => new Paragraph({
  numbering: { reference: "bullets", level },
  spacing: { after: 60 },
  children: typeof t === 'string' ? [new TextRun(t)] : t,
});

const numItem = (t) => new Paragraph({
  numbering: { reference: "numbers", level: 0 },
  spacing: { after: 60 },
  children: typeof t === 'string' ? [new TextRun(t)] : t,
});

const bold = (t) => new TextRun({ text: t, bold: true });
const txt = (t) => new TextRun({ text: t });

function cell(content, opts = {}) {
  const children = Array.isArray(content)
    ? content.map(c => typeof c === 'string' ? new Paragraph({ children: [new TextRun(c)] }) : c)
    : [new Paragraph({ children: [typeof content === 'string' ? new TextRun(content) : content] })];
  return new TableCell({
    borders,
    width: { size: opts.w, type: WidthType.DXA },
    shading: opts.shade ? { fill: opts.shade, type: ShadingType.CLEAR } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children,
  });
}

function table(colWidths, rows, opts = {}) {
  const tableRows = rows.map((r, idx) => {
    const isHeader = idx === 0 && opts.header !== false;
    return new TableRow({
      tableHeader: isHeader,
      children: r.map((c, i) => cell(
        isHeader ? new Paragraph({ children: [new TextRun({ text: String(c), bold: true })] }) : c,
        { w: colWidths[i], shade: isHeader ? "D5E8F0" : undefined }
      )),
    });
  });
  return new Table({
    width: { size: colWidths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: colWidths,
    rows: tableRows,
  });
}

const spacer = () => new Paragraph({ children: [new TextRun("")], spacing: { after: 80 } });

// ---------- content ----------
const children = [];

// Title page
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 2400, after: 200 },
    children: [new TextRun({ text: "Product Requirements Document", bold: true, size: 44 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text: "ShaadiInvite", bold: true, size: 56, color: "8B0000" })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({ text: "Digital Wedding Invitation SaaS Platform", italics: true, size: 28 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({ text: "Document Version: 1.0", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({ text: "Date: 2026-05-05", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({ text: "Owner: Product Management", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({ text: "Status: Draft for Engineering Kickoff", size: 22 })],
  }),
  new Paragraph({ children: [new PageBreak()] }),
);

// 1. Executive Summary
children.push(H1("1. Executive Summary"));
children.push(P("ShaadiInvite is a mobile-first SaaS platform that enables Indian couples and families to create beautiful, personalized digital wedding invitations and manage their wedding events end-to-end. The product replaces traditional paper invites and fragmented WhatsApp guest tracking with a unified, shareable wedding website that handles RSVPs, multi-event timelines (Haldi, Mehendi, Sangeet, Wedding, Reception), and guest management."));
children.push(P([bold("Vision: "), txt("Become the default digital invitation layer for the ₹10 lakh crore Indian wedding industry.")]));
children.push(P([bold("MVP Timeline: "), txt("12 weeks")]));
children.push(P([bold("Target Launch: "), txt("Q3 2026 (pre-wedding-season — October onwards)")]));
children.push(P([bold("Tech Stack: "), txt("Next.js + Tailwind, Supabase, Vercel, Razorpay")]));

// 2. Problem Statement
children.push(H1("2. Problem Statement"));
children.push(P("Indian weddings involve 5–7 distinct events, 200–1,000+ guests across multiple cities, and coordination between two extended families. Current solutions break down on three axes:"));
children.push(table([2200, 3200, 3960], [
  ["Problem", "Current Workaround", "Pain"],
  ["Sharing invites", "PDF/JPEG forwarded on WhatsApp", "No RSVP tracking, broken on small screens, no updates if venue changes"],
  ["Tracking RSVPs", "Excel sheets, phone calls", "Manual, error-prone, no food/guest count visibility"],
  ["Event details", "Multiple PDFs per event", "Guests lose track of timings, venues, dress codes"],
  ["Existing competitors (WedMeGood, Zola)", "Not India-first; English-only; not WhatsApp-native", "Poor fit for tier-2/3 cities and elder family members"],
]));
children.push(spacer());
children.push(P([bold("Opportunity: "), txt("~10M Indian weddings/year. Even 0.5% capture at ₹999 ARPU = ₹50 Cr revenue ceiling for MVP cohort.")]));

// 3. Goals & Success Metrics
children.push(H1("3. Goals & Success Metrics"));
children.push(H2("Business Goals"));
children.push(bullet("Acquire 5,000 paying customers in first 12 months post-launch"));
children.push(bullet("Achieve ₹1.5 Cr ARR by month 18"));
children.push(bullet("Maintain CAC < ₹400, LTV/CAC > 3"));
children.push(H2("Product Success Metrics"));
children.push(table([3360, 3000, 3000], [
  ["Metric", "Target (6 months)", "Target (12 months)"],
  ["Wedding sites created (free + paid)", "15,000", "50,000"],
  ["Free → Paid conversion", "8%", "12%"],
  ["RSVP response rate per invite", "40%", "55%"],
  ["Average guests per wedding", "150", "200"],
  ["WhatsApp share-throughs per invite", "30", "50"],
  ["NPS", "> 40", "> 55"],
  ["Mobile load time (3G, India)", "< 3s", "< 2s"],
]));

// 4. User Personas
children.push(H1("4. User Personas"));

children.push(H2("Persona 1: \"Priya, the Bride\" (Primary)"));
children.push(bullet([bold("Age: "), txt("27, Bengaluru, marketing professional")]));
children.push(bullet([bold("Tech literacy: "), txt("High (uses Instagram, Notion, Canva)")]));
children.push(bullet([bold("Goals: "), txt("Create an Instagram-worthy invite; track who's coming; coordinate with mom/in-laws")]));
children.push(bullet([bold("Pain: "), txt("Doesn't want to call 200 guests asking \"are you coming?\"")]));
children.push(bullet([bold("Devices: "), txt("iPhone primarily; laptop for setup")]));

children.push(H2("Persona 2: \"Rajesh Uncle, the Father of the Bride\""));
children.push(bullet([bold("Age: "), txt("56, Lucknow, business owner")]));
children.push(bullet([bold("Tech literacy: "), txt("Low–medium (WhatsApp, UPI, basic email)")]));
children.push(bullet([bold("Goals: "), txt("Share invite with relatives across India; ensure elders can read it")]));
children.push(bullet([bold("Pain: "), txt("Doesn't understand \"links\" or \"QR codes\"; needs Hindi text; large fonts")]));
children.push(bullet([bold("Devices: "), txt("Android phone, often forwards via WhatsApp Family group")]));

children.push(H2("Persona 3: \"Anjali, the Wedding Planner\" (B2B persona)"));
children.push(bullet([bold("Age: "), txt("33, Mumbai, runs a 4-person wedding planning firm")]));
children.push(bullet([bold("Tech literacy: "), txt("High")]));
children.push(bullet([bold("Goals: "), txt("Offer digital invites as a value-add; manage 8–12 weddings simultaneously")]));
children.push(bullet([bold("Pain: "), txt("Each client wants something different; needs white-label/branded option")]));
children.push(bullet([bold("Devices: "), txt("Laptop + iPad for client meetings")]));

// 5. User Journey
children.push(H1("5. User Journey / Flow"));
children.push(H2("Primary Flow: Couple Creates and Shares Invite"));
const flow1 = [
  "Discovery (Instagram ad / WhatsApp forward)",
  "Landing Page → \"Create Free Invite\"",
  "Sign up (Google / Phone OTP)",
  "Onboarding wizard (5 steps, < 4 min): names + date, theme, events, cover photo, story",
  "Preview on mobile",
  "Publish → unique URL (shaadiinvite.in/priya-rohan)",
  "Share menu (WhatsApp / QR / Copy link)",
  "Track RSVPs in Dashboard",
  "Upgrade prompt (custom domain, gallery, > 100 RSVPs)",
];
flow1.forEach(s => children.push(numItem(s)));

children.push(H2("Guest Flow"));
[
  "Receive WhatsApp link",
  "Open mobile-optimized invite (no signup)",
  "Browse events → tap venue → opens Google Maps",
  "Tap \"RSVP\" → select attending events, # of guests, veg/non-veg",
  "Submit (saves with phone number)",
  "Add to calendar (optional)",
].forEach(s => children.push(numItem(s)));

// 6. Feature Requirements
children.push(H1("6. Feature Requirements (with User Stories)"));

const featureBlocks = [
  {
    h: "6.1 Wedding Page Builder (MVP)",
    stories: [
      "As a couple, I want to enter our names and wedding date, so that the invite has the basic info upfront.",
      "As a bride, I want to upload a cover photo, so that the invite reflects our personality.",
      "As a couple, I want to add our \"How We Met\" story, so that guests feel personally connected.",
      "As a user with low tech-literacy, I want a guided wizard, so that I don't get stuck.",
    ],
    ac: [
      "Wizard with progress indicator (5 steps)",
      "Live preview pane on desktop; preview screen on mobile",
      "Auto-save every 10 seconds",
      "Cover image: max 10MB, auto-compressed, supports JPG/PNG/HEIC",
      "Story field: 50–500 character limit with counter",
    ],
  },
  {
    h: "6.2 Multi-Event Timeline (MVP)",
    stories: [
      "As a host, I want to add multiple events (Haldi, Mehendi, Sangeet, Wedding, Reception), so that guests see the full schedule.",
      "As a guest, I want to tap a venue and have Google Maps open, so that I can navigate easily.",
    ],
    ac: [
      "Add/edit/delete events; drag to reorder",
      "Each event: name, date, time, venue address, map link, dress code (optional), description",
      "Default event templates with Hindi/English names",
      "Timeline view sorted chronologically; sticky date headers",
    ],
  },
  {
    h: "6.3 RSVP System (MVP)",
    stories: [
      "As a guest, I want to RSVP without creating an account, so that it's friction-free.",
      "As a host, I want to see who's attending which event and food preference, so that I can plan catering.",
      "As a host, I want to export the guest list to Excel, so that I can share with caterers/planners.",
    ],
    ac: [
      "Guest enters: Name, Phone, # of attendees, attending events, food preference (Veg/Non-veg/Jain), message",
      "Hosts see real-time dashboard: total RSVPs, attending count per event, food breakdown",
      "CSV/Excel export",
      "Edit/delete RSVP from host side",
      "Phone-based deduplication (one RSVP per phone)",
    ],
  },
  {
    h: "6.4 Share System (MVP)",
    stories: [
      "As a host, I want to share via WhatsApp in one tap, so that I can blast invites to family groups.",
      "As a host, I want a printable QR code, so that I can include it in physical save-the-dates.",
    ],
    ac: [
      "Custom URL slug: shaadiinvite.in/priya-rohan-2026 (validated, profanity-filtered)",
      "WhatsApp share with pre-filled message + image preview (Open Graph tags)",
      "QR code: PNG download, 1024×1024, optional couple-name caption",
      "\"Copy Link\" with toast confirmation",
      "Open Graph image auto-generated with couple names + date",
    ],
  },
];

featureBlocks.forEach(fb => {
  children.push(H2(fb.h));
  children.push(P([bold("User Stories:")]));
  fb.stories.forEach(s => children.push(bullet(s)));
  children.push(P([bold("Acceptance Criteria:")]));
  fb.ac.forEach(s => children.push(bullet(s)));
});

children.push(H2("6.5 Post-MVP Features"));
const postMvp = [
  ["Theme Templates", "6 launch themes: Royal (Rajasthani), Floral, Minimal, South Indian, Punjabi/Sikh, Muslim/Nikah. Theme customization: primary color, font pair (curated only)."],
  ["AI Content Generator", "Input: couple names, how-we-met keywords. Output: 3 story variants in Hindi + English. Powered by Claude Haiku 4.5."],
  ["Guest Management Dashboard", "Filter by event/RSVP status/food preference. Bulk actions, search, tagging (Family/Friends/Bride-side/Groom-side)."],
  ["Photo/Video Gallery", "Pre-wedding shoot uploads (50 photos free, 500 paid). Video embed (YouTube/Vimeo). Mobile lightbox view."],
  ["Background Music", "Curated royalty-free library (10 tracks). User uploads on paid tier. Auto-play OFF by default."],
  ["Private/Password-Protected Invites", "Optional 4-digit PIN. Unique tokenized links per guest (advanced tier)."],
  ["Notifications", "WhatsApp via Gupshup/Interakt API. Email daily digest for hosts. SMS fallback."],
];
postMvp.forEach(([t, d]) => children.push(bullet([bold(t + ": "), txt(d)])));

// 7. Functional Requirements
children.push(H1("7. Functional Requirements"));
children.push(table([1100, 7000, 1260], [
  ["ID", "Requirement", "Priority"],
  ["FR-1", "User can sign up via Google OAuth or phone OTP", "P0"],
  ["FR-2", "User can create exactly 1 wedding site on Free plan, unlimited on Paid", "P0"],
  ["FR-3", "Wedding site is publicly accessible at /{slug} without login", "P0"],
  ["FR-4", "Guests can RSVP without authentication", "P0"],
  ["FR-5", "Host can view RSVP dashboard with live count", "P0"],
  ["FR-6", "System generates QR code on demand", "P0"],
  ["FR-7", "All UI strings support Hindi + English locale switch", "P0"],
  ["FR-8", "Images auto-compressed to WebP < 200KB", "P0"],
  ["FR-9", "Razorpay payment for upgrade with auto-renewal toggle", "P1"],
  ["FR-10", "Host can export RSVP list as CSV", "P1"],
  ["FR-11", "WhatsApp notification on RSVP submission", "P2"],
  ["FR-12", "AI story generator (Claude API)", "P2"],
]));

// 8. Non-Functional Requirements
children.push(H1("8. Non-Functional Requirements"));
const nfr = [
  ["Performance", [
    "First Contentful Paint < 1.8s on 4G, < 3s on 3G",
    "Time to Interactive < 3.5s mobile",
    "Lighthouse Mobile Score ≥ 90",
    "API p95 latency < 400ms",
  ]],
  ["Scalability", [
    "Support 10,000 concurrent invite views during peak",
    "Support 50,000 RSVPs/day at scale",
    "CDN-backed static assets (Vercel Edge + Cloudinary)",
    "Supabase connection pooling (PgBouncer)",
  ]],
  ["Security", [
    "HTTPS everywhere; HSTS enabled",
    "Supabase Row-Level Security (RLS) on all tables",
    "Rate limiting: 5 RSVPs/IP/min, 60 API calls/user/min",
    "OWASP Top 10 hardening; PII encryption at rest",
    "DPDP Act 2023 (India) compliance",
  ]],
  ["Reliability", [
    "99.5% uptime SLA (paid tiers)",
    "Daily automated backups (Supabase)",
    "Error tracking via Sentry",
  ]],
  ["Accessibility", [
    "WCAG 2.1 AA",
    "Font scalable to 200% without breakage",
    "Color contrast 4.5:1 minimum",
  ]],
  ["Localization", [
    "i18n via next-intl",
    "Hindi (Devanagari) + English at MVP",
    "Tamil, Telugu, Marathi, Bengali post-MVP",
  ]],
];
nfr.forEach(([h, items]) => {
  children.push(H2(h));
  items.forEach(i => children.push(bullet(i)));
});

// 9. System Architecture
children.push(H1("9. System Architecture (High-Level)"));
children.push(P("The platform follows a serverless, edge-first architecture optimized for India:"));
children.push(H2("Layers"));
children.push(bullet([bold("Client: "), txt("Next.js 14 App Router with Tailwind CSS + shadcn/ui. React Server Components for invite pages.")]));
children.push(bullet([bold("Edge / Compute: "), txt("Vercel Edge for SSR/ISR and API routes. Supabase Edge Functions for RSVP submission (Mumbai region).")]));
children.push(bullet([bold("Data: "), txt("Supabase (Postgres + Auth + Storage) hosted in ap-south-1 for data residency.")]));
children.push(bullet([bold("Media: "), txt("Cloudinary for on-the-fly image transforms; Supabase Storage as origin.")]));
children.push(bullet([bold("Payments: "), txt("Razorpay for UPI / cards / netbanking / wallets.")]));
children.push(bullet([bold("External services: "), txt("Claude API (AI content), Interakt (WhatsApp), MSG91 (SMS/OTP), PostHog (analytics).")]));
children.push(H2("Key Decisions"));
children.push(bullet("ISR (Incremental Static Regeneration) for public invite pages — sub-second loads"));
children.push(bullet("Cloudinary preferred over Supabase Storage for image transforms in MVP"));
children.push(bullet("Mumbai region (ap-south-1) for low-latency + DPDP compliance"));

// 10. Database Schema
children.push(H1("10. Database Schema"));

const schemaTable = (name, rows) => {
  children.push(H3(name));
  children.push(table([2400, 2400, 4560], [["Field", "Type", "Notes"], ...rows]));
  children.push(spacer());
};

schemaTable("users", [
  ["id", "uuid (PK)", "Supabase auth.users"],
  ["email", "text", "nullable (phone signup)"],
  ["phone", "text", "nullable, E.164"],
  ["full_name", "text", ""],
  ["created_at", "timestamptz", ""],
  ["plan", "enum", "free / pro / premium"],
]);
schemaTable("weddings", [
  ["id", "uuid (PK)", ""],
  ["user_id", "uuid (FK → users)", "owner"],
  ["slug", "text (unique)", "URL slug"],
  ["bride_name", "text", ""],
  ["groom_name", "text", ""],
  ["wedding_date", "date", ""],
  ["cover_image_url", "text", ""],
  ["story", "text", ""],
  ["theme_id", "text", "FK → themes"],
  ["language", "enum", "en / hi"],
  ["password_hash", "text", "nullable"],
  ["is_published", "boolean", ""],
  ["created_at", "timestamptz", ""],
  ["updated_at", "timestamptz", ""],
]);
schemaTable("events", [
  ["id", "uuid (PK)", ""],
  ["wedding_id", "uuid (FK → weddings)", ""],
  ["name", "text", "Haldi, Mehendi, etc."],
  ["event_date", "date", ""],
  ["start_time", "time", ""],
  ["end_time", "time", "nullable"],
  ["venue_name", "text", ""],
  ["venue_address", "text", ""],
  ["map_link", "text", ""],
  ["dress_code", "text", "nullable"],
  ["description", "text", "nullable"],
  ["sort_order", "int", ""],
]);
schemaTable("rsvps", [
  ["id", "uuid (PK)", ""],
  ["wedding_id", "uuid (FK)", ""],
  ["guest_name", "text", ""],
  ["guest_phone", "text", ""],
  ["attending", "boolean", ""],
  ["guest_count", "int", "default 1"],
  ["food_preference", "enum", "veg / non_veg / jain"],
  ["message", "text", "nullable"],
  ["created_at", "timestamptz", ""],
  ["UNIQUE", "(wedding_id, guest_phone)", ""],
]);
schemaTable("rsvp_events (junction)", [
  ["rsvp_id", "uuid (FK)", ""],
  ["event_id", "uuid (FK)", ""],
  ["PK", "(rsvp_id, event_id)", ""],
]);
schemaTable("gallery_media", [
  ["id", "uuid (PK)", ""],
  ["wedding_id", "uuid (FK)", ""],
  ["media_url", "text", ""],
  ["media_type", "enum", "image / video"],
  ["caption", "text", ""],
  ["sort_order", "int", ""],
]);
schemaTable("payments", [
  ["id", "uuid (PK)", ""],
  ["user_id", "uuid (FK)", ""],
  ["razorpay_payment_id", "text", ""],
  ["amount", "int", "paise"],
  ["plan", "text", ""],
  ["status", "enum", "created / paid / failed / refunded"],
  ["created_at", "timestamptz", ""],
]);

children.push(H2("Relationships"));
children.push(bullet("users 1—∞ weddings"));
children.push(bullet("weddings 1—∞ events, rsvps, gallery_media"));
children.push(bullet("rsvps ∞—∞ events (via rsvp_events)"));

// 11. API Design
children.push(H1("11. API Design"));
children.push(P("REST endpoints via Next.js API routes and Supabase Edge Functions."));
children.push(H2("Public Endpoints (no auth)"));
children.push(table([1200, 4200, 3960], [
  ["Method", "Endpoint", "Purpose"],
  ["GET", "/api/invite/{slug}", "Fetch published wedding (with events)"],
  ["POST", "/api/invite/{slug}/rsvp", "Submit RSVP"],
  ["GET", "/api/invite/{slug}/qr", "Generate QR PNG"],
]));
children.push(spacer());
children.push(H2("Authenticated Endpoints"));
children.push(table([1200, 4200, 3960], [
  ["Method", "Endpoint", "Purpose"],
  ["POST", "/api/weddings", "Create wedding"],
  ["PATCH", "/api/weddings/{id}", "Update wedding"],
  ["DELETE", "/api/weddings/{id}", "Delete wedding"],
  ["POST", "/api/weddings/{id}/events", "Add event"],
  ["GET", "/api/weddings/{id}/rsvps", "List RSVPs"],
  ["GET", "/api/weddings/{id}/rsvps/export", "Export CSV"],
  ["POST", "/api/weddings/{id}/publish", "Publish/unpublish"],
  ["POST", "/api/ai/story", "Generate AI story"],
  ["POST", "/api/payments/order", "Create Razorpay order"],
  ["POST", "/api/payments/verify", "Verify Razorpay signature"],
]));
children.push(spacer());
children.push(H2("Sample Request: Submit RSVP"));
const sample = `POST /api/invite/priya-rohan-2026/rsvp
Content-Type: application/json

{
  "guest_name": "Amit Sharma",
  "guest_phone": "+919876543210",
  "attending": true,
  "guest_count": 2,
  "food_preference": "veg",
  "event_ids": ["uuid-haldi", "uuid-wedding"],
  "message": "So excited!"
}`;
sample.split("\n").forEach(line => children.push(new Paragraph({
  children: [new TextRun({ text: line || " ", font: "Consolas", size: 20 })],
  spacing: { after: 0 },
})));

// 12. UX/UI
children.push(H1("12. UX/UI Guidelines"));
children.push(H2("Mobile-First Principles"));
[
  "Thumb-zone primary CTAs (bottom 1/3 of screen)",
  "Tap targets ≥ 48×48 dp",
  "One-column layouts until ≥ 768px",
  "Skeleton loaders instead of spinners for invite pages",
  "Lazy load images below the fold (Cloudinary)",
].forEach(s => children.push(bullet(s)));

children.push(H2("Indian Context"));
[
  "Family hierarchy: Parents/hosts shown prominently above couple names",
  "Religious symbols: Optional Ganesh / Cross / Crescent / Khanda iconography per theme",
  "Date formats: Both Gregorian and Hindu calendar (Tithi/Nakshatra) optional",
  "Number formatting: Indian numbering (lakh/crore)",
  "WhatsApp-first sharing — share button always visible after publish",
].forEach(s => children.push(bullet(s)));

children.push(H2("Visual Design"));
[
  "Color palette per theme with cultural sensitivity",
  "Typography: Devanagari + Latin pairings (Tiro Devanagari Hindi + Cormorant Garamond)",
  "Generous whitespace; no cramped designs",
].forEach(s => children.push(bullet(s)));

children.push(H2("Accessibility for Low-Tech Users"));
[
  "Single-screen onboarding with large buttons",
  "Friendly error messages in plain language",
  "Recognizable WhatsApp-style green share button",
  "\"Help\" floating button → opens WhatsApp chat with support",
].forEach(s => children.push(bullet(s)));

// 13. Monetization
children.push(H1("13. Monetization Strategy"));
children.push(H2("Pricing Tiers (₹)"));
children.push(table([2700, 1450, 1700, 1900, 1610], [
  ["Feature", "Free", "Pro (₹999)", "Premium (₹2,999)", "Royal (₹4,999)"],
  ["Wedding sites", "1", "1", "1", "1"],
  ["Custom URL slug", "✓", "✓", "✓", "✓"],
  ["RSVPs", "50", "250", "Unlimited", "Unlimited"],
  ["Themes", "2", "All 6", "All 6 + customization", "All + custom design"],
  ["Photo gallery", "—", "50 photos", "500 photos", "Unlimited + video"],
  ["Custom domain", "—", "—", "✓", "✓"],
  ["AI story generator", "—", "✓", "✓", "✓"],
  ["WhatsApp notifications", "—", "—", "✓", "✓"],
  ["Background music", "—", "—", "✓", "✓"],
  ["Password protection", "—", "—", "✓", "✓"],
  ["Remove branding", "—", "✓", "✓", "✓"],
  ["Priority support", "—", "Email", "WhatsApp", "Dedicated manager"],
  ["Validity", "6 months", "1 year", "1 year", "2 years"],
]));
children.push(spacer());

children.push(H2("Add-ons"));
[
  "Custom domain (.in/.com setup): ₹599",
  "Extra 100 RSVPs (Pro): ₹299",
  "Premium theme pack: ₹499–₹999",
  "Save-the-date video (AI-generated): ₹999",
].forEach(s => children.push(bullet(s)));

children.push(H2("Transaction Model"));
[
  "Razorpay primary; UPI/cards/netbanking/wallets",
  "One-time payment preferred (Indian users wary of subscriptions)",
  "7-day money-back guarantee",
].forEach(s => children.push(bullet(s)));

children.push(H2("B2B (Year 2)"));
[
  "Wedding Planner Plan (₹19,999/year): manage 25 weddings, white-label",
  "Photographer Bundle: bundle invites with shoot packages (revenue share)",
  "Venue Partnerships: featured listings (lead-gen revenue)",
].forEach(s => children.push(bullet(s)));

// 14. GTM
children.push(H1("14. Go-To-Market Strategy"));
children.push(H2("Phase 1: Pre-Launch (Months 1–2)"));
[
  "Build waitlist via Instagram Reels showcasing themes",
  "Partner with 5 micro-influencers in wedding niche",
  "SEO content: \"Wedding invitation message in Hindi\", \"Haldi ceremony invite wording\"",
].forEach(s => children.push(bullet(s)));
children.push(H2("Phase 2: Soft Launch (Month 3)"));
[
  "Free for first 1,000 users (gather testimonials)",
  "Target Tier-1 cities first (Mumbai, Bengaluru, Delhi, Hyderabad)",
].forEach(s => children.push(bullet(s)));
children.push(H2("Phase 3: Scale (Months 4–12)"));
[
  "Instagram/Meta Ads (primary channel, ₹3–₹8 CAC achievable)",
  "Google Ads on \"wedding invitation maker\" keywords",
  "YouTube tutorials in Hindi + English",
  "Wedding planner partnerships (referral fee 20%)",
  "Wedding expo presence (Vyah, Wedding Asia) starting Month 6",
].forEach(s => children.push(bullet(s)));

children.push(H2("Channel Mix Targets"));
children.push(table([5000, 4360], [
  ["Channel", "Share"],
  ["Paid social", "50%"],
  ["Organic / SEO", "25%"],
  ["Referral (existing customer)", "15%"],
  ["B2B / Planner", "10%"],
]));
children.push(spacer());
children.push(P([bold("Seasonality: "), txt("Indian wedding seasons — Nov–Feb (peak), May–July (secondary). Stockpile ad budget for Sept–Oct (planning period).")]));

// 15. Analytics
children.push(H1("15. Analytics & Tracking"));
children.push(H2("Tools"));
[
  "PostHog (product analytics, session replay)",
  "Google Analytics 4 (acquisition)",
  "Sentry (error monitoring)",
  "Razorpay dashboards (revenue)",
].forEach(s => children.push(bullet(s)));

children.push(H2("Key Events to Track"));
children.push(table([3360, 6000], [
  ["Event", "Properties"],
  ["signup_completed", "method, source"],
  ["wedding_created", "theme_id, language"],
  ["wedding_published", "time_to_publish"],
  ["invite_viewed", "wedding_id, referrer (whatsapp/qr/direct)"],
  ["rsvp_submitted", "attending, food_pref, guest_count"],
  ["share_clicked", "channel (whatsapp/qr/copy)"],
  ["upgrade_started", "from_plan, to_plan"],
  ["payment_completed", "amount, plan"],
  ["ai_story_generated", "tokens_used"],
]));
children.push(spacer());
children.push(P([bold("North Star Metric: "), txt("Weekly Active Weddings (WAW) = weddings receiving ≥ 1 invite view per week.")]));

children.push(H2("Funnels to Monitor"));
[
  "Landing → Signup → Wedding Created → Published (target: 30% end-to-end)",
  "Invite Viewed → RSVP Submitted (target: 40%)",
  "Free → Pro upgrade (target: 8%)",
].forEach(s => children.push(numItem(s)));

// 16. Risks
children.push(H1("16. Risks & Challenges"));
children.push(table([2800, 1100, 1300, 4160], [
  ["Risk", "Impact", "Likelihood", "Mitigation"],
  ["Low willingness to pay (Indian market)", "High", "Medium", "Strong free tier; social proof; one-time pricing"],
  ["WhatsApp link previews break", "High", "Low", "Robust OG tags; cross-version testing"],
  ["Seasonal revenue concentration", "Medium", "High", "B2B planner contracts; engagement/anniversary cards"],
  ["Existing competitors (WedMeGood, Canva)", "Medium", "High", "India-specific features; deep WhatsApp integration"],
  ["DPDP Act compliance", "High", "Certain", "Privacy-by-design; India data residency"],
  ["Photo storage costs balloon", "Medium", "Medium", "Aggressive compression; storage caps per tier"],
  ["Razorpay payment failures", "Medium", "Medium", "Multiple methods; auto-retry; webhook reconciliation"],
  ["AI generates inappropriate text", "Medium", "Low", "Curated prompts; cultural templates; output filters"],
  ["Couple cancels wedding", "Low", "Medium", "7-day money-back; clear T&Cs"],
  ["Offensive guest messages", "Medium", "Low", "Profanity filter; host moderation tools"],
]));

// 17. Roadmap
children.push(H1("17. Future Roadmap"));
children.push(H2("Year 1 (Months 0–12)"));
[
  "Q1: MVP launch (Page Builder, Events, RSVP, Share)",
  "Q2: AI generator, gallery, custom domain, Hindi launch",
  "Q3: WhatsApp notifications, password-protect, B2B planner plan",
  "Q4: Tamil/Telugu/Marathi/Bengali; expanded theme library (15+)",
].forEach(s => children.push(bullet(s)));
children.push(H2("Year 2 (Months 13–24)"));
[
  "Adjacent products: engagement/anniversary cards, save-the-date video, blessings wall, live streaming",
  "Vendor marketplace: photographers, MUAs, decorators",
  "Gift registry with UPI integration",
  "Mobile app (React Native) for hosts",
].forEach(s => children.push(bullet(s)));
children.push(H2("Year 3+"));
[
  "International Indian diaspora (US, UK, Canada, UAE)",
  "Integration with WedMeGood / WeddingWire APIs",
  "White-label SaaS for hotel chains (Taj, Oberoi, ITC)",
  "AI wedding planner assistant",
].forEach(s => children.push(bullet(s)));

// Appendices
children.push(H1("Appendix A: Open Questions for Stakeholders"));
[
  "Branding name: ShaadiInvite vs. alternatives (final brand check pending)",
  "Pricing test: Should ₹999 Pro be lifetime or 1-year? A/B test in soft launch",
  "WhatsApp Business API: Build via Interakt or directly with Meta",
  "Refund policy: Industry-standard 7-day or extend to 30 days for trust?",
  "AI provider: Claude Haiku 4.5 vs. fine-tuned open model",
].forEach(s => children.push(numItem(s)));

children.push(H1("Appendix B: MVP Definition of Done"));
[
  "Couple can sign up, create wedding, add 5 events, publish",
  "Guest can view invite on mobile, RSVP without signup",
  "Host sees real-time RSVP dashboard",
  "WhatsApp share + QR code generation work",
  "Razorpay upgrade flow live (Pro tier minimum)",
  "Hindi + English language toggle functional",
  "Lighthouse Mobile score ≥ 90",
  "DPDP Act consent flows in place",
  "50 beta users onboarded successfully",
].forEach(s => children.push(bullet(s)));

children.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { before: 480 },
  children: [new TextRun({ text: "— End of Document —", italics: true, color: "666666" })],
}));

// ---------- Build doc ----------
const doc = new Document({
  creator: "Product Management",
  title: "ShaadiInvite PRD",
  styles: {
    default: { document: { run: { font: "Calibri", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Calibri", color: "8B0000" },
        paragraph: { spacing: { before: 320, after: 200 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Calibri", color: "1F3864" },
        paragraph: { spacing: { before: 240, after: 140 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Calibri", color: "2E75B6" },
        paragraph: { spacing: { before: 180, after: 100 }, outlineLevel: 2 } },
    ],
  },
  numbering: {
    config: [
      { reference: "bullets",
        levels: [
          { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
          { level: 1, format: LevelFormat.BULLET, text: "◦", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 1440, hanging: 360 } } } },
        ] },
      { reference: "numbers",
        levels: [
          { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
        ] },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: "ShaadiInvite — PRD v1.0", size: 18, color: "808080" })],
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "Page ", size: 18, color: "808080" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "808080" }),
            new TextRun({ text: " of ", size: 18, color: "808080" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: "808080" }),
          ],
        })],
      }),
    },
    children,
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("ShaadiInvite_PRD.docx", buf);
  console.log("Wrote ShaadiInvite_PRD.docx (" + buf.length + " bytes)");
});
