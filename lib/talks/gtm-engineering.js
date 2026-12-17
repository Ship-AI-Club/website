import { FOUNDERS_HOST_SLIDE as HOST_SLIDE, PARTNER_SLIDE, takeHomeSlide, WORKUITY } from "./shared.js";

const SLUG = "gtm-engineering";
const SKILL_HREF = "/downloads/first-users/SKILL.md";
const SKILL_INSTALL = "curl -fsSL https://www.shipai.club/downloads/first-users/SKILL.md -o .claude/skills/first-users/SKILL.md --create-dirs";

const SECTIONS = [
  "One ICP & channel",
  "Leads & Twenty CRM",
  "Outreach & UTMs",
  "Friday loop & replies",
];

const live = (now, cue, tip, you = false) => ({
  now,
  cue,
  tip,
  you,
  doc: "GTM-PLAN.md",
  sections: SECTIONS,
});

const GTM_PLAN = `# TCGPal.app - GTM-PLAN.md

## Goal
100 signups in six weeks, every one traced to the creator or shop message that brought them.

## ICP
- B2C track: trading card collectors who open packs or buy raw singles at shows and follow TCG creators.
- B2B track: local trading card shops and show vendors buying bulk collections every weekend.

## One channel
Pick ONE to run first:
- B2C: mid-sized TCG YouTube, TikTok and Reddit creators (5k–50k followers) who review cards or grading returns.
- B2B: localized card shops pulled via Treg Maps + Treg People API under $0.50.

Not now: paid ads, cold blasts to strangers, Product Hunt, every social network at once.

## Lead list
Built via Treg under $0.50 total from public pages and verified business contacts only.
Fields: name, handle/title, platform/company, recent hook + URL, verified business contact, source URL, fit score 1–5.
Never guess emails or collect private contacts. Blank beats a guess.

## System of record
Twenty CRM (People). Custom fields: handle, platform, fit_score, source_url, utm_content, outreach_stage (New, Contacted, Replied, Trying it, Shared, Not a fit), contacted_at, replied_at.

## Outreach
Lead with their audience's or shop's problem, never a product pitch:
- Line 1: a specific video, thread or local detail + the problem they deal with
- Line 2: one plain line on what TCGPal.app does
- Line 3: one small ask + their tracked link + "Not your thing? No reply needed."

Rules: a human sends every message by hand. Ten a day max. One follow-up after 5 days, then stop. Anyone who says no is marked Not a fit forever.

## Tracking
One link per lead:
https://tcgpal.app/?utm_source=youtube&utm_medium=creator&utm_campaign=first-100&utm_content=<handle>
First-touch UTM values saved on the user record at signup in Neon.

## Weekly loop
- Monday: add 20 new leads, score 1–5, drop anything under 3
- Tue–Thu: send 10 a day by hand; mark Contacted and contacted_at in Twenty
- Friday: run scripts/friday-report.ts; read reply notes; change ONE thing for next week

## Done when
- [ ] One ICP and one channel written down, plus a Not now list
- [ ] 25–50 scored leads loaded in Twenty with verified sources
- [ ] Three outreach drafts under 80 words in outreach.md
- [ ] Per-lead UTM links saved on signup in Neon
- [ ] First Friday report logged in GTM-PLAN.md
`;

