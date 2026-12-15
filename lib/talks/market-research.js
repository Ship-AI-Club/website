import { ABOUT_SLIDE, JOIN_ROOM_SLIDE, PARTNER_SLIDE, FOUNDER_WEEKEND_SLIDE, COMMUNITY_CLOSE_SLIDE, takeHomeSlide, WORKUITY } from "./shared.js";

const SLUG = "market-research";

const SECTIONS = [
  "Customer and moment",
  "Size of the problem",
  "Competitors",
  "What people say",
  "Money",
  "Five interviews",
  "Decision",
];

const live = (now, cue, tip, you = false) => ({
  now,
  cue,
  tip,
  you,
  doc: "RESEARCH.md",
  sections: SECTIONS,
});

const DOC_RULES = `Read RESEARCH.md. Preserve its headings, tables, formulas and decision criteria. Edit only the requested sections, show what changed, then stop.

Label every claim:
- [data] a verified figure or fact with a source URL and the date you read it
- [opinion] an exact short quote from one person with a traceable link (no usernames)
- [inference] a conclusion, pointing at the evidence it rests on
- [assumption] an unverified financial or usage estimate to replace later

Never invent numbers, quotes, competitors or interviews. If something cannot be verified, write "unknown".`;

const TREG_RULES = `For live external data, use Treg (catalog_search / catalog_get first). State estimated spend before any batch call, keep cumulative Treg spend under $0.25 across this entire research run, set max_cost_usd within the remaining budget, and report actual spend after calling. If Treg is not connected, fall back to built-in web search and fetch, skip blocked sites, and record gaps as "unknown".`;

const withDocRules = (body) => `${DOC_RULES}\n\n${body}`;
const withTregRules = (body) => `${DOC_RULES}\n\n${TREG_RULES}\n\n${body}`;

