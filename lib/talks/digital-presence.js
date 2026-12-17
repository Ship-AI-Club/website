import { FOUNDERS_HOST_SLIDE as HOST_SLIDE, PARTNER_SLIDE, takeHomeSlide, WORKUITY } from "./shared.js";

const SLUG = "digital-presence";
const SKILL_HREF = "/downloads/the-front-door/SKILL.md";
const SKILL_INSTALL = "curl -fsSL https://www.shipai.club/downloads/the-front-door/SKILL.md -o .claude/skills/the-front-door/SKILL.md --create-dirs";

const SECTIONS = [
  "Positioning & page",
  "Lead magnet & SEO",
  "Measure & guardrails",
  "Profile kit",
];

const live = (now, cue, tip, you = false) => ({
  now,
  cue,
  tip,
  you,
  doc: "SITE-BRIEF.md",
  sections: SECTIONS,
});

const SITE_BRIEF = `# TCGPal.app - SITE-BRIEF.md

## Positioning
- For: trading card collectors and show vendors deciding in 30 seconds whether to buy, trade or pay $25 to grade a raw card
- Today they: search eBay sold listings by hand, switch three apps, and eyeball centering
- Promise: Scan any card. Get live comps and an AI pre-grade in seconds.
- Proof: live TCGplayer/eBay pricing plus centering, corners, edges and surface subgrades in one phone screen
- Not: a marketplace, grading company or social feed
- Word we own: pre-grade

## Page outline (/)
Signed-out visitors see this page. Signed-in users go straight into the app.
1. Hero: headline, subhead, one button to sign up, real phone screenshot of a scanned card
2. How it works: three short steps
3. Real result: a live scan + subgrade breakdown card
4. Free guide: "The 10-Point Pre-Grading Checklist", email form saved in Neon
5. Three plain FAQs
6. Footer: links to the four social profiles

## Copy
Headline: Know if a card is worth grading before you pay $25.
Subhead: Snap a card on your phone. Get live market comps and AI centering subgrades in under 15 seconds.
Button: Scan your first card free

How it works:
1. Snap the front and back. Works on raw singles and slabs.
2. Check live comps. Real TCGplayer and eBay sold prices, side by side.
3. Decide in seconds. See centering and surface subgrades before sending to PSA.

Free guide:
Heading: The 10-Point Pre-Grading Checklist
Body: The exact centering, corner and surface checks collectors miss before paying $25 to submit a card. No account needed.
Button: Get the checklist

## Search & social
- Title: TCGPal.app | Card scanner, live comps and AI pre-grading
- Description: Snap a trading card on your phone for live TCGplayer and eBay pricing plus AI centering subgrades before you buy, trade or grade.
- Sitemap: / and /guides/pre-grading-checklist (keep signed-in app screens and /api out)
- Structured data: WebApplication JSON-LD on / with sameAs links to social profiles
- Social image: 1200x630 via next/og, headline next to a real pre-grade card

## Measure
- Visitors: Vercel Web Analytics by utm_source
- Signups: users.utm_source saved at signup (first-touch only)
- First scans: users with at least one scan row (scripts/numbers.ts)

## Before launch
- [ ] AI Gateway monthly spend limit set: $[amount]
- [ ] AI route rate-limited per user (10/min) and per IP (20/min) with 429 verified
- [ ] Free monthly limit checked on the server before every model call

## Profile kit
Accounts: X, Instagram, TikTok, LinkedIn page (founder creates accounts; Claude drafts everything).
- Handle: one handle checked across all four (@tcgpalapp)
- Link: https://tcgpal.app/?utm_source=x (instagram, tiktok, linkedin)
- Short bio (<80 chars): Scan any card. Live comps + AI pre-grade before you pay $25 to grade.
- First post: 20-second screen recording of scanning a raw card, live comps popping up, and a centering score.
`;

