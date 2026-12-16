import { PARTNER_SLIDE, takeHomeSlide, WORKUITY } from "./shared.js";

const HOST_SLIDE = {
  title: "Who's hosting",
  lead: "How you do anything is how you do everything.",
  layout: "checklist",
  diagram: "about",
  about: {
    people: [
      {
        photo: "/brand/santos-headshot-ship-ai.jpg",
        name: "Santos Hernandez",
        role: "Founder & CEO",
      },
      {
        photo: "/brand/raj-headshot.jpg",
        name: "Raj Shah",
        role: "Partner, Ship AI",
      },
    ],
    orgs: [
      {
        lit: true,
        kicker: "AI IMPLEMENTATION & SOFTWARE",
        name: "desic",
        body: "AI workflows, multi-agent systems, and software built and run for your team.",
        link: "desic.xyz",
        href: "https://www.desic.xyz",
      },
      {
        kicker: "THE COMMUNITY",
        name: "Ship AI",
        body: "Free workshops and talks in Phoenix.",
        link: "shipai.club",
        href: "https://www.shipai.club",
      },
      {
        kicker: "THE STUDIO",
        name: "Ship AI Studio",
        body: "AI built into your business, in two weeks.",
        link: "shipaistudio.com",
        href: "https://www.shipaistudio.com",
      },
    ],
  },
};

const SLUG = "market-research";
const SKILL_HREF = "/downloads/find-the-customer/SKILL.md";
const SKILL_INSTALL = "curl -fsSL https://www.shipai.club/downloads/find-the-customer/SKILL.md -o .claude/skills/find-the-customer/SKILL.md --create-dirs";