const RESEARCH_MD = `# What's for Dinner - RESEARCH.md

Is anyone hungry for this? Fill this in before writing any code. Every claim gets a label:
- [data] a number or fact with a source link and the date you read it
- [opinion] what one person said, with a traceable link (no usernames)
- [inference] what we think it means, with the evidence it rests on
- [assumption] an unverified estimate to replace with measured data later

Never invent a number, a quote, a competitor or an interview. If we can't verify it, write "unknown".

## 1. The customer and the moment
- Who: [one sentence, specific enough to find five of them this week]
- The moment: [when and where they'd open the app]
- What they do today instead: [takeout, the same three meals, scrolling recipes...]
- What it costs them: [time, money, waste, stress - label each]
- Where to find five of them this week: [3 verified public communities, participation rules, one screening question]

## 2. Size of the problem
- How many people are in this moment, and how often: [data] (source, year, population)
- What they spend on the alternative: [data] (source, year)
- Signs it's growing or shrinking: [data] (source, date range)
- Direct evidence vs. proxy: [inference] (note what's still unknown)
- Places to look: BLS American Time Use Survey (bls.gov/tus), USDA ERS food spending, Google Trends via Treg

## 3. Competitors
| App | What it does | Price model | Best review theme | Worst review theme | Store ID / Link |
|---|---|---|---|---|---|
| [verified name] | | | [opinion] | [opinion] | |

Only apps you opened on a live website or verified App Store / Google Play listing. Save store IDs so Treg can pull real reviews. Note any that shut down.

## 4. What people say
- Top five pains, each with two or more exact [opinion] quotes (<25 words, no usernames) and links (Reddit, App Store, Google Play, X)
- What they've already tried, and why it didn't stick
- Words they use for the problem (reuse these in the copy later)

## 5. Five interviews
| # | Participant | Date | Biggest pain | What they do now | Asked to try unprompted? | Would pay draft price? |
|---|---|---|---|---|---|---|
| 1 | P1 | | | | yes / no | yes / no / maybe |

Patterns across completed interviews: [inference], citing participant IDs. Never invent missing rows.

## 6. Money
Who pays, how, at what price, and does the margin hold? Fill this in before the interviews, so the draft price gets tested in them. Every number is [data] with a link and the date you read it, or [assumption] to replace later.

### Pricing model
How people get value: [how often they'd use it, e.g. most weeknights, or a few times a month]

| Model | Fits how they get value? | Protects the margin? |
|---|---|---|
| Subscription with a monthly allowance | | |
| Credits or packs | | |
| Freemium: a free limit, then a plan | | |
| One-time purchase | | |

Pick: [model], because [one line pointing at the evidence above]

### Competitor pricing
| App | Plan | Price (as shown) | Billing period | Free limit | Link | Date checked |
|---|---|---|---|---|---|---|
| [verified name] | | | | | | |

Only prices read directly on the app's own pricing page or live store listing. "Unknown" is a fine answer.

### Cost per dinner request
Formula: cost per request = (input tokens x input rate + output tokens x output rate) / 1,000,000 x retry factor

| Assumption | Value | Source |
|---|---|---|
| Input tokens per request (instructions + ingredients) | 800 | [assumption], replace with the measured average once the MVP logs real calls |
| Output tokens per request (three recipes) | 900 | [assumption], same |
| Retry factor | 1.25 | [assumption] |
| Model rate per 1M tokens, in / out | $3.00 / $15.00 | [assumption], replace with your model's rate from vercel.com/ai-gateway/models and the date you read it |
| Hosting + database per paying user, per month | $0.25 | [assumption] |
| Hosting + database per free user, per month | $0.10 | [assumption] |
| Card fee | 2.9% + $0.30 | stripe.com/pricing, US domestic cards, read Nov 2026 |
| Stripe Billing fee | 0.7% of Billing volume | stripe.com/pricing, pay as you go, read Nov 2026 |
| Draft price | $5 / month | [assumption], the price we test in the interviews |
| Free limit | 10 requests / month | [assumption] |
| Fair-use cap on the plan | 60 requests / month | [assumption], about two a night |

Cost per request = (800 x $3.00 + 900 x $15.00) / 1,000,000 x 1.25 = $0.019875 (~$0.0199)

### Margin at the draft price
Formulas:
- AI cost = requests x $0.019875
- Fees = price x 2.9% + $0.30 + price x 0.7% = $0.48 on $5
- Gross profit = price - AI cost - hosting - fees
- Margin = gross profit / price

| User | Requests / month | Revenue | AI cost | Hosting | Fees | Gross profit | Margin |
|---|---|---|---|---|---|---|---|
| Typical | 20 | $5.00 | $0.40 | $0.25 | $0.48 | $3.87 | 77.4% |
| Heavy, at the cap | 60 | $5.00 | $1.19 | $0.25 | $0.48 | $3.08 | 61.6% |
| Heavy, no cap | 300 | $5.00 | $5.96 | $0.25 | $0.48 | -$1.69 | -33.9% |
| Free, at the limit | 10 | $0.00 | $0.20 | $0.10 | $0.00 | -$0.30 | - |

Target: 70% or better on every paid capped row (at $5 with these assumptions, 38 requests/month is the highest cap that holds 70%, at 70.3%). Any paid capped row under 70% gets a lower cap, a cheaper model or a new price. Fix chosen: [which one, and why]
The free tier costs $0.30 per free user a month at the limit. Count it as a cost of getting customers.

### Limits
- Free limit: [10 requests a month], then a friendly message, never an error
- Fair-use cap: [38 or updated cap a month], checked on the server, not only in the UI
- Track AI calls per user from day one, so every assumption above gets replaced with a real number

### Willingness to pay
From the five interviews, in their words:

| # | What they spend on the alternative now | Exact reaction to the draft price | Would pay? |
|---|---|---|---|
| P1 | | | yes / no / maybe |

- [inference] The price that holds up, and which participant IDs support it:

## 7. Decision
Criteria, written before the interviews:
- Go: at least 3 of 5 describe the 6pm problem unprompted, at least 2 ask to try it unprompted, at least 2 of 5 say they'd pay the draft price, and every paid capped row holds 70% margin or better
- Pivot: the pain is real but the moment, the customer or the price is different
- Stop: fewer than 2 of 5 feel the pain, a free app already solves it well, or no price that 2 of 5 would pay keeps every paid capped row at 70% margin or better

Decision: [go / pivot / stop / pending]
Why: [three lines, each pointing at specific labeled evidence above]
Weakest evidence: [what could reverse this call]
What carries into the spec: [user, moment, the one job, what's out of scope, the pricing model, the free limit, the fair-use cap, and "track AI calls per user from day one"]

## Done when
- [ ] The customer and the moment fit in two sentences, with three verified places to recruit five interviews
- [ ] Every factual number has a source link and date; every estimate has a labeled assumption or formula
- [ ] Competitors are real, verified apps with live links and store IDs
- [ ] Competitor prices are cited with a link, billing period and date
- [ ] Cost per request and the margin table are worked from labeled assumptions
- [ ] Five real interviews are written up, each with an exact reaction to the draft price
- [ ] Go, pivot or stop, decided against criteria written in advance
`;

