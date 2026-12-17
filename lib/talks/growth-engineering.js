import { FOUNDERS_HOST_SLIDE as HOST_SLIDE, PARTNER_SLIDE, takeHomeSlide, WORKUITY } from "./shared.js";

const SLUG = "growth-engineering";
const SKILL_HREF = "/downloads/growth-engineering/SKILL.md";
const SKILL_INSTALL = "curl -fsSL https://www.shipai.club/downloads/growth-engineering/SKILL.md -o .claude/skills/growth-engineering/SKILL.md --create-dirs";

const SECTIONS = [
  "Stages & events",
  "Dashboard & leak",
  "One experiment",
  "Nudge & Monday loop",
];

const live = (now, cue, tip, you = false) => ({
  now,
  cue,
  tip,
  you,
  doc: "GROWTH.md",
  sections: SECTIONS,
});

const GROWTH_PLAN = `# TCGPal.app - GROWTH.md

## Goal
Turn signups into collectors and shop vendors who scan cards every week. Find the biggest leak, fix one thing at a time.

## The five stages
| Stage | Definition for TCGPal.app | Event or query |
|---|---|---|
| Acquisition | New account created | \`signed_up\` (with utm_source, utm_content) |
| Activation | First card scanned & priced within 24h of signup | first \`card_scanned\` |
| Engagement | Scans at least one card in a given week | \`card_scanned\` >= 1/week |
| Retention | Still scanning cards in week 4 after signup | week-4 cohort retention |
| Churn | No \`card_scanned\` for 14 days | days since last \`card_scanned\` >= 14 |

At risk: 10 to 13 days since the last \`card_scanned\`.

## Events
- \`signed_up\`: server-side, after account creation. Properties: utm_source, utm_medium, utm_campaign, utm_content
- \`card_scanned\`: server-side, after comps + pre-grade return. Properties: category, seconds, used_vision
- \`scan_failed\`: server-side, on model timeout or unreadable image
- \`grade_opened\`: client-side, when a user opens the full subgrade breakdown

Identify users by user_id only. Never send emails, card photos or raw user text as event properties.

## Dashboard (PostHog MCP)
1. Activation funnel: signed_up -> first card_scanned
2. Weekly active users: unique users with card_scanned per week
3. Retention: weekly cohorts through week 4
4. At risk and churned: exact counts from Neon scans table
5. Retention by utm_content: which creators or shops bring users who stay

## Biggest leak
The stage with the lowest conversion from the stage before it. Write the stage and real number here before choosing a fix.

## Experiment
One change, one metric, one decision date.
- Hypothesis: if an empty scan screen includes 3 tappable sample cards so new users see a live pre-grade in 1 tap, more signups reach their first real scan
- Metric: 24-hour activation rate
- Split: 50/50 PostHog feature flag on new signups
- Run: until 100 signups per variant or 2 weeks
- Decide: keep, kill or rerun. Log it here either way

## Lifecycle email (Resend)
"Got a new stack to check?" sent once to activated users quiet for 10–13 days, at most once every 30 days per person.
- Sent via Resend from your verified domain, triggered by a CRON_SECRET-protected daily Vercel Cron
- One tracked link back to the app (?utm_source=email&utm_campaign=at-risk)
- Working one-click unsubscribe route + List-Unsubscribe and List-Unsubscribe-Post headers
- Physical postal address in the footer; never sent to opted-out or never-activated users

## Weekly review
Every Monday: five stage numbers vs. last week, experiment status, email clicks/unsubscribes, retention by utm_content, and one next step.

## Done when
- [ ] Five stages defined in GROWTH.md
- [ ] signed_up and card_scanned arriving in PostHog tied to user_id (no PII)
- [ ] Dashboard live with funnel, WAU, week-4 retention and source breakdown
- [ ] Biggest leak named with its number, one feature-flag experiment running
- [ ] At-risk Resend email tested with postal footer and working one-click unsubscribe
`;

