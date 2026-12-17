---
name: growth-engineering
description: Define five measurable lifecycle stages in GROWTH.md, wire PostHog events and a PostHog MCP dashboard, find the biggest funnel leak, ship one feature-flag experiment, and set up a compliant Resend at-risk email loop.
---

# Growth Engineering

Turn signups into repeat users by measuring five lifecycle stages, fixing the single biggest drop-off behind a feature flag, and nudging quiet users back. Everything lives in `GROWTH.md`.

## Rules

1. **Read `SPEC.md` and `GTM-PLAN.md` first** if they exist.
2. **Privacy first:** identify users by `user_id` only. Never send emails, card photos, or private user content as analytics event properties.
3. **One leak, one experiment.** Name the biggest drop-off with real numbers before writing any experiment code. Never change five things at once.
4. **Never call a winner early.** Lock sample size and decision date before turning on a feature flag.
5. **Compliant email only:** every lifecycle email must have a working one-click unsubscribe link, `List-Unsubscribe` headers, a physical postal address footer, and a 30-day send cooldown.

---

## Step 1: Define the five stages (`GROWTH.md`)

Ask the founder one question at a time to define each stage as a concrete event or SQL query (for example, on `TCGPal.app`):
1. **Acquisition:** `signed_up` (server-side, carrying `utm_source` and `utm_content`).
2. **Activation:** first `card_scanned` or core job completed within 24 hours of signup.
3. **Engagement:** completes the core job at least once in a given week.
4. **Retention:** still completing the core job in week 4 after signup.
5. **Churn (and at risk):** 14 days quiet = churned; 10–13 days quiet = at risk.

Write `GROWTH.md` with the stage table, event spec (server vs. client, properties), dashboard list, and Done-when checklist. Wait for an OK.

---

## Step 2: Wire PostHog events and build one dashboard

1. **PostHog setup:** have the founder run `npx @posthog/wizard` in their terminal. Wire server-side capture with `posthog-node` for core server events (`signed_up`, core job succeeded, core job failed), flush before returning, and call `identify(user.id)` on the client after sign-in.
2. **Verify live:** sign up one test account, run the core action once, and confirm events arrive in PostHog with clean properties.
3. **PostHog MCP dashboard:** have the founder run `npx @posthog/wizard mcp add`, restart Claude Code, and log in. Create one dashboard with:
   - Activation funnel (`signed_up` → first core action)
   - Weekly active users
   - Week-4 cohort retention
   - Activation and week-4 retention grouped by `utm_content`
4. Add a small SQL query against Neon for exact at-risk (10–13d) and churned (14d+) counts.

---

## Step 3: Name the biggest leak and ship one experiment

1. Pull 30-day stage-to-stage conversion numbers from PostHog and Neon. Name the single biggest drop-off (flag if sample size is still too small to trust) and list 3 evidence-backed causes from events or session replays. Log it in `GROWTH.md` before changing any code.
2. **One experiment:** write hypothesis, single metric, 50/50 split on new signups, minimum sample/duration (for example, 100 signups per variant or 2 weeks), and decision date.
3. Create the draft feature flag and experiment via PostHog MCP, wait for founder OK, build the variant cleanly behind the flag (leaving control untouched), verify both variants at 390px phone width, and log the start date in `GROWTH.md`.

---

## Step 4: Catch quiet users with one Resend email

1. Have the founder verify their sending domain in Resend and add `RESEND_API_KEY` to `.env.local` (never print it).
2. Add an `email_opt_out` column and a one-click unsubscribe route that sets it immediately.
3. Build a `CRON_SECRET`-protected daily route (`/api/at-risk`, scheduled with Vercel Cron) that finds activated users quiet for 10–13 days who have not opted out and were not emailed in the last 30 days.
4. Send a two-sentence nudge with one tracked link (`?utm_source=email&utm_campaign=at-risk`), the one-click unsubscribe link, `List-Unsubscribe` + `List-Unsubscribe-Post: List-Unsubscribe=One-Click` headers, and a physical postal address footer. Record every send.
5. Test against a single test inbox first and confirm the footer and unsubscribe link work.

---

## Step 5: Monday review and source feedback loop

Every Monday, pull and append to `GROWTH.md`:
1. All five stage numbers next to last week's.
2. Experiment status (users per variant, metric, whether the decision rule is met; never call early).
3. At-risk email stats (sent, clicks back to app, unsubscribes).
4. **Retention by `utm_content`:** sort sources with 10+ signups by week-4 retention (not raw signups) and suggest one update to lead scoring in `GTM-PLAN.md`. Wait for an OK before editing.

---

## GROWTH.md template (create if missing)

```markdown
# <Product Name> - GROWTH.md

## Goal
Turn signups into weekly repeat users. Fix one leak at a time.

## Five stages
| Stage | Definition | Event / query |
|---|---|---|
| Acquisition | New account created | `signed_up` (with UTMs) |
| Activation | First core action within 24h | first core event |
| Engagement | Active in a given week | core event >= 1/week |
| Retention | Active in week 4 | week-4 cohort retention |
| Churn | Quiet 14+ days (at risk: 10–13d) | days since last core event |

## Biggest leak
[Stage, conversion rate, sample size, top 3 causes.]

## Active experiment
- Hypothesis:
- Metric & split: 50/50 on new signups
- Stop rule & decision date:
- Result: [running / keep / kill]

## At-risk email (Resend)
- Trigger: 10–13 days quiet, activated users only, max once per 30 days
- One-click unsubscribe + List-Unsubscribe headers + postal footer verified: [ ]

## Weekly review log
[Appended every Monday.]

## Done when
- [ ] Five stages defined and tied to `user_id` (no PII in properties)
- [ ] PostHog dashboard live (funnel, WAU, week-4 retention, by `utm_content`)
- [ ] Biggest leak named and one feature-flag experiment running
- [ ] At-risk Resend email tested with working unsubscribe and postal footer
- [ ] Monday review logged and fed back into `GTM-PLAN.md`
```