const DECK = {
  title: "Find the Customer",
  includeRoiSlide: false,
  includeShowcaseSlide: false,
  visual: true,
  slides: [
    {
      title: "",
      layout: "checklist",
      diagram: "stage",
      stage: {
        scene: "swell",
        dark: true,
        logo: true,
        kicker: "FOUNDERS NIGHT · PART 1 · TUE DEC 15",
        lines: ["Find the"],
        em: "Customer",
        body: "Is anyone hungry for this, and will they pay? Live in Claude Code + Treg.",
      },
    },
    ABOUT_SLIDE,
    JOIN_ROOM_SLIDE,
    PARTNER_SLIDE,
    {
      title: "Tonight",
      layout: "checklist",
      diagram: "result",
      items: [
        { title: "Research", body: "Customer, size, competitors & real pain." },
        { title: "Price", body: "Cost per dinner & the 70% margin cap." },
        { title: "Interview", body: "Find five real people. Test the price." },
        { title: "Decide", body: "Go, pivot or stop against rules set first." },
      ],
    },
    {
      title: "One file drives the night",
      layout: "checklist",
      diagram: "doc",
      doc: {
        file: "RESEARCH.md",
        sections: [
          { h: "01 Customer", lit: true, lines: ["6pm, the fridge is open, nothing looks like dinner."] },
          { h: "02–04 Market", lines: ["Primary data, verified competitors, real Reddit & store quotes."] },
          { h: "06 Money", lines: ["Live competitor prices, cost per dinner, safe monthly cap."] },
          { h: "07 Done when", lines: ["[ ] Every fact sourced & dated", "[ ] Paid capped margin >= 70%", "[ ] Go, pivot or stop"] },
        ],
      },
      takeaway: "Start from RESEARCH.md on the talk page, then edit it in place inside Claude Code.",
    },
    {
      title: "",
      layout: "checklist",
      diagram: "trick",
      trick: {
        line: "Make it show its sources,",
        em: "or say unknown.",
        type: "Label every claim [data], [opinion] or [inference]. If you can't find it, write \"unknown\".",
      },
    },
    {
      title: "Name the customer and the moment",
      layout: "checklist",
      diagram: "demo",
      live: live(0, "Live in Claude Code", "Start too broad on purpose. Make it push back one question at a time."),
      demo: {
        label: "claude · ~/whats-for-dinner",
        lines: [
          { who: "you", text: "\"Busy people who cook.\"" },
          { who: "claude", text: "That's everyone. Who specifically opens the fridge at 6pm?" },
          { who: "you", text: "Two working parents, kids hungry, 20 minutes to cook." },
          { who: "out", text: "→ Editing §1 of RESEARCH.md in place" },
        ],
      },
      promptLabel: "the customer interview",
      prompt: withDocRules(`We're researching What's for Dinner before building it: type what's in your fridge, get three dinners you can make tonight. Help me define who it's for.

Interview me one question at a time and wait for each answer. Cover:
- Who exactly the customer is (specific enough to find five of them this week)
- The moment they'd open the app
- What they do today instead
- What that costs them in time, money, waste or stress

Push back when an answer is so broad it describes everyone. Treat my answers as [opinion] or [inference] until we verify them with sources.

Update only Section 1 of RESEARCH.md in my words, then stop and wait for my OK. No external calls yet.`),
      promptPreview: "Interview me one question at a time until the customer fits in two sentences. Push back on broad answers, then fill §1 of RESEARCH.md.",
    },
    {
      title: "Five live reads, under two cents",
      layout: "checklist",
      diagram: "calls",
      calls: [
        { name: "Google search (SERP)", id: "treg.google.serp.organic", price: "$0.00038 – $0.015" },
        { name: "Read any pricing page", id: "treg.web.extract", price: "$0.00025 – $0.01" },
        { name: "Reddit posts", id: "scrapecreators.reddit.search.posts", price: "$0.00188" },
        { name: "App Store & Play reviews", id: "litescrape.app_store.reviews", price: "$0.00015" },
        { name: "Google Trends", id: "treg.google.keywords.trends", price: "$0.0012 – $0.015" },
      ],
      promptLabel: "connect Treg in Claude Code",
      prompt: `Connect Treg so Claude Code can read live sources without managing vendor API keys.

Option A — in Claude Code (slash commands, one at a time):
1. /plugin marketplace add superdesigndev/treg
2. /plugin install treg@treg
3. /mcp  -> select plugin:treg:treg -> Authenticate

Option B — paste this prompt directly into Claude Code:
Set up Treg using https://treg.to/llms.txt. Verify the connection and run catalog_search for Reddit post search and App Store reviews. Show me the per-call prices, and don't make any paid calls yet.

No Treg tonight? Every prompt below falls back to Claude Code's built-in web search and fetch — skip blocked pages and mark gaps "unknown".`,
      promptPreview: "Install the Treg MCP plugin (/plugin marketplace add superdesigndev/treg) or ask Claude Code to set up treg.to/llms.txt. Cap spend at $0.25.",
      promptDestination: "Claude Code",
      takeaway: "No vendor API keys. Cap the whole research run at $0.25.",
    },
    {
      title: "Size it with primary sources",
      layout: "checklist",
      diagram: "demo",
      live: live(1, "Live in Claude Code + Treg", "Open the primary page. Check the year and who's in the denominator."),
      demo: {
        label: "claude · ~/whats-for-dinner · treg",
        lines: [
          { who: "out", text: "→ treg.google.serp.organic · BLS + USDA primary tables" },
          { who: "out", text: "→ treg.google.keywords.trends · 5-year demand check" },
          { who: "claude", text: "Separating direct figures from proxies; gaps marked unknown." },
        ],
      },
      promptLabel: "size the problem",
      prompt: withTregRules(`Fill Section 2 (Size of the problem) in RESEARCH.md.

1. Use treg.google.serp.organic and treg.web.extract to find primary data from BLS American Time Use Survey (bls.gov/tus) and USDA Economic Research Service (ers.usda.gov) on weeknight meal prep time, food-away-from-home spending, and household food waste.
2. Check treg.google.keywords.trends to see whether search interest in meal-idea / fridge-recipe queries is growing or shrinking.
3. For every figure, quote the exact value, year, population/denominator, and source URL.
4. Clearly separate direct evidence from broad proxies. Any math on sourced numbers must be labeled [inference] with its formula.

List which part of our target market is still "unknown", report total Treg spend so far, and stop for my review.`),
      promptPreview: "Pull primary BLS and USDA figures + Google Trends via Treg. Quote exact values, years and denominators; mark proxies and unknowns.",
    },
    {
      title: "Tear down live competitors",
      layout: "checklist",
      diagram: "demo",
      live: live(2, "Live in Claude Code + Treg", "No live link, no row. Save store IDs now so reviews work next."),
      demo: {
        label: "claude · ~/whats-for-dinner · treg",
        lines: [
          { who: "out", text: "→ treg.web.extract · verifying live sites & store IDs" },
          { who: "claude", text: "3 live competitors verified. Strongest reason not to switch:" },
          { who: "claude", text: "Free recipe sites work fine if you don't mind scrolling." },
        ],
      },
      promptLabel: "the competitor teardown",
      prompt: withTregRules(`Fill Section 3 (Competitors) in RESEARCH.md with up to four close competitors (ingredient-to-recipe apps, meal planners, AI recipe generators).

1. Use treg.google.serp.organic and treg.web.extract to verify every competitor has a live website or live App Store / Google Play listing. Never list an app from memory. Note any that shut down, with a source.
2. Record what it does, its visible pricing model (or "unknown"), its live URL, and its App Store / Google Play ID so we can pull real reviews in the next step. Leave the review theme columns "unknown" until we read actual reviews.
3. Below the table, write three [inference] lines: where What's for Dinner is different, where it's the same, and the strongest reason a customer would stay with an existing option.

Report Treg spend, show the table, and stop for my OK before writing the inferences.`),
      promptPreview: "Find close competitors via Treg, verify live sites and App Store / Play IDs, then show the table and strongest reason people won't switch.",
    },
    {
      title: "Mine Reddit and app reviews",
      layout: "checklist",
      diagram: "demo",
      live: live(3, "Live in Claude Code + Treg", "Blocked site? Buy the read for a fifth of a cent—then expand one thread's comments."),
      demo: {
        label: "claude · ~/whats-for-dinner · treg",
        lines: [
          { who: "out", text: "→ scrapecreators.reddit.search.posts + full comments" },
          { who: "out", text: "→ litescrape.app_store.reviews · 1–3★ competitor pain" },
          { who: "claude", text: "Showing 1 raw source verbatim before grouping top 5 pains." },
        ],
      },
      promptLabel: "mine Reddit and app reviews",
      prompt: withTregRules(`Fill Section 4 (What people say) and update the review theme columns in Section 3 of RESEARCH.md.

1. Search Reddit with scrapecreators.reddit.search.posts for people describing the 6pm "what's for dinner" problem in their own words, then expand the top 2–3 threads with crawl4ai.reddit.post.comments so we read real discussions, not just headlines.
2. Pull real App Store and Google Play reviews for the verified store IDs in Section 3 using litescrape.app_store.reviews and litescrape.google_play.reviews.
3. Show me one verbatim thread/review excerpt first so we can verify the source live.
4. Group up to five recurring pains. Back each with two exact quotes (<25 words, no usernames) labeled [opinion] with a direct link. Note what people tried, why it didn't stick, and the exact words they use.

If a site fails even through Treg, tell me which URL failed and ask me to paste it. Report Treg spend and stop.`),
      promptPreview: "Search Reddit + comments and pull real App Store / Google Play reviews via Treg. Show one raw source live, then group top 5 pains with exact quotes.",
    },
    {
      title: "",
      layout: "checklist",
      diagram: "trick",
      trick: {
        line: "Stress-test the price,",
        em: "before you write code.",
        type: "At $5/mo, solve for the highest monthly cap that still keeps 70% gross margin.",
      },
    },
    {
      title: "Work out the money",
      layout: "checklist",
      diagram: "demo",
      live: live(4, "Live in Claude Code + Treg", "Read live pricing pages, label every assumption, and test the heavy-user cap."),
      demo: {
        label: "claude · ~/whats-for-dinner · treg",
        lines: [
          { who: "out", text: "→ treg.web.extract · competitor pricing pages + stripe.com/pricing" },
          { who: "out", text: "→ $0.0199/dinner · 60 req/mo = 61.6% margin (under 70%)" },
          { who: "you", text: "What's the highest cap at $5 that holds 70%?" },
          { who: "out", text: "→ 38 requests/mo (70.3% margin) · updating §6" },
        ],
      },
      promptLabel: "price it before you build",
      prompt: withTregRules(`Fill Section 6 (Money) in RESEARCH.md — everything except Willingness to pay (which comes from interviews).

1. Competitor pricing: use treg.web.extract on each verified competitor's pricing page or store listing. Record plan, price, billing period (flag annual-billed monthly equivalents), free limit, link and today's date. Hidden price = "unknown".
2. Pricing model: ask me how often our customer would use the app, fill the 4-model comparison table, recommend one in two lines, and wait for my OK.
3. Cost per dinner request: start from the labeled assumptions in RESEARCH.md (800 in, 900 out, 1.25 retry). Check vercel.com/ai-gateway/models (or ask me to paste current rates) and verify stripe.com/pricing via treg.web.extract. Never use rates from memory.
4. Margin stress-test: calculate unrounded cost per request and all four usage rows (20, 60, 300, and 10 free). Flag any paid capped row below 70% margin.
5. Solve for the highest whole-number monthly cap at $5 that holds 70% margin, and compare three fixes: lowering the cap, switching to a cheaper model, or raising the price. Show free-tier cost separately.

Wait for my choice before updating the Limits section.`),
      promptPreview: "Extract live competitor pricing + Stripe fees via Treg, compute cost per dinner, and solve for the safe cap that holds 70% gross margin.",
    },
    {
      title: "Find five people and interview them",
      layout: "checklist",
      diagram: "demo",
      live: live(5, "Your turn", "Ask about last night, not the future. Set Go/Pivot/Stop before you hear an answer.", true),
      demo: {
        label: "claude · ~/whats-for-dinner",
        lines: [
          { who: "out", text: "→ 3 verified communities + screening ask added to §1" },
          { who: "out", text: "→ interview-script.md: 8 questions about last night" },
          { who: "claude", text: "§7 Go/Pivot/Stop bar locked. Ready for real notes." },
        ],
      },
      promptLabel: "find 5 people & write the script",
      prompt: withDocRules(`Read Sections 1, 4, 6 and 7 of RESEARCH.md. Help me actually find five customers and interview them.

1. Where to find five people this week: suggest three specific public communities (subreddits, local groups, parenting/cooking forums) where our §1 customer already talks about this problem. Verify each community's rules, and write one screening question plus a neutral, non-pitch invitation under Section 1. Do not scrape personal contact details or send anything.
2. Create interview-script.md: a 15-minute script with a one-line consent ask and eight open questions about the last time they decided what to make for dinner. Ask about past behavior and what they actually spent when they ordered takeout. Introduce the app and our draft price only in the last two questions ("Would you pay that? What would make it a no?"). Check your own script for leading questions and remove them.
3. Show the existing Go, Pivot and Stop criteria in Section 7 and wait for my OK before any interviews.
4. Stop here. After I paste real anonymized notes, fill Section 5 and Section 6 (Willingness to pay) using participant IDs (P1–P5), recording exact price reactions and whether they asked to try it unprompted. Never fabricate or simulate missing interviews.`),
      promptPreview: "Find 3 verified places to recruit 5 customers, write a non-leading 15-min interview script, lock §7 criteria, then log only real notes.",
    },
    {
      title: "Go, pivot or stop",
      layout: "checklist",
      diagram: "demo",
      live: live(6, "Your call", "Ask Claude to make the strongest case against its own recommendation.", true),
      demo: {
        label: "claude · ~/whats-for-dinner",
        lines: [
          { who: "out", text: "→ Auditing §7: pain · asked to try · $5 WTP · >=70% margin" },
          { who: "claude", text: "Listing weakest evidence & what would reverse the call." },
          { who: "out", text: "→ Open rows stay pending — never fake a Go." },
        ],
      },
      promptLabel: "make the call",
      prompt: withDocRules(`Audit RESEARCH.md against the unchanged Go, Pivot and Stop criteria in Section 7. No external calls.

1. Count the evidence for every condition separately: unprompted 6pm pain, unprompted request to try it, willingness to pay the draft price, and paid capped margin >= 70%.
2. If fewer than five real interviews are logged, show what's proven so far, name the missing test, and leave Decision as "pending".
3. Otherwise recommend Go, Pivot or Stop in one line, followed by three reasons pointing at specific labeled items in RESEARCH.md.
4. Make the strongest evidence-based case AGAINST your own recommendation and state what would reverse the call.
5. If Go or Pivot, write "What carries into the spec": user, moment, the one job, three things out of scope, pricing model, free limit, fair-use cap, and "track AI calls per user from day one".

The call is mine. Wait for my decision, then update Section 7 and tick off only the Done when items actually satisfied.`),
      promptPreview: "Audit RESEARCH.md against the §7 bar we set first, argue the strongest counter-case, leave gaps pending, and hand off the spec.",
    },
    {
      title: "",
      layout: "checklist",
      tone: "bonus",
      diagram: "stage",
      stage: {
        scene: "harbor",
        dark: true,
        kicker: "BONUS ROUND",
        lines: ["Time on the clock?"],
        em: "Pull live X via Treg.",
      },
    },
    {
      title: "Real-time X sentiment, verified",
      layout: "checklist",
      tone: "bonus",
      diagram: "demo",
      live: live(7, "Live in Claude Code + Treg", "Skip the login wall with Treg—still inspect the real post before citing."),
      demo: {
        label: "claude · ~/whats-for-dinner · treg",
        lines: [
          { who: "out", text: "→ treg.x.search.posts · live \"what's for dinner\" complaints" },
          { who: "claude", text: "Verified dates & permalinks added as [opinion] to §4." },
          { who: "claude", text: "1 [inference] line: does X agree with Reddit & interviews?" },
        ],
      },
      promptLabel: "the X sentiment check",
      prompt: withTregRules(`Cross-check Section 4 (What people say) with live posts from X.

1. Use treg.x.search.posts (or getxapi.x.search.posts) within our remaining $0.25 Treg budget to search recent first-person complaints about deciding what to make for dinner or frustrations with recipe/meal apps.
2. Inspect the exact returned post text, date and permalink. Deduplicate reposts and skip ads or brand accounts.
3. Add only verified, traceable posts to Section 4 as short [opinion] quotes (<25 words, no usernames) with permalinks.
4. Write one [inference] line on whether X confirms or contradicts what we found on Reddit and in app reviews.

Fallback without Treg: search in Grok (grok.com), open every link in your browser yourself to confirm it exists, then paste only the confirmed posts into Claude Code.`),
      promptPreview: "Search live X posts via treg.x.search.posts, deduplicate real permalinks, add verified quotes to §4, and check against Reddit.",
      takeaway: "Next: Build the MVP, Tue Jan 5.",
    },
    takeHomeSlide(SLUG),
    FOUNDER_WEEKEND_SLIDE,
    COMMUNITY_CLOSE_SLIDE,
  ],
};

