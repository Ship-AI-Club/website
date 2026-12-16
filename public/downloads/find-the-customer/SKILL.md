---
name: find-the-customer
description: Find a startup's first customers with Treg for under 50 cents (USD 0.50) and write the results to RESEARCH.md before building more. B2C track finds subreddits, posts by the rules, and interviews active signups (e.g. TCGPal.app). B2B track finds local businesses and their owners with the Treg People API.
---

# Find the Customer

Work out who the customer is, whether the pain is real, and what price works. Write everything into `RESEARCH.md` as you go.

## Rules

1. **Edit `RESEARCH.md` in place.** If it doesn't exist, create it from the template at the bottom. Keep its headings, tables and decision rules.
2. **Tag every claim:**
   - `[data]` a fact or number, with a live link and the date you read it
   - `[opinion]` a short exact quote (under 25 words, no usernames) with a link
   - `[inference]` what you think it means, and the evidence behind it
   - `[assumption]` a cost or usage guess to replace with real numbers later
3. **Never make things up.** No invented numbers, quotes, competitors, prices, leads or interviews. Write `unknown` instead.
4. **Treg budget: 50 cents (USD 0.50) total for the whole run.**
   - Check price and inputs with `catalog_search` / `catalog_get` before paying for a call.
   - Tell the founder the cost before any batch or any call over 1 cent (`USD 0.01`).
   - Always set `max_cost_usd` inside the remaining budget (especially on routed endpoints like `treg.people.email.find`, which otherwise default higher). Report total spend after each step.
   - No Treg? Use web search, skip blocked sites, write `unknown`.

---

## Step 1: Who and when (section 1)

Ask the founder **one question at a time**. Push back if an answer could describe everyone.

1. **Track:** B2C (an app for people, like `TCGPal.app`) or B2B (selling to businesses, like local card shops).
2. **Who:** specific enough to find 5 real people this week.
3. **The moment:** exactly when they reach for the product, or wish they had it.
4. **Today:** what they do instead, and what it costs them in time, money or mistakes.

Write section 1 in the founder's words. Stop and wait for an OK.

---

## Step 2: Market, competitors, real complaints (sections 2–4)

1. **Market size:** use `treg.google.serp.organic`, `treg.web.extract` and `treg.google.keywords.trends` for real numbers. Give the value, year, what it counts, and the link. Keep hard evidence apart from rough proxies.
2. **Competitors:** find 3–5. Confirm each one on a live site or store page, never from memory. Record the link, pricing, and **App Store / Google Play IDs**. Note any that shut down. Add 3 `[inference]` lines, including the best reason a customer would *not* switch.
3. **What people say:**
   - **Reddit:** `scrapecreators.reddit.search.posts` (~USD 0.00188/call), then `crawl4ai.reddit.post.comments` (~USD 0.0009/call) on the best threads.
   - **App reviews:** `litescrape.app_store.reviews` and `litescrape.google_play.reviews` (~USD 0.00015/call) with the store IDs above. Focus on 1–3 star reviews.
   - Show the founder **one raw source** before summarizing.
   - Group up to 5 pains, each with 2+ exact quotes and links, what people tried instead, and phrases worth reusing in copy.

Report Treg spend and stop.

---

## Step 3: Price and 70% margin (section 6, before interviews)

Set a draft price you can afford before you ask anyone about it.

1. **Competitor prices:** `treg.web.extract` on each pricing page or store listing. Record plan, price, billing (flag annual plans shown as monthly), free limit, link, date. Hidden price = `unknown`.
2. **Pricing model:** ask how often the customer gets value. Compare a monthly plan with an allowance, credits, a free tier, and one-time purchase. Recommend one and wait.
3. **Costs:** per user, add AI, API, hosting, and fees (Stripe `2.9% + 30 cents` plus `0.7%` Billing, or App Store `15–30%`). Tag unverified inputs `[assumption]`.
4. **Margin check:** four rows: typical paid user, heavy user at the cap, heavy user with no cap, free user at the limit. Flag any paid capped row under 70% and find the highest safe monthly cap, or compare a lower cap, a cheaper model, or a higher price. Let the founder choose.

---

## Step 4: Find people and book 5 interviews

Run the founder's track, or both if the product has both sides (like TCGPal and TCGPal Vendor).

### B2C: subreddits, a useful post, 5 active signups
1. **Find 5–8 communities** with `scrapecreators.reddit.search.posts` and `treg.web.extract` (e.g. `r/PokemonTCG`, `r/PokeInvesting`, `r/mtgfinance`, `r/BaseballCards`). Read each one's self-promo rules word for word. Flag the ones that ban it.
2. **Write 2 posts** that follow the rules and help first: a real scan and centering check, a free breakdown, or an honest "I built this for X, tell me what's wrong." No ad copy.
3. **Turn signups into interviews.** After someone signs up and actually uses it (e.g. scanned 3+ cards), send a short personal note asking for 15 minutes: what broke, what was slow, would they pay.
4. Save the communities, rules, posts and message in section 1.

