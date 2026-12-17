---
name: the-front-door
description: Give a live MVP a public marketing page, a lead magnet saved in Neon, SEO metadata + JSON-LD + social card, UTM signup tracking, AI spend/rate limits, and a 4-platform profile kit inside SITE-BRIEF.md.
---

# The Front Door

Turn a bare MVP URL into a public front door people and search engines can find, with signups counted by source and guardrails on before strangers arrive. Write every decision into `SITE-BRIEF.md`.

## Rules

1. **Read `SPEC.md` and `RESEARCH.md` first** if they exist. Every promise on the marketing page must match what the app actually does today. No hype or fake numbers.
2. **Edit `SITE-BRIEF.md` in place.** Keep the copy, page outline, SEO fields, tracking plan, launch checks, and profile kit in one file.
3. **Optional Treg spend cap: 50 cents (USD 0.50) total.** If checking competitor titles, SERP snippets, or positioning pages with Treg (`treg.google.serp.organic`, `treg.web.extract`), check price first, set `max_cost_usd` inside budget, and report spend.
4. **Never publish or sign up for social accounts.** Draft everything cleanly; the founder creates accounts and posts.

---

## Step 1: Positioning and copy (`SITE-BRIEF.md`)

Interview the founder one question at a time (use the `copywriting` skill if installed):
1. Who is it for and what moment brings them here?
2. What do they do today instead?
3. What is the one clear promise and the real proof you have today?
4. What is it *not*, and what single word do you want to own?

Optionally run 1–2 Treg checks (`treg.google.serp.organic` ~USD 0.002) on top competitor headlines so your positioning stands out instead of sounding identical.

Write the **Positioning** and **Copy** sections of `SITE-BRIEF.md` (headline, subhead, primary button, 3 how-it-works steps, 3 plain FAQ answers) and wait for an OK.

---

## Step 2: Build the marketing page and free lead magnet

1. **Signed-out `/` vs. signed-in app:** signed-out visitors land on the marketing page; signed-in users go straight into the working app. Use `frontend-design` (if installed) and the exact copy from `SITE-BRIEF.md`. Use a real screenshot of the app in the hero, not generic mockups.
2. **Free guide lead magnet:** build one genuinely useful free resource related to the core job (for example, on `TCGPal.app`: *"The 10-Point Pre-Grading Checklist"*).
3. **Neon `leads` table:** create `leads (id, email unique, source, created_at)`. Submitting an email saves one row (duplicate submits keep one row cleanly) and opens the guide right away.

Check both `/` and the guide page at 390px phone width before moving on.

---

## Step 3: Search basics and shareable social cards

1. **Metadata:** add Next.js `metadata` (`title`, `description`, `metadataBase`, canonical URL) matching `SITE-BRIEF.md`.
2. **Crawl files:** add `app/sitemap.ts` (public pages only, never signed-in screens) and `app/robots.ts` (pointing to the sitemap, blocking `/api/`).
3. **Structured data:** add `WebApplication` JSON-LD on `/` (escaping `<` as `\u003c`).
4. **Open Graph & X cards:** add `app/opengraph-image.tsx` and `app/twitter-image.tsx` (1200×630 with `next/og`, showing the headline and a real product card in your brand colors).
5. **Check:** run `seo-audit` (if installed) and fix issues one at a time. After deploy, remind the founder to check `validator.schema.org` and Google Search Console.

---

## Step 4: Count signups and lock down AI spend

1. **Web Analytics:** add `@vercel/analytics` in the root layout and remind the founder to enable it in Vercel.
2. **UTM capture:** carry `utm_source` from landing through signup and save it on the `users` table (first-touch only; never overwrite).
3. **Simple numbers script:** write `scripts/numbers.ts` printing today and last 7 days: signups by `utm_source` and activated users (first core action completed). Never print emails or private user inputs.
4. **Before strangers arrive:**
   - Have the founder set a monthly spend limit in Vercel AI Gateway and log it in `SITE-BRIEF.md`.
   - Rate-limit the AI route (for example, 10 requests/min per signed-in user and 20/min per IP, returning `429` with a friendly message).
   - Confirm the server-side monthly free limit from `SPEC.md` runs before every model call.
   - Prove the `429` triggers on rapid requests.

---

## Step 5: Four-platform profile kit

Draft the **Profile kit** section in `SITE-BRIEF.md` for X, Instagram, TikTok, and LinkedIn:
1. Five handle ideas to check availability across all four platforms.
2. Short bio (under 80 chars), long bio (under 160 chars), and LinkedIn tagline matching `SITE-BRIEF.md`.
3. Tracked homepage links (`?utm_source=x`, `instagram`, `tiktok`, `linkedin`).
4. One real launch post per platform showing the actual product working.

Wait until the founder creates the profiles, then wire their URLs into the footer and JSON-LD `sameAs`.

---

## SITE-BRIEF.md template (create if missing)

```markdown
# <Product Name> - SITE-BRIEF.md

## Positioning
- For:
- Today they:
- Promise:
- Proof:
- Not:
- Word we own:

## Copy
- Headline:
- Subhead:
- Primary button:
- Three steps:
- Three FAQs:

## Lead magnet
- Title & URL:
- Neon `leads` table wired: [ ]

## Search & social
- Title & description:
- Public sitemap routes:
- JSON-LD (`WebApplication`) + `opengraph-image.tsx`: [ ]

## Measure
- Visitors: Vercel Web Analytics by `utm_source`
- Signups: `users.utm_source`
- First core action: `scripts/numbers.ts`

## Before launch
- [ ] AI Gateway monthly spend limit set
- [ ] AI route rate-limited per user and per IP (429 verified)
- [ ] Free monthly limit enforced on the server

## Profile kit
- Handle:
- Bios (80 / 160 chars):
- Tracked links & first posts:
```