const DECK = {
  title: "The Front Door",
  includeRoiSlide: false,
  includeShowcaseSlide: false,
  visual: true,
  slides: [
    {
      title: "",
      layout: "checklist",
      diagram: "stage",
      stage: {
        scene: "voyage",
        dark: true,
        logo: true,
        kicker: "FOUNDERS NIGHT · PART 3 · TUE JAN 12",
        lines: ["The Front"],
        em: "Door",
        body: "One skill. One public page. Signups you can count.",
      },
    },
    HOST_SLIDE,
    PARTNER_SLIDE,
    {
      title: "Tonight",
      layout: "checklist",
      diagram: "result",
      items: [
        { title: "Position", body: "One promise the app backs up." },
        { title: "Page", body: "Front door + free checklist." },
        { title: "Measure", body: "UTMs, spend cap and rate limit." },
        { title: "Profiles", body: "Four platforms, one voice." },
      ],
    },
    {
      title: "Grab the skill",
      layout: "checklist",
      diagram: "skill",
      skill: {
        kicker: "CLAUDE CODE SKILL",
        file: "the-front-door",
        summary: "One file. Gives your live MVP a marketing page, lead magnet, SEO, tracking and guardrails.",
        href: SKILL_HREF,
        download: "SKILL.md",
        cta: "Download SKILL.md ↓",
        steps: [
          {
            title: "Save it in your project",
            body: "Download it or run one command.",
            cmd: SKILL_INSTALL,
          },
          {
            title: "Add design & marketing skills",
            body: "frontend-design + Corey Haines' copywriting, lead-magnets, seo-audit, schema, social.",
          },
          {
            title: "Run /the-front-door",
            body: "Builds SITE-BRIEF.md and wires every piece into your app.",
          },
        ],
      },
      promptLabel: "install the skill and design/SEO skills",
      prompt: `1. Save the skill (terminal):
${SKILL_INSTALL}

2. Add design and marketing skills (terminal):
npx skills add anthropics/skills --skill frontend-design -a claude-code
npx skills add coreyhaines31/marketingskills --skill copywriting lead-magnets social seo-audit schema ai-seo -a claude-code

3. Restart Claude Code and start:
/the-front-door`,
      promptPreview: "Save SKILL.md, add frontend-design + marketing skills, then run /the-front-door.",
      promptDestination: "your terminal, then Claude Code",
    },
    {
      title: "It all goes in one file",
      layout: "checklist",
      diagram: "doc",
      doc: {
        file: "SITE-BRIEF.md",
        sections: [
          { h: "01 Positioning", lit: true, lines: ["One clear promise, real proof, and what the app is not."] },
          { h: "02 Page & guide", lines: ["Signed-out / landing page + free checklist saved in Neon."] },
          { h: "03 Search & UTMs", lines: ["Metadata, sitemap, JSON-LD, OG image and signup tracking."] },
          { h: "04 Before launch", lines: ["[ ] AI spend cap", "[ ] Route rate limit (429)", "[ ] Four profile links"] },
        ],
      },
      takeaway: "A live app nobody can find is still a secret.",
    },
    {
      title: "Skills and checks for tonight",
      layout: "checklist",
      diagram: "calls",
      calls: [
        { name: "Page design", id: "anthropics/skills · frontend-design", price: "Free skill" },
        { name: "Words & SEO", id: "coreyhaines31/marketingskills", price: "Free skills" },
        { name: "Competitor SERP check", id: "treg.google.serp.organic", price: "$0.00038 – $0.002" },
        { name: "Leads & UTM storage", id: "Neon Postgres + Vercel Analytics", price: "Already wired" },
        { name: "AI bill protection", id: "AI Gateway spend cap + route 429", price: "Before sharing" },
      ],
      takeaway: "Benchmark live competitor headlines via Treg for under a cent before writing copy.",
    },
    {
      title: "Positioning first, then build /",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(0, "Step 1 · Page", "Use a real screenshot of your app in the hero, never a fake mockup."),
      walk: {
        kicker: "CASE STUDY · TCGPAL.APP",
        meta: "copywriting + frontend-design",
        steps: [
          { title: "Check live SERP copy first", body: "Run 1 Treg SERP search on card scanner competitors so your headline doesn't sound like everyone else." },
          { title: "Lock Positioning & Copy", body: "Write one promise backed by SPEC.md: 'Know if a card is worth grading before you pay $25.'" },
          { title: "Split signed-out vs. signed-in /", body: "Signed-out visitors see the marketing page; signed-in users go straight to the scanner." },
        ],
        callout: "Build one section at a time and check every section at 390px phone width.",
      },
      promptLabel: "write SITE-BRIEF.md and build /",
      prompt: `Read SPEC.md and RESEARCH.md. Use the copywriting and frontend-design skills.

1. Optional: run 1–2 Treg searches (treg.google.serp.organic, cap $0.01) to inspect top competitor headlines so ours stands out.
2. Interview me briefly and write Positioning, Copy and Page outline in SITE-BRIEF.md. Every claim must match what the app does today. Wait for my OK.
3. Build / one section at a time using SITE-BRIEF.md word for word: signed-out visitors see the marketing page (with a real app screenshot in the hero and CTA wired to Better Auth sign-up); signed-in users go straight into the app.

Check each section at 390px phone width and desktop before moving on.`,
      promptPreview: "Lock positioning and copy in SITE-BRIEF.md, then build / for signed-out visitors one section at a time.",
    },
    {
      title: "Add a free guide, SEO and share card",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(1, "Step 2 · Findable", "Duplicate email submits should keep one Neon row and still open the guide."),
      walk: {
        kicker: "LEAD MAGNET · SEARCH · SOCIAL CARD",
        meta: "lead-magnets + seo-audit + schema",
        steps: [
          { title: "Ship one useful free guide", body: "Add 'The 10-Point Pre-Grading Checklist' behind a 1-field email form saved to a Neon leads table." },
          { title: "Wire Next.js SEO basics", body: "Metadata API, app/sitemap.ts (public pages only), app/robots.ts and WebApplication JSON-LD." },
          { title: "Generate 1200×630 share cards", body: "Add app/opengraph-image.tsx and twitter-image.tsx with next/og so every shared link looks sharp." },
        ],
        callout: "Run seo-audit and fix issues one at a time. Check validator.schema.org after deploy.",
      },
      promptLabel: "build the free guide, SEO and OG card",
      prompt: `Read SITE-BRIEF.md. Use the lead-magnets, schema and seo-audit skills. Stop after each step.

1. Build the free guide page (e.g. /guides/pre-grading-checklist for TCGPal.app) and create a Neon leads table (id, email unique, source, created_at). Duplicate submits keep one row and still open the guide.
2. Add Next.js Metadata API fields, app/sitemap.ts (public pages only), app/robots.ts (block /api), and WebApplication JSON-LD (escaping < as \\u003c).
3. Add app/opengraph-image.tsx and app/twitter-image.tsx (1200x630 via next/og) matching our brand colors.
4. Run seo-audit on / and the guide, list issues, and fix them one by one.`,
      promptPreview: "Add a Neon-backed free guide, metadata, sitemap, JSON-LD, next/og share cards, and run seo-audit.",
    },
    {
      title: "Count signups and cap AI spend",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(2, "Step 3 · Guardrails", "Prove the 429 rate limit works with 11 quick requests before you share the URL."),
      walk: {
        kicker: "BEFORE STRANGERS SHOW UP",
        meta: "Analytics · UTMs · Spend cap · 429",
        steps: [
          { title: "Count visitors and UTM signups", body: "Add @vercel/analytics, carry utm_source through sign-up onto users, and write scripts/numbers.ts." },
          { title: "Set an AI Gateway spend limit", body: "Lock a hard monthly dollar cap in the Vercel AI Gateway dashboard so a spike can't surprise you." },
          { title: "Rate-limit the AI route", body: "Cap at ~10/min per user and 20/min per IP, confirm the monthly free limit runs on the server, and prove the 429." },
        ],
        callout: "Test with ?utm_source=test and verify the saved row + 11th request returning 429.",
      },
      promptLabel: "wire UTMs, spend cap and rate limit",
      prompt: `Read SITE-BRIEF.md and SPEC.md. Stop after each step.

1. Install @vercel/analytics and add <Analytics /> to the root layout. Tell me to turn on Web Analytics in Vercel.
2. Carry utm_source from the landing URL through sign-up and save it on the users table (first-touch only). Write scripts/numbers.ts printing today and 7-day signups by utm_source and activated users (no PII).
3. Tell me to set a monthly spend limit in Vercel AI Gateway and log it in SITE-BRIEF.md.
4. Rate-limit the AI route (10/min per user, 20/min per IP -> 429 with a friendly message), confirm the server-side free limit from SPEC.md runs first, and prove the 11th quick request returns 429.`,
      promptPreview: "Add Web Analytics, save utm_source on signup, set an AI spend cap, and verify a 429 rate limit.",
    },
    {
      title: "Launch four profiles, one voice",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(3, "Your turn · Profiles", "You create the accounts and hit post. Claude drafts the kit and wires the links.", true),
      walk: {
        kicker: "PROFILE KIT · X · IG · TIKTOK · LINKEDIN",
        meta: "One handle · One promise · Tracked links",
        steps: [
          { title: "Lock one handle and bio", body: "Draft 5 handle ideas, 80-char and 160-char bios, and a clean app-icon avatar prompt." },
          { title: "Tag every profile link", body: "Give each platform its own ?utm_source= URL so scripts/numbers.ts shows which profile brings signups." },
          { title: "Draft real first posts, wire sameAs", body: "Show a 20-second screen recording of TCGPal.app working, then add live profile URLs to footer and JSON-LD." },
        ],
        callout: "Next: First Users, Tue Jan 19. Turn this front door into your first 100 signups.",
      },
      promptLabel: "draft the 4-platform profile kit",
      prompt: `Read SITE-BRIEF.md. Use the social skill.

Add a Profile kit section to SITE-BRIEF.md for X, Instagram, TikTok and a LinkedIn page:
1. Five handle ideas to check across all four platforms
2. Short bio (<80 chars), long bio (<160 chars) and LinkedIn tagline matching our positioning
3. Homepage link per platform with ?utm_source=x, instagram, tiktok or linkedin
4. One real first post per platform (including a 20-second screen-recording script showing the app working; no hype)

Do not create accounts or post anything. Wait until I tell you the profiles are live, then add their links to the footer and JSON-LD sameAs.`,
      promptPreview: "Draft handles, bios, tracked links and real first posts for four platforms, then wire live links into footer + JSON-LD.",
    },
    takeHomeSlide(SLUG),
  ],
};