const SECTIONS = [
  "Customer & moment",
  "Market & competitors",
  "What people say",
  "Five interviews",
  "Money & 70% margin",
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

const DOC_RULES = `Open RESEARCH.md, or create it from the find-the-customer template. Keep its headings, tables and decision rules. Edit only the sections I ask for, show what changed, then stop.

Tag every claim:
- [data] a fact or number, with a live link and the date you read it
- [opinion] a short exact quote (under 25 words, no usernames) with a link
- [inference] what you think it means, and the evidence behind it
- [assumption] a cost or usage guess to replace with real numbers later

Never make up numbers, quotes, competitors, leads or interviews. Write "unknown" for gaps.`;

const TREG_RULES = `Use Treg. Check price with catalog_search first. Tell me the cost before any batch, keep total Treg spend under $0.50 for the whole run, and report what you spent. No Treg? Use web search and mark gaps "unknown".`;

const withTregRules = (body) => `${DOC_RULES}\n\n${TREG_RULES}\n\n${body}`;

const RESEARCH_MD = `# TCGPal.app - RESEARCH.md

Do people want this, and will they pay? Answer that before you build more. Tag every claim:
- [data] a fact or number, with a live link and the date you read it
- [opinion] a short exact quote (under 25 words, no usernames) with a link
- [inference] what you think it means, and the evidence behind it
- [assumption] a cost or usage guess to replace with real numbers later

Never make up a number, quote, competitor, lead or interview. Write "unknown" for gaps.

## 1. The customer and the moment
- Track: [B2C: card collectors and show buyers | B2B: local card shops and vendors]
- Who: [one sentence, specific enough to find five of them this week]
- The moment: [holding a raw Pokémon or MTG card, deciding in 30 seconds whether to buy, trade, or pay $25 to grade it]
- What they do today: [eBay sold searches, three different apps, eyeballing centering]
- What it costs them: [time per card, overpaying on trades, wasted grading fees]
- Where to find five this week:
  - B2C: [subreddits that allow promo, a helpful post, then interview 5 people who actually scanned cards]
  - B2B: [local shops from Treg Maps, owners from the Treg People API, under $0.50, one-to-one emails]

## 2. Size of the problem
- How many collectors or shops: [data] (source, year)
- What they spend on grading and apps: [data] (source, year)
- Is demand growing: [data] (source, date range)
- What's solid vs. a guess: [inference]

## 3. Competitors
| App | What it does | Pricing | What reviewers love | What reviewers hate | Store ID / link |
|---|---|---|---|---|---|
| [e.g. Collectr, PriceCharting, ManaBox] | | | [opinion] | [opinion] | |

Only list apps you opened on a live site or store page. Save the store IDs so Treg can pull reviews.

## 4. What people say
- Top five pains, each with two or more exact quotes and links (Reddit, App Store, Google Play)
- What they tried and why it didn't stick
- The words collectors and shop owners actually use

## 5. Five interviews
| # | Person | Source (B2C user / B2B lead) | Date | Biggest pain | What they use now | Want to keep using it? | Would pay the price? |
|---|---|---|---|---|---|---|---|
| 1 | P1 | | | | | yes / no | yes / no / maybe |

Patterns: [inference], citing P1–P5. Never fill in a missing row.

## 6. Money
### Pricing model
| Model | Matches how they get value? | Protects margin? |
|---|---|---|
| Monthly plan with a scan/grade allowance | | |
| Credits or grading packs | | |
| Free tier, then Pro / Vendor plan | | |
| One-time purchase | | |

### Competitor pricing
| App | Plan | Price | Billing | Free limit | Link | Date checked |
|---|---|---|---|---|---|---|
| | | | | | | |

### Cost and margin at $9.99/mo (web Pro)
Assumptions: $0.015 per AI pre-grade [assumption], $0.40/mo hosting per paying user [assumption], $0.10/mo per free user [assumption], Stripe 3.6% + $0.30 = $0.66 [data, stripe.com/pricing].

| User | AI grades / mo | Revenue | AI cost | Hosting | Fees | Gross profit | Margin |
|---|---|---|---|---|---|---|---|
| Typical Pro | 35 | $9.99 | $0.53 | $0.40 | $0.66 | $8.40 | 84.1% |
| Heavy Pro, at cap | 120 | $9.99 | $1.80 | $0.40 | $0.66 | $7.13 | 71.4% |
| Heavy Pro, no cap | 600 | $9.99 | $9.00 | $0.40 | $0.66 | -$0.07 | -0.7% |
| Free, at limit | 15 | $0.00 | $0.23 | $0.10 | $0.00 | -$0.33 | - |

Goal: 70%+ margin on every paid plan with a cap. Billed through the App Store (15% fee), the safe cap drops to about 76 grades a month. Track AI cost per user from day one.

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
- [ ] Customer, moment and channel (subreddits or local leads) confirmed
- [ ] Every number has a link and date; every guess is tagged [assumption]
- [ ] Competitors and prices checked on live pages or store listings
- [ ] Cost and 70%+ capped margin confirmed
- [ ] Five real interviews logged with exact price reactions
- [ ] Go, pivot or stop checked against the rules you set first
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
        body: "One skill. Under 50 cents. Two live demos.",
      },
    },
    HOST_SLIDE,
    PARTNER_SLIDE,
    {
      title: "Tonight",
      layout: "checklist",
      diagram: "result",
      items: [
        { title: "Research", body: "Competitors, reviews and Reddit." },
        { title: "Find people", body: "Real users and local leads." },
        { title: "Price it", body: "Keep a 70% margin." },
        { title: "Decide", body: "Go, pivot or stop." },
      ],
    },
    {
      title: "Grab the skill",
      layout: "checklist",
      diagram: "skill",
      skill: {
        kicker: "CLAUDE CODE SKILL",
        file: "find-the-customer",
        summary: "One file. Runs the research and writes RESEARCH.md.",
        href: SKILL_HREF,
        download: "SKILL.md",
        cta: "Download SKILL.md ↓",
        steps: [
          {
            title: "Save it in your project",
            body: "Download it or run this.",
            cmd: SKILL_INSTALL,
          },
          {
            title: "Connect Treg",
            body: "/plugin marketplace add superdesigndev/treg → /plugin install treg@treg → /mcp",
          },
          {
            title: "Run /find-the-customer",
            body: "Pick B2C or B2B.",
          },
        ],
      },
      promptLabel: "install the skill and connect Treg",
      prompt: `1. Save the skill (terminal):
${SKILL_INSTALL}

2. Connect Treg in Claude Code, one line at a time:
/plugin marketplace add superdesigndev/treg
/plugin install treg@treg
/mcp  -> pick plugin:treg:treg -> Authenticate

3. Start:
/find-the-customer`,
      promptPreview: "Save SKILL.md, connect Treg, run /find-the-customer.",
      promptDestination: "your terminal, then Claude Code",
    },
    {
      title: "It all goes in one file",
      layout: "checklist",
      diagram: "doc",
      doc: {
        file: "RESEARCH.md",
        sections: [
          { h: "01 Customer", lit: true, lines: ["Who hurts, and where to find them."] },
          { h: "02–04 Proof", lines: ["Market, competitors, real quotes."] },
          { h: "05–06 People & price", lines: ["Five interviews and a 70% margin."] },
          { h: "07 Decision", lines: ["[ ] Go, pivot or stop"] },
        ],
      },
      takeaway: "Every claim gets a source. Total Treg spend: under $0.50.",
    },
    {
      title: "Six calls, under 50 cents",
      layout: "checklist",
      diagram: "calls",
      calls: [
        { name: "Reddit posts", id: "scrapecreators.reddit.search.posts", price: "$0.00188" },
        { name: "App Store & Play reviews", id: "litescrape.app_store.reviews", price: "$0.00015" },
        { name: "Pricing pages & sub rules", id: "treg.web.extract", price: "$0.00025 – $0.01" },
        { name: "Local businesses", id: "crawl4ai.google.serp.maps", price: "$0.00023" },
        { name: "Find & enrich people", id: "crawl4ai.people.search / .enrich", price: "$0.00095" },
        { name: "Find & verify email", id: "treg.people.email.find + :free", price: "$0.00095 + $0" },
      ],
      takeaway: "No API keys to juggle. 25 B2B leads cost cents.",
    },
    {
      title: "B2C: TCGPal.app → 5 real users",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(2, "B2C · TCGPal.app", "Get people using it first. Then ask what broke."),
      walk: {
        kicker: "LIVE CASE STUDY · TCGPAL.APP",
        meta: "Card scanner · AI pre-grader · Live pricing",
        steps: [
          { title: "Read the complaints", body: "1–3 star reviews of Collectr, PriceCharting and ManaBox, plus Reddit threads." },
          { title: "Find subreddits, post clean", body: "Check the rules. Post something useful. No spam." },
          { title: "Talk to 5 active signups", body: "People who scanned 3+ cards. 15 minutes each." },
        ],
        callout: "About 8 Treg calls. Roughly 3 cents.",
      },
      promptLabel: "B2C walkthrough · TCGPal.app",
      prompt: withTregRules(`Run the B2C track of /find-the-customer for TCGPal.app (card scanner, AI pre-grader for PSA/BGS/CGC, live pricing).

1. Customer: ask me a few quick questions to pin down the moment. Example: a collector at a show deciding in 30 seconds whether to buy a card or pay $25 to grade it.
2. Competitors and pain: confirm 3–5 real competitors (Collectr, PriceCharting, ManaBox, Rare Candy) with store IDs. Pull 1–3 star reviews with litescrape.app_store.reviews and Reddit threads with scrapecreators.reddit.search.posts and crawl4ai.reddit.post.comments. Show me one raw source, then the top 5 pains with quotes and links.
3. Subreddits: list 6–8 active card subreddits, check each one's self-promo rules with treg.web.extract, write 2 helpful launch posts, and a 3-line message inviting active signups (3+ scans) to a 15-minute call.

Report Treg spend and stop.`),
      promptPreview: "Read competitor reviews and Reddit, check sub rules, write posts that help, invite 5 active users.",
    },
    {
      title: "B2B: local leads for cents",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(3, "B2B · Treg People API", "Go local. 25 real Phoenix owners beat 5,000 strangers."),
      walk: {
        kicker: "LIVE B2B DEMO · TREG PEOPLE API",
        meta: "Total: under $0.50",
        steps: [
          { title: "Pull local businesses", body: "25 Phoenix card shops with crawl4ai.google.serp.maps ($0.00023)." },
          { title: "Find the owner", body: "crawl4ai.people.search, crawl4ai.people.enrich, treg.people.email.find. $0.00095 each." },
          { title: "Verify free, email one by one", body: "treg.people.email.verify:free. Book 5 calls." },
        ],
        callout: "1 Maps call + 25 leads × $0.00285 + free verify ≈ $0.08–$0.25.",
      },
      promptLabel: "B2B walkthrough · Treg People API (<$0.50)",
      prompt: withTregRules(`Run the B2B track of /find-the-customer. Hard budget: $0.50 in Treg.

Default target: card shops in Phoenix, AZ (TCGPal Vendor). Or ask me for my city and industry first.

1. Pull 25 local businesses with websites using crawl4ai.google.serp.maps. Show me the count and cost before going further.
2. Find owners with crawl4ai.people.search, crawl4ai.people.enrich and crawl4ai.people.email.find ($0.00095 each; or treg.people.email.find with max_cost_usd: 0.02). If small shops have no LinkedIn hit, check their public contact page. Stop before total spend hits $0.45.
3. Check every email with treg.people.email.verify:free.
4. Save leads.csv (name, title, company, city, website, LinkedIn, verified email, source), update Section 1 of RESEARCH.md, and write one short personal email asking for a 15-minute call.

Report total Treg spend and stop.`),
      promptPreview: "Pull 25 local businesses, find owners and emails, verify free, stay under $0.50.",
    },
    {
      title: "Price it, keep 70%",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(4, "Money & 70% margin", "Check real competitor prices and cap heavy users before you quote a price."),
      walk: {
        kicker: "MONEY & MARGIN · TCGPAL.APP",
        meta: "Goal: 70%+ gross margin",
        steps: [
          { title: "Read live competitor prices", body: "Pull real pricing pages and App Store tiers with treg.web.extract." },
          { title: "Add up AI, hosting and fees", body: "At $9.99/mo web Pro: 35 grades is 84%, 120 cap is 71%, uncapped 600 loses money." },
          { title: "Watch the App Store cut", body: "With a 15% store fee, the 70% safe cap drops from 120 to 76 grades a month." },
        ],
        callout: "Track AI cost per user from day one so guesses turn into real numbers.",
      },
      promptLabel: "price and 70% margin check",
      prompt: withTregRules(`Fill section 6 (Money) of RESEARCH.md.

1. Pull real competitor prices with treg.web.extract. Record plan, price, billing, free limit, link and date checked. Hidden price means "unknown".
2. Work out AI, hosting and Stripe web fees (3.6% + $0.30) vs. 15% App Store fees per user.
3. Build the 4-row margin table (typical, heavy at cap, heavy with no cap, free). Flag any paid capped row under 70% margin and give me the safe monthly cap.`),
      promptPreview: "Pull live competitor prices, model AI and fees, and find the safe cap for 70% margin.",
    },
    {
      title: "Interview, then decide",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(5, "Your call", "Set the bar before the interviews. Then have Claude argue against you.", true),
      walk: {
        kicker: "FINISH RESEARCH.MD",
        meta: "Interviews · Decision",
        steps: [
          { title: "Lock the bar first", body: "Write your Go, Pivot or Stop rules before talking to anyone." },
          { title: "Talk to 5 real people", body: "Ask about what they actually did and spent. Hold the price until the end." },
          { title: "Make the call", body: "Score real notes against your rules, leave gaps pending, then hand off to Part 2." },
        ],
        callout: "Next: Build the MVP, Tue Jan 5.",
      },
      promptLabel: "interviews and decision",
      prompt: withTregRules(`Finish sections 5 and 7 of RESEARCH.md. No external calls needed.

1. Write a 15-minute interview-script.md that asks about past behavior, not opinions. Hold the price question until the end.
2. Set the go / pivot / stop rules in section 7 with me, then wait for real notes (P1–P5). Never make up interviews.
3. Score each rule on its own. Under 5 real interviews, leave it "pending". Make the best case against your own call, then write the SPEC.md handoff.`),
      promptPreview: "Write the interview script, lock the rules, log real notes, and make the call.",
    },
    takeHomeSlide(SLUG),
  ],
};

export const TALK = {
  slug: SLUG,
  series: 1,
  eventTitle: "Find the Customer",
  key: "Customer",
  summary: "Find your first customers with one Claude Code skill, under 50 cents of data, and two live demos.",
  copy: "Download the find-the-customer skill and watch it run live. B2C: TCGPal.app finds the right subreddits, posts by the rules, and interviews active signups. B2B: the Treg People API finds local business owners and their emails for under $0.50. Everything lands in RESEARCH.md.",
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
    { title: "Research", body: "Competitors, app reviews and Reddit threads." },
    { title: "Find people", body: "TCGPal.app signups (B2C) and local owners from the Treg People API (B2B)." },
    { title: "Price it", body: "Real competitor prices, your costs, a 70% margin." },
    { title: "Decide", body: "Go, pivot or stop, against rules you set first." },
  ],
  stepsLede: "Twenty minutes of AI news, a live run of the find-the-customer skill on TCGPal.app (B2C) and the Treg People API (B2B), then five-minute demos from the room.",
  closing: ["Download the skill.", "Leave with proof, leads and a price."],
  skill: {
    name: "find-the-customer",
    file: ".claude/skills/find-the-customer/SKILL.md",
    href: SKILL_HREF,
    download: "SKILL.md",
    cta: "Download SKILL.md ↓",
    lede: "Drop it into Claude Code and run tonight's B2C or B2B walkthrough. Treg spend stays under $0.50.",
    summary: "Everything from tonight in one file: pin down the customer, read reviews and Reddit, find subreddits and active users, pull local B2B leads, check a 70% margin, and make the go / pivot / stop call in RESEARCH.md.",
    steps: [
      "Save SKILL.md to .claude/skills/find-the-customer/SKILL.md",
      "Connect Treg in Claude Code (/plugin marketplace add superdesigndev/treg)",
      "Run /find-the-customer and pick B2C or B2B",
      "Watch RESEARCH.md (and leads.csv for B2B) fill in",
    ],
    installCmd: SKILL_INSTALL,
  },
  example: {
    name: "TCGPal.app",
    heading: ["Tonight's", "case study."],
    lede: "A real app: card scanner, AI pre-grader and live pricing. Paired with the B2B Treg People API workflow. Copy RESEARCH.md to start from the same template.",
    file: "RESEARCH.md",
    pitch: "Find where collectors hang out on Reddit, post by the rules, and interview 5 active users. On the B2B side, find local shop owners with the Treg People API for under $0.50.",
    jobLabel: "The question",
    job: "Who are TCGPal.app's first real customers, what makes them switch, and what price keeps a 70% margin?",
    stack: ["Claude Code", "find-the-customer SKILL.md", "Treg People API", "Treg Maps", "Reddit via Treg", "App Store + Play reviews", "Stripe"],
    doneLabel: "Done when",
    done: [
      "Customer, moment and channel (subreddits or local leads) are confirmed",
      "Every number has a link and date; every guess is tagged",
      "Competitors and prices are checked on live pages",
      "Cost and a 70%+ capped margin are confirmed",
      "Five real interviews are logged and the go / pivot / stop call is made",
    ],
    spec: RESEARCH_MD,
    specLabel: "The full RESEARCH.md",
    specDestination: "a RESEARCH.md file",
  },
  toolsLede: "One skill runs the whole thing in Claude Code. Treg handles the data with no API keys, for under $0.50.",
  tools: [
    { name: "find-the-customer SKILL.md", job: "The skill that runs tonight's walkthrough into RESEARCH.md", cmd: SKILL_INSTALL, href: `https://www.shipai.club${SKILL_HREF}` },
    { name: "Claude Code", job: "Runs /find-the-customer, edits RESEARCH.md, saves leads.csv", cmd: "curl -fsSL https://claude.ai/install.sh | bash", href: "https://code.claude.com/docs/en/setup" },
    { name: "Treg", job: "4,400+ live data APIs, priced per call, no keys to manage", cmd: "set up treg: https://treg.to/llms.txt", href: "https://treg.to" },
    { name: "TCGPal.app", job: "Tonight's case study: card scanner, AI pre-grader, live pricing", cmd: "tcgpal.app", href: "https://tcgpal.app" },
    { name: "Reddit via Treg", job: "Find card communities and read real threads ($0.00188/call)", cmd: "scrapecreators.reddit.search.posts", href: "https://treg.to" },
    { name: "App Store & Play via Treg", job: "Pull 1–3 star competitor reviews ($0.00015/call)", cmd: "litescrape.app_store.reviews", href: "https://treg.to" },
    { name: "Treg Maps (B2B)", job: "Local businesses by city and category ($0.00023/call)", cmd: "crawl4ai.google.serp.maps", href: "https://treg.to" },
    { name: "Treg People API (B2B)", job: "Find owners, profiles and work emails ($0.00095/call)", cmd: "crawl4ai.people.search / .enrich", href: "https://treg.to" },
    { name: "Treg Email Verify (B2B)", job: "Check emails before you send (free, 50 a day)", cmd: "treg.people.email.verify:free", href: "https://treg.to" },
    { name: "Stripe", job: "Payment fees for the margin check", cmd: "stripe.com/pricing", href: "https://stripe.com/pricing" },
  ],
  deck: DECK,
};