const DECK = {
  title: "First Users",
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
        kicker: "FOUNDERS NIGHT · PART 4 · TUE JAN 19",
        lines: ["First"],
        em: "Users",
        body: "One skill. Under 50 cents of leads. Your first 100 signups.",
      },
    },
    HOST_SLIDE,
    PARTNER_SLIDE,
    {
      title: "Tonight",
      layout: "checklist",
      diagram: "result",
      items: [
        { title: "Focus", body: "One ICP, one channel." },
        { title: "List", body: "Treg leads into Twenty CRM." },
        { title: "Outreach", body: "10 a day by hand + UTMs." },
        { title: "Loop", body: "Friday report, one change." },
      ],
    },
    {
      title: "Grab the skill",
      layout: "checklist",
      diagram: "skill",
      skill: {
        kicker: "CLAUDE CODE SKILL",
        file: "first-users",
        summary: "One file. Builds a repeatable weekly system to get your first 100 users in GTM-PLAN.md.",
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
            title: "Connect Treg + Twenty CRM",
            body: "Treg finds & verifies leads under $0.50; Twenty tracks every reply.",
          },
          {
            title: "Run /first-users",
            body: "Pick B2C creators or B2B local leads and build the weekly loop.",
          },
        ],
      },
      promptLabel: "install the skill and connect Treg",
      prompt: `1. Save the skill (terminal):
${SKILL_INSTALL}

2. Connect Treg in Claude Code (if not already connected):
/plugin marketplace add superdesigndev/treg
/plugin install treg@treg
/mcp  -> pick plugin:treg:treg -> Authenticate

3. Start in Claude Code:
/first-users`,
      promptPreview: "Save SKILL.md, make sure Treg is connected, and run /first-users.",
      promptDestination: "your terminal, then Claude Code",
    },
    {
      title: "It all goes in one file",
      layout: "checklist",
      diagram: "doc",
      doc: {
        file: "GTM-PLAN.md",
        sections: [
          { h: "01 Focus", lit: true, lines: ["One customer, one channel, and a clear Not now list."] },
          { h: "02 Leads & CRM", lines: ["25–50 scored Treg leads imported into Twenty CRM."] },
          { h: "03 Outreach", lines: ["Under-80-word problem-first drafts + per-lead UTM links."] },
          { h: "04 Friday loop", lines: ["[ ] Sent, replies, reply rate, signups by source, one change"] },
        ],
      },
      takeaway: "Hustle doesn't repeat. Systems do.",
    },
    {
      title: "Lead data for cents with Treg",
      layout: "checklist",
      diagram: "calls",
      calls: [
        { name: "Find creators & sites", id: "treg.google.serp.organic", price: "$0.00038 – $0.002" },
        { name: "Active Reddit voices", id: "scrapecreators.reddit.search.posts", price: "$0.00188" },
        { name: "Read bio & business email", id: "treg.web.extract", price: "$0.00025 – $0.01" },
        { name: "Local businesses (B2B)", id: "crawl4ai.google.serp.maps", price: "$0.00023" },
        { name: "Find & enrich owners", id: "crawl4ai.people.search / .enrich / .email.find", price: "$0.00095 each" },
        { name: "Verify deliverability", id: "treg.people.email.verify:free", price: "50/day free" },
      ],
      takeaway: "Cap the entire lead-building run at $0.50. Never guess an email.",
    },
    {
      title: "Pick one customer, one channel",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(0, "Step 1 · Focus", "Push back if you pick two channels. One working loop beats five half-started ones."),
      walk: {
        kicker: "CASE STUDY · TCGPAL.APP",
        meta: "B2C creators OR B2B card shops",
        steps: [
          { title: "Start from RESEARCH.md", body: "Pull the exact customer who actually felt the pain in Part 1." },
          { title: "Pick one channel for 6 weeks", body: "B2C: 5k–50k TCG creators opening packs or grading cards. B2B: local card shops." },
          { title: "Write a strict Not now list", body: "Park paid ads, cold blasts and multi-platform launches until one loop produces weekly signups." },
        ],
        callout: "Writes Goal, ICP, One channel and Not now into GTM-PLAN.md.",
      },
      promptLabel: "focus GTM-PLAN.md on one channel",
      prompt: `Read RESEARCH.md and SPEC.md if they exist. Run Step 1 of /first-users to start GTM-PLAN.md for getting our first 100 users in 6 weeks.

Interview me one question at a time:
1. Who feels this problem most often?
2. Where do they already gather or who do they trust?
3. What single channel can reach 100 of them in 6 weeks without paid ads?

Push back if I pick two customers or two channels. Write Goal, ICP, One channel and Not now into GTM-PLAN.md, and stop for my OK.`,
      promptPreview: "Interview me one question at a time, lock one ICP and one channel in GTM-PLAN.md, and park everything else.",
    },
    {
      title: "Build leads with Treg, load into Twenty",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(1, "Step 2 · List + CRM", "Test the Twenty import on 3 rows first before loading all 50."),
      walk: {
        kicker: "TREG (<$0.50) → LEADS.CSV → TWENTY",
        meta: "Scored 1–5 · Verified contacts only",
        steps: [
          { title: "Pull and score 25–50 leads", body: "Use Treg SERP/Reddit/extract (B2C creators) or Maps + People API + :free verify (B2B shops) under $0.50." },
          { title: "Save clean leads.csv", body: "Record handle/title, recent hook with URL, verified business contact, source URL and 1–5 fit score." },
          { title: "Import into Twenty CRM", body: "Add Outreach stage, contacted_at and replied_at on People; test scripts/import-leads.ts on 3 rows, then load the rest." },
        ],
        callout: "Empty Treg People misses cost $0. Always set max_cost_usd on routed email finders.",
      },
      promptLabel: "build Treg leads and import to Twenty",
      prompt: `Read GTM-PLAN.md. Keep total Treg spend under $0.50 (check prices with catalog_search first, show batch cost before running, set max_cost_usd inside budget).

1. Build 25–50 leads for our channel:
   - B2C creators: treg.google.serp.organic, scrapecreators.reddit.search.posts, and treg.web.extract for public bios, recent posts and listed business emails.
   - B2B local shops: crawl4ai.google.serp.maps, crawl4ai.people.search, crawl4ai.people.enrich, crawl4ai.people.email.find ($0.00095 each; or public contact pages for small shops) + treg.people.email.verify:free.
2. Score each lead 1–5 with one line of reasoning, save leads.csv, show the top 10 and exact Treg spend.
3. Have me put TWENTY_API_KEY in .env.local (never print it) and confirm Person fields (handle, platform, fit_score, source_url, utm_content, outreach_stage, contacted_at, replied_at). Write scripts/import-leads.ts, test on 3 rows, wait for my OK, then import the rest.`,
      promptPreview: "Pull 25–50 verified leads via Treg under $0.50, score 1–5 into leads.csv, and import into Twenty CRM.",
    },
    {
      title: "Human outreach, tracked links",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(2, "Step 3 · Outreach", "Ten thoughtful messages a day by hand beat 500 automated DMs every time."),
      walk: {
        kicker: "OUTREACH.MD + FIRST-TOUCH UTMS",
        meta: "Under 80 words · 10/day by hand",
        steps: [
          { title: "Check platform rules first", body: "Confirm DM and promo rules in 5 bullets and flag any draft that breaks them." },
          { title: "Lead with their problem", body: "Draft 3 under-80-word notes referencing a specific video or shop detail, one small ask, and an easy out." },
          { title: "Give every lead a tracked link", body: "Generate ?utm_content=<handle> links, store UTMs in a 30-day cookie, and save them on signup in Neon." },
        ],
        callout: "Test one signup with a tracked link and verify the utm_content row in Neon before sending.",
      },
      promptLabel: "draft outreach and wire UTM links",
      prompt: `Read GTM-PLAN.md, SPEC.md and leads.csv.

1. Check the current DM/email/community rules for our channel (5 bullets with links) and add our sending rules: human sends by hand, max 10/day, 1 follow-up after 5 days, instant opt-out on "no".
2. Draft 3 outreach messages under 80 words in outreach.md (open with a specific post/detail of theirs, 1 line on what the app does, 1 small ask, tracked link placeholder, easy out). Personalize draft 1 for the top 3 leads. Do not send anything.
3. Generate one tracked UTM link per lead (utm_content=<handle>), save first-touch UTMs in a 30-day cookie and onto users at signup via migration (without overwriting existing values), and verify with one test signup.`,
      promptPreview: "Check platform rules, draft 3 under-80-word notes in outreach.md, and wire per-lead UTM signup tracking.",
    },
    {
      title: "Run the Friday loop, triage replies",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(3, "Your call · Weekly", "Change ONE thing each Friday based only on real reply and signup numbers.", true),
      walk: {
        kicker: "FRIDAY REPORT & REPLY TRIAGE",
        meta: "Twenty CRM + Neon signups",
        steps: [
          { title: "Count the real numbers", body: "Run scripts/friday-report.ts: sent, replies, reply rate, signups per lead and total toward 100." },
          { title: "Triage replies cleanly", body: "Paste replies in; Claude updates Twenty stages (Trying it, Shared, Not a fit) and drafts <50-word answers for you to send." },
          { title: "Make one change for Monday", body: "Double down on the creator or shop profile driving real signups; log the change in GTM-PLAN.md." },
        ],
        callout: "Next: Growth Engineering, Tue Jan 26. See which sources bring users who actually stay.",
      },
      promptLabel: "build Friday report and reply triage",
      prompt: `Read GTM-PLAN.md.

1. Write and run scripts/friday-report.ts:
   - From Twenty: count contacted_at and replied_at this week, flag any missing dates, and summarize reply notes in 3 bullets.
   - From Neon: count signups this week by utm_content and running total toward 100.
   - Print sent, replies, reply rate, signups per lead, top 5 sources, and suggest ONE change for next week. Append to GTM-PLAN.md. Never print API keys.
2. When I paste replies below, match each in Twenty, update outreach_stage and replied_at, draft a <50-word reply for interested leads (no draft for anyone who says no), and let me send every message myself.`,
      promptPreview: "Run the Friday numbers script from Twenty + Neon, pick one change, and triage replies cleanly.",
    },
    takeHomeSlide(SLUG),
  ],
};

