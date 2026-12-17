---
name: build-the-mvp
description: Turn RESEARCH.md into a one-page SPEC.md, set up Next.js + Neon + Better Auth + Vercel AI Gateway with per-user AI cost logging, build slice by slice, polish at phone width, and ship live on Vercel.
---

# Build the MVP

Take a startup idea from `RESEARCH.md` to a live, working app on a Vercel URL in one focused session. Keep every decision inside `SPEC.md`.

## Rules

1. **Read `RESEARCH.md` first** if it exists. Carry over the customer, the moment, the one job, the free limit, the paid cap, and the rule to log every AI call per user.
2. **One page for `SPEC.md`.** If a feature is not needed to prove the one job, put it under Out of scope and do not build it.
3. **One step at a time.** Stop after each setup step and each vertical slice so the founder can open the app at phone width and check it.
4. **Never print or commit secrets.** Ask the founder to paste API keys into `.env.local` or add them in Vercel.
5. **Check limits on the server.** Free monthly limits and fair-use caps run on the server before calling any model, returning a friendly message instead of a raw error.

---

## Step 1: Write the one-page spec (`SPEC.md`)

Interview the founder **one question at a time** (or run `/grill-me` and `/to-spec` if Matt Pocock's skills are installed). Push back whenever an answer is vague or tries to pack two products into version one.

Cover:
1. **User and moment:** who opens it and when (for example, a card collector at a show checking a raw card in 30 seconds on `TCGPal.app`, or a B2B user running one workflow).
2. **The one job:** one sentence.
3. **Out of scope:** at least 5 things version one will not build.
4. **Screen:** the exact phone-first flow from sign-in to result to saved history.
5. **Data and money:** the tables needed, including an `ai_calls` table logging `user_id`, `model`, `input_tokens`, `output_tokens`, `cost`, and `created_at` on every call (including failures).
6. **Done when:** 5–6 concrete checks you can test with your own hands.

Write `SPEC.md` at the repo root (keep it to one page) and stop for an OK.

---

## Step 2: Set up the stack

Do these in order and pause whenever the founder needs to sign in:

1. **App scaffold:** create a Next.js App Router project with TypeScript and Tailwind CSS (`npx create-next-app@latest --ts --tailwind --app --eslint --use-npm --yes`) and move `SPEC.md` inside it.
2. **Database (Neon):** ask the founder to run `npx neon@latest init` so Neon's Postgres database, MCP server, and agent skills are wired up, and confirm `DATABASE_URL` is in `.env.local`.
3. **Auth (Better Auth):** install `better-auth` with email + password against Neon Postgres, generate `BETTER_AUTH_SECRET` in `.env.local`, and run its schema setup.
4. **AI (AI SDK + Vercel AI Gateway):** install `ai`, ask the founder to add `AI_GATEWAY_API_KEY` to `.env.local`, and check the current model ID on `vercel.com/ai-gateway/models` instead of guessing from memory.
5. **App tables:** create only the tables named in `SPEC.md` (the core result table plus `ai_calls`).

---

## Step 3: Build slice by slice

List the smallest vertical slices that get to every check under `Done when` (usually 4 slices: sign-in, core input + server AI route + `ai_calls` logging, result display + saved history, free-limit enforcement). Wait for an OK on the list.

For each slice:
1. Build only that slice. Do not add anything from Out of scope.
2. Run the app locally and tell the founder the exact URL and test case to check at phone width (390px).
3. Wait for feedback. When something differs from `SPEC.md`, quote the exact line in `SPEC.md`, explain why in one sentence, and fix only that.

---

## Step 4: Break it, polish, and ship live

1. **Stress-test the UI:** run `/break-ui` (if Emil Kowalski's skills are installed) or manually test worst-case data at 390px: long titles, empty states, failed API timeouts (15s timeout), rapid double-taps, and hitting the free monthly limit. Fix one issue at a time.
2. **Verify every check under `Done when`:** run through each box in `SPEC.md` and report pass or fail. Fix any failures before deploying.
3. **Deploy on Vercel:** push to GitHub, connect to Vercel (`npx vercel`), confirm `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `AI_GATEWAY_API_KEY` are set in Vercel environment variables, and verify the live production URL on a phone.

---

## SPEC.md template (create if missing)

```markdown
# <Product Name> - SPEC.md

## Problem
[Two lines from RESEARCH.md on the pain today.]

## User
[One sentence: who they are and the moment they open the app.]

## The one job
[One sentence.]

## Out of scope
- [No ...]
- [No ...]
- [No ...]
- [No ...]
- [No ...]

## Screen (phone first)
1. Sign up / sign in with email and password (Better Auth)
2. Core input screen
3. Structured result view
4. Saved history (private to the signed-in user)

## Data
- Better Auth user and session tables
- Core result table tied to `user_id`
- `ai_calls`: `id`, `user_id`, `model`, `input_tokens`, `output_tokens`, `cost`, `created_at`

## Money and limits
- Free limit from `RESEARCH.md`, checked on the server before every model call
- Friendly message at the limit, never a raw error

## Done when
- [ ] Sign up, sign in, and sign out work at 390px phone width
- [ ] Core job completes end-to-end in under 15 seconds
- [ ] Saved history stays private per account after refresh
- [ ] Every AI call writes an `ai_calls` row and the limit blocks extra calls on the server
- [ ] Live on a Vercel URL
```