export const TALK = {
  slug: SLUG,
  series: 3,
  eventTitle: "The Front Door",
  key: "Front Door",
  summary: "Give your live MVP a public page, a lead magnet, SEO, UTM signup tracking and AI spend guardrails.",
  copy: "Download the the-front-door skill and give TCGPal.app a real public face: one promise, a signed-out landing page with a free checklist in Neon, Next.js SEO and social cards, UTM signup counts, AI spend/rate limits, and a 4-platform profile kit.",
  ...WORKUITY,
  startISO: "2027-01-12T17:00:00-07:00",
  endISO: "2027-01-12T19:00:00-07:00",
  dateLabel: "Tue Jan 12, 2027",
  timeLabel: "5:00 - 7:00 PM MST",
  rsvp: [
    { label: "RSVP on Luma", href: "https://luma.com/9432imro" },
    { label: "RSVP on Meetup", href: "https://www.meetup.com/shipai/events/317558886/" },
  ],
  steps: [
    { title: "Position", body: "One clear promise backed by what the app does today." },
    { title: "Page", body: "Signed-out landing page, free guide and Neon leads table." },
    { title: "Measure", body: "Visitors, UTM signups, AI spend cap and 429 rate limit." },
    { title: "Profiles", body: "Four platforms with one handle, one bio and tracked links." },
  ],
  stepsLede: "Twenty minutes of AI news, a live walkthrough of the the-front-door skill on TCGPal.app, then five-minute demos from the room.",
  closing: ["Download the skill.", "Leave with a front door."],
  skill: {
    name: "the-front-door",
    file: ".claude/skills/the-front-door/SKILL.md",
    href: SKILL_HREF,
    download: "SKILL.md",
    cta: "Download SKILL.md ↓",
    lede: "Drop this skill into Claude Code to build your public landing page, lead magnet, SEO, tracking and AI guardrails in SITE-BRIEF.md.",
    summary: "Turns SPEC.md into a real public front door: positioning copy, signed-out / page, Neon-backed free guide, metadata + JSON-LD + next/og social cards, UTM signup counts, AI Gateway spend limits + 429 rate limiting, and a 4-platform profile kit.",
    steps: [
      "Download SKILL.md into .claude/skills/the-front-door/SKILL.md",
      "Add frontend-design + Corey Haines' marketing skills",
      "Run /the-front-door in your MVP folder",
      "Verify 390px layout, 429 rate limit, OG preview and live profile links",
    ],
    installCmd: SKILL_INSTALL,
  },
  example: {
    name: "TCGPal.app",
    heading: ["Tonight's", "case study."],
    lede: "The MVP is live on a Vercel URL. Tonight TCGPal.app gets a public landing page, a free pre-grading checklist in Neon, search basics, AI guardrails and four social profiles.",
    file: "SITE-BRIEF.md",
    pitch: "Know if a card is worth grading before you pay $25.",
    jobLabel: "The promise",
    job: "Scan any card on your phone for live comps and AI pre-grading in under 15 seconds.",
    stack: ["the-front-door SKILL.md", "frontend-design", "marketingskills", "Next.js metadata + OG", "Neon", "Vercel Analytics", "AI Gateway"],
    doneLabel: "Done when",
    done: [
      "Signed-out visitors see the landing page; signed-in users go straight to the app",
      "Free guide saves one row per email in Neon",
      "Metadata, sitemap, JSON-LD and OG share card pass checks",
      "Signups and first scans counted by utm_source",
      "AI spend limit and 429 rate limit proven live",
      "Four profiles live with tracked links wired into footer and sameAs",
    ],
    spec: SITE_BRIEF,
    specLabel: "The full SITE-BRIEF.md",
    specDestination: "SITE-BRIEF.md at your repo root",
  },
  toolsLede: "One skill runs the launch pass. Design, SEO, analytics and AI guardrails each do one job.",
  tools: [
    { name: "the-front-door SKILL.md", job: "Downloadable Claude Code skill that builds SITE-BRIEF.md and wires the front door", cmd: SKILL_INSTALL, href: `https://www.shipai.club${SKILL_HREF}` },
    { name: "frontend-design", job: "Anthropic's skill for a distinctive landing page", cmd: "npx skills add anthropics/skills --skill frontend-design -a claude-code", href: "https://github.com/anthropics/skills" },
    { name: "Corey Haines' marketing skills", job: "copywriting, lead-magnets, social, seo-audit, schema, ai-seo", cmd: "npx skills add coreyhaines31/marketingskills --skill copywriting lead-magnets social seo-audit schema ai-seo -a claude-code", href: "https://github.com/coreyhaines31/marketingskills" },
    { name: "Treg SERP", job: "Check live competitor headlines and snippets for under a cent", cmd: "treg.google.serp.organic", href: "https://treg.to" },
    { name: "Neon", job: "The leads table for the free guide", cmd: "npx neon@latest init", href: "https://neon.com" },
    { name: "Vercel Web Analytics", job: "Visitors by page and utm_source", cmd: "npm install @vercel/analytics", href: "https://vercel.com/docs/analytics" },
    { name: "AI Gateway", job: "Hard monthly spend limit on model calls", cmd: "vercel.com/ai-gateway", href: "https://vercel.com/docs/ai-gateway" },
    { name: "Schema Validator & Search Console", job: "Verify JSON-LD and submit sitemap.xml", cmd: "validator.schema.org", href: "https://validator.schema.org" },
  ],
  deck: DECK,
};