export const TALK = {
  slug: SLUG,
  series: 4,
  eventTitle: "First Users",
  key: "Users",
  summary: "Your first 100 users from one channel, Treg leads under 50 cents, Twenty CRM and a Friday loop.",
  copy: "Download the first-users skill and run a repeatable weekly GTM loop for TCGPal.app (creators) or B2B local leads: build 25–50 verified leads with Treg under $0.50, load Twenty CRM, send 10/day by hand with UTM tracking, and review numbers every Friday.",
  ...WORKUITY,
  startISO: "2027-01-19T17:00:00-07:00",
  endISO: "2027-01-19T19:00:00-07:00",
  dateLabel: "Tue Jan 19, 2027",
  timeLabel: "5:00 - 7:00 PM MST",
  rsvp: [
    { label: "RSVP on Luma", href: "https://luma.com/dckebkgi" },
    { label: "RSVP on Meetup", href: "https://www.meetup.com/shipai/events/317558890/" },
  ],
  steps: [
    { title: "Focus", body: "One ideal customer, one channel, written down." },
    { title: "List", body: "25–50 scored Treg leads under $0.50, loaded into Twenty." },
    { title: "Outreach", body: "10 problem-first messages a day by hand, every link tracked." },
    { title: "Loop", body: "Friday report on replies and signups, one change per week." },
  ],
  stepsLede: "Twenty minutes of AI news, a live walkthrough of the first-users skill with Treg and Twenty CRM, then five-minute demos from the room.",
  closing: ["Skip the hustle.", "Run the loop."],
  skill: {
    name: "first-users",
    file: ".claude/skills/first-users/SKILL.md",
    href: SKILL_HREF,
    download: "SKILL.md",
    cta: "Download SKILL.md ↓",
    lede: "Drop this skill into Claude Code to build your GTM-PLAN.md, pull verified Treg leads under $0.50, load Twenty CRM and run the weekly loop.",
    summary: "Locks one ICP and channel, builds scored B2C creator or B2B localized leads via Treg under $0.50, imports them into Twenty CRM, drafts under-80-word human-sent outreach with per-lead UTM tracking, and generates the Friday numbers report.",
    steps: [
      "Download SKILL.md into .claude/skills/first-users/SKILL.md",
      "Connect Treg MCP and create a free Twenty CRM workspace",
      "Run /first-users and pick B2C creators or B2B local leads",
      "Send 10 messages a day by hand and run the Friday report each week",
    ],
    installCmd: SKILL_INSTALL,
  },
  example: {
    name: "TCGPal.app",
    heading: ["Tonight's", "case study."],
    lede: "One repeatable weekly system for TCGPal.app's first 100 signups (via mid-sized TCG creators or local Phoenix card shops), with every lead in Twenty and every signup traced by UTM.",
    file: "GTM-PLAN.md",
    pitch: "Replace random posting with 25–50 verified Treg leads, 10 human-sent messages a day, and a Friday numbers check.",
    jobLabel: "The goal",
    job: "100 signups in six weeks, each traced back to the exact creator or shop message that brought them.",
    stack: ["first-users SKILL.md", "Treg (<$0.50)", "Twenty CRM", "UTM links", "Neon", "Vercel"],
    doneLabel: "Done when",
    done: [
      "One ICP and one channel written down, plus a Not now list",
      "25–50 scored leads in Twenty with verified public or Treg sources",
      "Three problem-first outreach drafts under 80 words in outreach.md",
      "Signups saved with first-touch utm_content in Neon",
      "First Friday report logged with one concrete change for Monday",
    ],
    spec: GTM_PLAN,
    specLabel: "The full GTM-PLAN.md",
    specDestination: "a GTM-PLAN.md file in your repo",
  },
  toolsLede: "One skill runs the weekly loop. Treg finds and verifies leads under $0.50; Twenty tracks every reply; you send every message.",
  tools: [
    { name: "first-users SKILL.md", job: "Downloadable Claude Code skill for the weekly 100-user GTM loop", cmd: SKILL_INSTALL, href: `https://www.shipai.club${SKILL_HREF}` },
    { name: "Treg", job: "Search creators, local shops, owners and verify emails under $0.50", cmd: "set up treg: https://treg.to/llms.txt", href: "https://treg.to" },
    { name: "Twenty CRM", job: "Open-source CRM tracking every lead, stage and reply", cmd: "app.twenty.com", href: "https://twenty.com" },
    { name: "Twenty REST API", job: "Import leads.csv and run the Friday report script", cmd: "https://api.twenty.com/rest/people", href: "https://docs.twenty.com/developers/extend/api" },
    { name: "Neon", job: "Stores first-touch UTM values on every new user signup", cmd: "npx neon@latest init", href: "https://neon.com" },
    { name: "Campaign URL Builder", job: "Spot-check generated UTM links", cmd: "ga-dev-tools.google/campaign-url-builder", href: "https://ga-dev-tools.google/campaign-url-builder/" },
  ],
  deck: DECK,
};