### B2B: local businesses and owners, under 50 cents (USD 0.50)
1. **Local businesses:** ask for the city and category (e.g. `"trading card shop Phoenix AZ"`). Run `crawl4ai.google.serp.maps` (~USD 0.00023/call) for 20–30 businesses with websites.
2. **Find the owner:** for the best 15–25, run `crawl4ai.people.search` (~USD 0.00095/call; empty misses cost nothing).
3. **Enrich and find email:** `crawl4ai.people.enrich` (~USD 0.00095/call) and `crawl4ai.people.email.find` (~USD 0.00095/call) or `treg.people.email.find` with `max_cost_usd: 0.02`. If small local shops return no LinkedIn owner, pull their public shop contact email from their website.
4. **Verify free:** `treg.people.email.verify:free` (50 free a day). Keep only valid emails.
5. **Budget:** 25 leads × ~0.3 cents + free verify ≈ 8–25 cents. Stop before 50 cents (USD 0.50).
6. Save `leads.csv` (name, title, company, city, website, LinkedIn, verified email, source), summarize in `RESEARCH.md`, and write one short personal email. No mass sends. A person sends every message.

---

## Step 5: Interview script and real notes (sections 5–7)

1. Write `interview-script.md`: 15 minutes, a one-line consent opener, and 8 questions about what they actually did (or their first real session). Ask what they spend today. Only in the last two, ask about price: "Would you pay $X/mo? What would make it a no?" Cut any question that hints at the answer.
2. Set the **go / pivot / stop rules** in section 7 with the founder **before** any notes come in.
3. **Wait** for real, anonymized notes. Never fake an interview.
4. Log each person (P1–P5) in section 5 and in "Will they pay?" with their exact reaction to the price and whether they brought up the pain or asked to keep using it on their own.

---

## Step 6: Make the call (section 7)

1. Score `RESEARCH.md` against the section 7 rules, unchanged. Check each one on its own: raised the pain themselves, kept using it, would pay, paid capped margin 70%+.
2. Fewer than 5 real interviews? Show what's confirmed, name what's missing, and set Decision to **pending**.
3. Otherwise recommend **go**, **pivot** or **stop** in one line, with 3 reasons and their sources.
4. Make the best case against your own call, and say what would change it.
5. Let the founder decide. Then update section 7, write the `SPEC.md` handoff, and tick only the boxes that are really done.

---

## RESEARCH.md template (create if missing)

```markdown
# <Product Name> - RESEARCH.md

Tag every claim: `[data]` (link + date), `[opinion]` (exact quote under 25 words + link, no usernames), `[inference]` (what it means + evidence), `[assumption]` (a guess to replace). Never make up sources, leads or interviews. Write `unknown` for gaps.

## 1. The customer and the moment
- Track: [B2C / B2B / Both]
- Who: [one sentence, specific enough to find five of them this week]
- The moment: [exactly when they reach for it]
- What they do today:
- What it costs them: [time, money, mistakes]
- Where to find five this week: [B2C: subreddits + rules + post idea | B2B: city + category + People API filters]

## 2. Size of the problem
- How many people or businesses: [data] (source, year)
- What they spend on alternatives: [data] (source, year)
- Is demand growing: [data] (source, date range)
- What's solid vs. a guess: [inference]

## 3. Competitors
| Product | What it does | Pricing | What reviewers love | What reviewers hate | Store ID / link |
|---|---|---|---|---|---|
| | | | | | |

## 4. What people say
- Top five pains (each with 2+ exact quotes and links)
- What they tried and why it didn't stick
- The words they actually use

## 5. Five interviews
| # | Person | Source (B2C user / B2B lead) | Date | Biggest pain | What they use now | Want to keep using it? | Would pay the price? |
|---|---|---|---|---|---|---|---|
| 1 | P1 | | | | | yes / no | yes / no / maybe |

## 6. Money
### Pricing model
| Model | Matches how they get value? | Protects margin? |
|---|---|---|
| Monthly plan with allowance | | |
| Credits / packs | | |
| Free tier, then paid plan | | |
| One-time purchase | | |

### Competitor pricing
| Product | Plan | Price | Billing | Free limit | Link | Date checked |
|---|---|---|---|---|---|---|
| | | | | | | |

### Cost and margin at the draft price
| User | Usage / month | Revenue | AI/API cost | Hosting | Fees | Gross profit | Margin |
|---|---|---|---|---|---|---|---|
| Typical | | | | | | | |
| Heavy, at cap | | | | | | | |
| Heavy, no cap | | | | | | | |
| Free, at limit | | 0.00 | | | 0.00 | | - |

Goal: 70%+ margin on every paid plan with a cap.

### Will they pay?
| Person | Spends today | Exact reaction to the price | Would pay? |
|---|---|---|---|
| P1 | | | yes / no / maybe |

## 7. Decision
Rules (set before the interviews):
- Go: 3 of 5 bring up the pain on their own, 2 keep using it or ask to, 2 of 5 would pay, and every paid capped plan clears 70% margin
- Pivot: the pain is real, but the customer, channel or price is off
- Stop: fewer than 2 of 5 feel it, a free tool already solves it, or no price clears 70%

Decision: [go / pivot / stop / pending]
Why:
Best argument against:
What goes into SPEC.md:

## Done when
- [ ] Customer, moment and channel (communities or local leads) confirmed
- [ ] Every number has a link and date; every guess is tagged `[assumption]`
- [ ] Competitors and prices checked on live pages or store listings
- [ ] Cost and 70%+ capped margin confirmed
- [ ] Five real interviews logged with exact price reactions
- [ ] Go, pivot or stop checked against the rules you set first
```