export const TALK = {
  slug: SLUG,
  series: 1,
  eventTitle: "Find the Customer",
  key: "Customer",
  summary: "Is anyone hungry for this, and will they pay? Live in Claude Code + Treg.",
  copy: "Tonight we run live demos in Claude Code with Treg to find real customers, pull Reddit threads, App Store reviews and live pricing pages for under $0.25, stress-test a $5 plan's margin, and build a complete RESEARCH.md before writing a line of code.",
  ...WORKUITY,
  startISO: "2026-12-15T17:00:00-07:00",
  endISO: "2026-12-15T19:00:00-07:00",
  dateLabel: "Tue Dec 15, 2026",
  timeLabel: "5:00 - 7:00 PM MST",
  rsvp: [
    { label: "RSVP on Luma", href: "https://luma.com/hx2k45ks" },
    { label: "RSVP on Meetup", href: "https://www.meetup.com/shipai/events/317558876/" },
  ],
  steps: [
    { title: "Research", body: "Customer, primary data, verified competitors, Reddit & store reviews via Treg." },
    { title: "Price", body: "Live competitor pricing, cost per dinner, and the safe 70% margin cap." },
    { title: "Interview", body: "Where to find five real people, a non-leading script, and real price reactions." },
    { title: "Decide", body: "Go, pivot or stop against criteria set before the interviews." },
  ],
  stepsLede: "Twenty minutes of AI news, then live Claude Code + Treg demos filling RESEARCH.md on screen, then five-minute demos from the room.",
  closing: ["Bring an idea.", "Leave with evidence and a price."],
  example: {
    name: "What's for Dinner",
    heading: ["Tonight's", "research."],
    lede: "Copy this template into RESEARCH.md before starting Claude Code, then edit it in place with the prompts below. Every claim is labeled, Treg spend stays capped under $0.25, and the decision is audited against rules set in advance.",
    file: "RESEARCH.md",
    pitch: "Before building an app that turns your fridge into dinner, find out who has the problem, where to find five of them this week, what one dinner costs us to make, and whether a $5 price holds a 70% margin.",
    jobLabel: "The question",
    job: "Is anyone hungry for What's for Dinner, and will they pay for it?",
    stack: ["Claude Code", "Treg", "BLS + USDA", "Reddit", "App Store + Play", "Google Trends", "AI Gateway", "Stripe"],
    doneLabel: "Done when",
    done: [
      "The customer and moment fit in two sentences, with three places to recruit five interviews",
      "Every factual number has a source link and date; every estimate is a labeled assumption",
      "Competitors and prices are verified from live pages and store IDs",
      "Cost per dinner and the paid capped margin (>= 70%) are stress-tested",
      "Five real interviews are written up, and Go/Pivot/Stop is audited against rules set first",
    ],
    spec: RESEARCH_MD,
    specLabel: "The full RESEARCH.md",
    specDestination: "a RESEARCH.md file",
  },
  toolsLede: "Claude Code runs the prompts and updates RESEARCH.md. Treg brings in live web, Reddit, store reviews and X data without API keys. You inspect the sources and make the call.",
  tools: [
    { name: "Claude Code", job: "Runs the prompts, edits RESEARCH.md in place, challenges weak evidence", cmd: "curl -fsSL https://claude.ai/install.sh | bash", href: "https://code.claude.com/docs/en/setup" },
    { name: "Treg", job: "4,400+ live APIs (Reddit, App Store, X, SERP, Trends) with spend caps and no vendor keys", cmd: "set up treg — https://treg.to/llms.txt", href: "https://treg.to" },
    { name: "American Time Use Survey", job: "Primary BLS data on time spent cooking and eating", cmd: "bls.gov/tus", href: "https://www.bls.gov/tus/" },
    { name: "USDA ERS", job: "Primary US household food spending and away-from-home data", cmd: "ers.usda.gov", href: "https://www.ers.usda.gov/" },
    { name: "Reddit via Treg", job: "First-person complaints and full thread comments without blocks", cmd: "scrapecreators.reddit.search.posts", href: "https://www.reddit.com/r/Cooking/" },
    { name: "App Store & Play via Treg", job: "Live competitor reviews pulled directly by verified store ID", cmd: "litescrape.app_store.reviews", href: "https://treg.to" },
    { name: "Google Trends via Treg", job: "Check whether search interest is growing or shrinking", cmd: "treg.google.keywords.trends", href: "https://trends.google.com" },
    { name: "X Search via Treg", job: "Real-time sentiment with dates and permalinks, no login wall", cmd: "treg.x.search.posts", href: "https://treg.to" },
    { name: "Vercel AI Gateway", job: "Live model input and output rates per million tokens", cmd: "vercel.com/ai-gateway/models", href: "https://vercel.com/ai-gateway/models" },
    { name: "Stripe", job: "Current card processing and recurring Billing fees", cmd: "stripe.com/pricing", href: "https://stripe.com/pricing" },
  ],
  deck: DECK,
};
