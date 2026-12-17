---
name: first-users
description: Build a repeatable weekly system to get your first 100 users using Treg (under 50 cents), Twenty CRM, human-sent outreach, per-lead UTM tracking, and a Friday numbers report inside GTM-PLAN.md.
---

# First Users

Replace random posting with one repeatable weekly GTM loop aimed at your first 100 users. Everything lives in `GTM-PLAN.md`, `leads.csv`, `outreach.md`, and Twenty CRM.

## Rules

1. **One customer, one channel.** Push back if the founder tries to chase two ICPs or three channels at once. Put everything else on a "Not now" list.
2. **Treg budget cap: 50 cents (USD 0.50) total.** Check price with `catalog_search` / `catalog_get` first, tell the founder the batch estimate before running, always set `max_cost_usd` inside the remaining budget (especially on `treg.people.email.find`, or call `crawl4ai.people.email.find` directly at ~USD 0.00095), and report actual spend after each step.
3. **Never guess emails or fake rows.** Only record verified public contacts or Treg-verified business emails. Mark unknowns as blank.
4. **The human sends every message.** Maximum 10 per day by hand, one follow-up after 5 days, instant opt-out if anyone says no. Never auto-DM or mass-blast.

---

## Step 1: Pick one customer and one channel (`GTM-PLAN.md`)

Read `RESEARCH.md` and `SPEC.md` if present. Interview the founder one question at a time:
1. Who feels this problem most often?
2. Where do they already gather or who do they already trust?
3. What single channel can reach 100 of them in 6 weeks without paid ads?
   - **B2C example (`TCGPal.app`):** mid-sized TCG YouTube / TikTok / Reddit creators (5k–50k followers) who open packs or grade cards.
   - **B2B example (Vendor / SMB):** local card shops or metro-specific business owners.

Write **Goal**, **ICP**, **One channel**, and **Not now** in `GTM-PLAN.md` and wait for an OK.

---

## Step 2: Build and enrich 25–50 scored leads with Treg (`leads.csv`)

Use the Treg endpoints matching the channel, staying strictly under 50 cents (USD 0.50):

- **B2C creator / community list:**
  - `treg.google.serp.organic` (~USD 0.00038–0.002) and `scrapecreators.reddit.search.posts` (~USD 0.00188) to find active creators, channels, or community leaders.
  - `treg.web.extract` (~USD 0.00025–0.01) to read their public bio, about page, recent post/video, and listed business email.
- **B2B localized lead list:**
  - `crawl4ai.google.serp.maps` (~USD 0.00023) to pull 25–50 local businesses with websites.
  - `crawl4ai.people.search` (~USD 0.00095; misses cost nothing), `crawl4ai.people.enrich` (~USD 0.00095), and `crawl4ai.people.email.find` (~USD 0.00095) or `treg.people.email.find` with `max_cost_usd: 0.02`. Fall back to public shop contact pages when small shops have no LinkedIn profile.
  - `treg.people.email.verify:free` (50 free per day) on every email before saving.

Score every lead 1–5 with one line of reasoning, save `leads.csv` (name, handle/title, company/platform, recent hook + URL, verified contact, source URL, fit score), show the top 10, and report exact Treg spend.

---

## Step 3: Load leads into Twenty CRM

1. Ask the founder to create a Twenty workspace (`app.twenty.com`) and put `TWENTY_API_KEY` in `.env.local` (never print it).
2. Confirm Person custom fields: `handle`, `platform`, `fit_score`, `source_url`, `utm_content`, `outreach_stage` (`New`, `Contacted`, `Replied`, `Trying it`, `Shared`, `Not a fit`), `contacted_at`, and `replied_at`.
3. Write `scripts/import-leads.ts` (idempotent, skipping existing handles/emails), test on the first 3 rows, wait for an OK, then import the rest.

---

## Step 4: Draft problem-first outreach and tracked UTM links (`outreach.md`)

1. **Check platform rules first:** summarize DM/email/community rules in 5 bullets and add the sending rules (10/day by hand, 1 follow-up after 5 days, instant opt-out).
2. **Draft 3 short messages (under 80 words each):**
   - Line 1: a specific post, video, or local detail of theirs + the problem their audience/customers face.
   - Line 2: one plain sentence on what your product does.
   - Line 3: one small ask + their personal tracked UTM link + an easy out (`"Not your thing? No reply needed."`).
3. **Wire first-touch UTM tracking:** generate one link per lead (`?utm_source=...&utm_medium=...&utm_campaign=first-100&utm_content=<slug>`), store UTMs in a 30-day first-party cookie, and save them onto the `users` table at signup without overwriting existing values. Test with one signup link.

---

## Step 5: Run the Friday report and reply triage

1. Write `scripts/friday-report.ts` to pull:
   - From Twenty: `contacted_at` this week, `replied_at` this week, reply rate, and top reply themes.
   - From Neon: signups this week by `utm_content` and running total toward 100.
   - Suggest **one** specific change for next week based only on the numbers. Append to `GTM-PLAN.md`.
2. **Reply triage:** when the founder pastes replies, update each Person's stage and `replied_at` in Twenty, draft a under-50-word reply for interested leads (never for anyone who says no), and let the founder send every reply by hand.

---

## GTM-PLAN.md template (create if missing)

```markdown
# <Product Name> - GTM-PLAN.md

## Goal
100 signups in 6 weeks, every one traced to the message that brought them.

## ICP
[One sentence.]

## One channel
[One specific channel.]
Not now: [paid ads, cold blasts, every social platform at once]

## Lead list
- Source & Treg spend:
- File: `leads.csv` (scored 1–5, verified contacts only)

## System of record
Twenty CRM (`People` with `outreach_stage`, `contacted_at`, `replied_at`, `utm_content`).

## Outreach rules
- Human sends every message by hand (max 10/day)
- Under 80 words, opens with their problem, ends with an easy out
- One follow-up after 5 days, then stop; "no" = `Not a fit` forever

## Weekly loop
- Monday: add & score 20 leads (drop below 3)
- Tue–Thu: send 10/day, mark `Contacted` + `contacted_at`
- Friday: run `scripts/friday-report.ts`, change one thing for next week

## Done when
- [ ] One ICP and one channel written down
- [ ] 25–50 scored leads in Twenty with verified sources
- [ ] Three outreach drafts in `outreach.md`
- [ ] Per-lead UTM links saved on signup in Neon
- [ ] First Friday report logged
```