const DECK = {
  title: "Growth Engineering",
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
        kicker: "FOUNDERS NIGHT · PART 5 · TUE JAN 26",
        lines: ["Growth"],
        em: "Engineering",
        body: "One skill. Five stages. Fix the single biggest leak.",
      },
    },
    HOST_SLIDE,
    PARTNER_SLIDE,
    {
      title: "Tonight",
      layout: "checklist",
      diagram: "result",
      items: [
        { title: "Define", body: "Five stages, one event each." },
        { title: "Measure", body: "PostHog MCP dashboard." },
        { title: "Fix", body: "Name the leak, ship 1 flag." },
        { title: "Nudge", body: "Catch quiet users + Monday review." },
      ],
    },
    {
      title: "Grab the skill",
      layout: "checklist",
      diagram: "skill",
      skill: {
        kicker: "CLAUDE CODE SKILL",
        file: "growth-engineering",
        summary: "One file. Instruments PostHog, builds your dashboard, runs one A/B test and sets up at-risk nudges in GROWTH.md.",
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
            title: "Connect PostHog + MCP",
            body: "npx @posthog/wizard → npx @posthog/wizard mcp add",
          },
          {
            title: "Run /growth-engineering",
            body: "Builds GROWTH.md and finds where users drop off.",
          },
        ],
      },
      promptLabel: "install the skill and PostHog MCP",
      prompt: `1. Save the skill (terminal):
${SKILL_INSTALL}

2. Wire PostHog and PostHog MCP (terminal):
npx @posthog/wizard
npx @posthog/wizard mcp add

3. Restart Claude Code and start:
/growth-engineering`,
      promptPreview: "Save SKILL.md, run the PostHog wizard + MCP add, and start /growth-engineering.",
      promptDestination: "your terminal, then Claude Code",
    },
    {
      title: "It all goes in one file",
      layout: "checklist",
      diagram: "doc",
      doc: {
        file: "GROWTH.md",
        sections: [
          { h: "01 Five stages", lit: true, lines: ["Acquisition, Activation, Engagement, Retention, Churn."] },
          { h: "02 Dashboard", lines: ["Funnel, WAU, week-4 retention and retention by utm_content."] },
          { h: "03 One fix", lines: ["Name the biggest leak first, then test one change behind a flag."] },
          { h: "04 Nudge & log", lines: ["[ ] Compliant Resend at-risk email", "[ ] Monday review log"] },
        ],
      },
      takeaway: "Signups aren't users. Habits are.",
    },
    {
      title: "Five stages for TCGPal.app",
      layout: "checklist",
      diagram: "result",
      items: [
        { title: "Acquire", body: "signed_up (with UTMs)" },
        { title: "Activate", body: "First card_scanned in 24h" },
        { title: "Engage", body: "Scans weekly" },
        { title: "Retain", body: "Back in week 4" },
        { title: "Churn", body: "Quiet 14+ days" },
      ],
      takeaway: "Every stage maps to one measurable event, never a vague goal.",
    },
    {
      title: "Define the stages and wire PostHog",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(0, "Step 1 · Events", "Identify by user_id only. Never send emails or card photos into analytics."),
      walk: {
        kicker: "CASE STUDY · TCGPAL.APP",
        meta: "PostHog + posthog-node",
        steps: [
          { title: "Lock the five definitions", body: "Write exact events and queries in GROWTH.md before writing any tracking code." },
          { title: "Capture core events on the server", body: "Use posthog-node for signed_up, card_scanned and scan_failed, flushing before routes return." },
          { title: "Verify live in the activity feed", body: "Sign up a test account, scan one card, and confirm properties arrive cleanly with zero PII." },
        ],
        callout: "Run npx @posthog/wizard first so keys and client config stay clean.",
      },
      promptLabel: "define GROWTH.md and wire PostHog",
      prompt: `Read SPEC.md and GTM-PLAN.md. Run Steps 1 and 2 of /growth-engineering.

1. Interview me briefly to confirm our five stages (Acquisition, Activation, Engagement, Retention, Churn) as measurable events for this app, and write GROWTH.md. Wait for my OK.
2. Have me run npx @posthog/wizard in my terminal. Then add server-side posthog-node capture for signed_up, core action succeeded (e.g. card_scanned) and failed, using user_id as distinct id and flushing before routes return. Never log emails or private content.
3. Tell me to test one signup and core action, then confirm every event arrived cleanly.`,
      promptPreview: "Define the five measurable stages in GROWTH.md, wire server-side PostHog events with zero PII, and verify live.",
    },
    {
      title: "Build the dashboard, name the leak",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(1, "Step 2 · Biggest leak", "Don't touch a line of product code until the biggest drop-off has a real number."),
      walk: {
        kicker: "POSTHOG MCP DASHBOARD",
        meta: "Funnel · WAU · Week-4 · UTMs",
        steps: [
          { title: "Let Claude build the dashboard", body: "With PostHog MCP connected, create one dashboard: activation funnel, WAU, week-4 retention and source split." },
          { title: "Pull 30-day stage conversion", body: "List users and conversion at every step; flag if the sample is still too small to trust." },
          { title: "Name the biggest leak with causes", body: "Inspect events/replays for that drop-off, list 3 evidence-backed causes, and log it in GROWTH.md." },
        ],
        callout: "Add a small Neon SQL query for exact at-risk (10–13d) and churned (14d+) counts.",
      },
      promptLabel: "build dashboard and find the leak",
      prompt: `Read GROWTH.md and use PostHog MCP plus our Neon database.

1. Create one PostHog dashboard with: activation funnel, weekly active users, weekly retention through week 4, and activation + retention by utm_content. Add a small SQL query for at-risk (10–13 days) and churned (14+ days) users.
2. Pull 30-day stage-to-stage conversion with exact user counts. Name the single biggest drop-off (flag if sample size is too small) and list 3 causes backed by event or replay evidence.
3. Write the leak and its number in GROWTH.md. Do not change product code yet.`,
      promptPreview: "Build the PostHog MCP dashboard, pull 30-day conversion, and name the biggest leak in GROWTH.md.",
    },
    {
      title: "Ship one experiment behind a flag",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(2, "Step 3 · Experiment", "One change, one metric, one decision date. Never call a winner early."),
      walk: {
        kicker: "50/50 FEATURE FLAG · NEW SIGNUPS",
        meta: "Keep control untouched",
        steps: [
          { title: "Lock the hypothesis and stop rule", body: "Example for TCGPal.app: 3 tappable sample cards on an empty scan screen to lift 24h activation." },
          { title: "Create draft flag via PostHog MCP", body: "50/50 split on new signups only, running to 100 signups per variant or 2 weeks." },
          { title: "Build variant, check at 390px", body: "Keep control identical, verify both variants on a phone screen, and log start + decision dates in GROWTH.md." },
        ],
        callout: "Changing five things at once teaches you nothing when the number moves.",
      },
      promptLabel: "ship one feature-flag experiment",
      prompt: `Read GROWTH.md (Biggest leak and Experiment).

1. Restate our hypothesis, single metric, 50/50 split on new signups, and stop rule / decision date in four lines. Wait for my OK.
2. Use PostHog MCP to create the draft feature flag and experiment, and show me before activating.
3. Build the variant cleanly behind the flag while keeping control untouched. Show both variants at 390px phone width, log the start and decision dates in GROWTH.md, and stop.`,
      promptPreview: "Lock one hypothesis and decision date, put one change behind a PostHog feature flag, and check at 390px.",
    },
    {
      title: "Catch quiet users, review Mondays",
      layout: "checklist",
      diagram: "walkthrough",
      live: live(3, "Your call · Weekly", "Sort sources by week-4 retention, not raw signups. Then update GTM-PLAN.md.", true),
      walk: {
        kicker: "RESEND AT-RISK EMAIL + MONDAY LOOP",
        meta: "10–13 days quiet · Max once/30d",
        steps: [
          { title: "Ship one compliant nudge email", body: "Daily CRON_SECRET Vercel Cron via Resend: 2 sentences, tracked link, postal footer, one-click unsubscribe + headers." },
          { title: "Run the Monday review", body: "Log all 5 stage numbers vs. last week, experiment status without calling early, and email clicks/unsubscribes." },
          { title: "Feed retention back into GTM", body: "Compare week-4 retention by utm_content so Part 4's lead scoring chases users who actually stay." },
        ],
        callout: "Next: Founder Weekend, Feb 6–7. Bring your live product and real numbers.",
      },
      promptLabel: "build at-risk email and Monday review",
      prompt: `Read GROWTH.md (and GTM-PLAN.md if present).

1. At-risk email (Resend): have me add RESEND_API_KEY to .env.local (never print it). Add email_opt_out + a one-click unsubscribe route. Build a CRON_SECRET-protected daily route (/api/at-risk) for activated users quiet 10–13 days (not opted out, not emailed in 30 days) with tracked link, postal footer, and List-Unsubscribe + List-Unsubscribe-Post: List-Unsubscribe=One-Click headers. Test against my test inbox only.
2. Monday review: pull the 5 stage numbers vs. last week, experiment status (never call early), email stats, and activation + week-4 retention by utm_content (10+ signups). Append to GROWTH.md and suggest one update to GTM-PLAN.md lead scoring.`,
      promptPreview: "Set up a compliant Resend at-risk email via Vercel Cron and run the Monday review + retention-by-source loop.",
    },
    takeHomeSlide(SLUG),
  ],
};

export const TALK = {
  slug: SLUG,
  series: 5,
  eventTitle: "Growth Engineering",
  key: "Growth",
  summary: "Measure five lifecycle stages in PostHog, fix the biggest leak behind a flag, and catch quiet users.",
  copy: "Download the growth-engineering skill and instrument TCGPal.app end to end: define five stages in GROWTH.md, wire PostHog + MCP dashboards, name the biggest leak, ship one feature-flag experiment, add a compliant Resend at-risk email, and feed week-4 retention back into GTM.",
  ...WORKUITY,
  startISO: "2027-01-26T17:00:00-07:00",
  endISO: "2027-01-26T19:00:00-07:00",
  dateLabel: "Tue Jan 26, 2027",
  timeLabel: "5:00 - 7:00 PM MST",
  rsvp: [
    { label: "RSVP on Luma", href: "https://luma.com/th31yqbc" },
    { label: "RSVP on Meetup", href: "https://www.meetup.com/shipai/events/317558906/" },
  ],
  steps: [
    { title: "Define", body: "Five lifecycle stages mapped to measurable events." },
    { title: "Measure", body: "Server-side PostHog events and one MCP dashboard." },
    { title: "Fix", body: "Name the biggest leak and ship one feature-flag experiment." },
    { title: "Nudge", body: "Compliant Resend at-risk email and Monday retention review." },
  ],
  stepsLede: "Twenty minutes of AI news, a live walkthrough of the growth-engineering skill on TCGPal.app, then five-minute demos from the room.",
  closing: ["Count what matters.", "Fix one leak."],
  skill: {
    name: "growth-engineering",
    file: ".claude/skills/growth-engineering/SKILL.md",
    href: SKILL_HREF,
    download: "SKILL.md",
    cta: "Download SKILL.md ↓",
    lede: "Drop this skill into Claude Code to instrument PostHog, build your growth dashboard, run one A/B test and ship a compliant at-risk email in GROWTH.md.",
    summary: "Defines five measurable stages, wires privacy-safe server events into PostHog, builds a funnel + week-4 retention dashboard via PostHog MCP, runs a 50/50 feature-flag test on the biggest leak, and adds a daily Resend at-risk nudge.",
    steps: [
      "Download SKILL.md into .claude/skills/growth-engineering/SKILL.md",
      "Run npx @posthog/wizard and npx @posthog/wizard mcp add",
      "Run /growth-engineering in your app folder",
      "Review numbers every Monday and feed retention-by-source back into GTM-PLAN.md",
    ],
    installCmd: SKILL_INSTALL,
  },
  example: {
    name: "TCGPal.app",
    heading: ["Tonight's", "case study."],
    lede: "Turn signups into collectors and shop vendors who scan cards every week: five stages, PostHog MCP dashboard, one activation experiment, one Resend nudge and a Monday review.",
    file: "GROWTH.md",
    pitch: "Find where users actually drop off, ship one clean experiment to fix it, and see which Part 4 sources bring users who stick.",
    jobLabel: "The goal",
    job: "Turn new TCGPal.app signups into week-4 repeat users, one leak at a time.",
    stack: ["growth-engineering SKILL.md", "PostHog + MCP", "Resend", "Vercel Cron", "Neon", "Next.js"],
    doneLabel: "Done when",
    done: [
      "Five stages defined in GROWTH.md with zero PII in event properties",
      "signed_up and card_scanned arriving in PostHog tied to user_id",
      "Dashboard live with funnel, WAU, week-4 retention and source breakdown",
      "Biggest leak named with real numbers and one feature-flag experiment running",
      "At-risk Resend email tested with postal footer and working one-click unsubscribe",
    ],
    spec: GROWTH_PLAN,
    specLabel: "The full GROWTH.md",
    specDestination: "a GROWTH.md file in your repo",
  },
  toolsLede: "One skill runs the weekly growth loop. PostHog measures and tests; Resend nudges quiet users back.",
  tools: [
    { name: "growth-engineering SKILL.md", job: "Downloadable Claude Code skill for the 5-stage growth loop", cmd: SKILL_INSTALL, href: `https://www.shipai.club${SKILL_HREF}` },
    { name: "PostHog", job: "Product analytics, funnels, retention, flags and experiments", cmd: "npx @posthog/wizard", href: "https://posthog.com/docs/libraries/next-js" },
    { name: "PostHog MCP", job: "Lets Claude Code read data and build insights and flags directly", cmd: "npx @posthog/wizard mcp add", href: "https://posthog.com/docs/model-context-protocol/claude-code" },
    { name: "Resend", job: "Sends the compliant at-risk nudge email from your verified domain", cmd: "npm install resend", href: "https://resend.com/docs/send-with-nextjs" },
    { name: "Vercel Cron Jobs", job: "Runs the daily at-risk check on a schedule", cmd: "vercel crons add --path /api/at-risk --schedule \"0 16 * * *\"", href: "https://vercel.com/docs/cron-jobs" },
    { name: "Neon", job: "Exact at-risk (10–13d) and churned (14d+) counts from your scans table", cmd: "npx neon@latest init", href: "https://neon.com" },
  ],
  deck: DECK,
};
