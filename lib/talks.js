import { SERIES_TALKS, LUNCH_TALKS, STANDALONE_TALKS } from "./talks/index.js";
import { FOUNDERS_HOST_SLIDE as HOST_SLIDE, PARTNER_SLIDE, takeHomeSlide, WORKUITY } from "./talks/shared.js";

const BUILD_SKILL_HREF = "/downloads/build-the-mvp/SKILL.md";
const BUILD_SKILL_INSTALL = "curl -fsSL https://www.shipai.club/downloads/build-the-mvp/SKILL.md -o .claude/skills/build-the-mvp/SKILL.md --create-dirs";

const BUILD_SECTIONS = [
  "One-page spec",
  "Stack & auth",
  "Build in slices",
  "Polish & ship",
];

const buildLive = (now, cue, tip, you = false) => ({
  now,
  cue,
  tip,
  you,
  doc: "SPEC.md",
  sections: BUILD_SECTIONS,
});

export const SPEC_INTERVIEW_PROMPT = `Read RESEARCH.md if it exists. Interview me about my startup idea until we can write a one-page SPEC.md.

Ask one question at a time and wait for my answer. Cover:
- Who it's for and the exact moment they open it
- The one job it does
- Five things it will not do in version one
- What the phone screen shows from sign-in to result
- What tables it keeps, including an ai_calls table logging tokens and cost on every call
- What done looks like: five checks I can test on my phone

Push back when an answer is vague or tries to build two apps at once. Write SPEC.md to one page, then stop and wait for my OK before writing code.`;

export const EXAMPLE_SPEC = `# TCGPal.app - SPEC.md

## Problem
At a card show or opening a binder, collectors spend minutes checking eBay sold listings and guessing centering by eye before paying $25 to grade a card.

## User
A trading card collector or show buyer on their phone with a raw card and 30 seconds to decide.

## The one job
Scan or look up a card and return live comps plus an AI condition pre-grade in under 15 seconds.

## Out of scope
- No marketplace, checkout or escrow
- No social feed, profiles or chat
- No full portfolio tax accounting
- No multi-currency or foreign language editions
- No custom themes or settings page

## Screen (phone first)
1. Sign up or sign in with email and password (Better Auth)
2. One scan/upload input ("Snap or enter a card") and a "Check card" button
3. Result card: card name, live market comp range, centering/corner/edge/surface subgrades, and a clear "Worth grading?" note
4. "Your scans" below: past checks, newest first, private to the signed-in account

## Data
Better Auth tables for users and sessions, plus two tables:
- \`scans\`: \`id\`, \`user_id\`, \`card_name\`, \`result\` (JSON), \`created_at\`
- \`ai_calls\`: \`id\`, \`user_id\`, \`model\`, \`input_tokens\`, \`output_tokens\`, \`cost\`, \`created_at\` (one row on every AI call, including failures)

## Money and limits
Free limit and paid cap carry over from RESEARCH.md. No payments yet.
- Count this month's \`ai_calls\` for the user on the server before calling any model.
- At the free limit (15 scans/month), skip the model call and show "You've used your 15 free scans this month. Pro is coming soon."

## AI
One server route calls a vision-capable model through the AI SDK and Vercel AI Gateway (check vercel.com/ai-gateway/models for the current ID) and returns structured JSON. 15-second timeout; on failure show "Couldn't read that card right now" and save nothing. Photos under 5 MB, never stored.

## Done when
- [ ] On a 390px phone screen, I can sign up, sign in and sign out
- [ ] Uploading a card photo returns structured comps and subgrades in under 15 seconds
- [ ] "Your scans" keeps my history after a refresh, and another account cannot see it
- [ ] Every check writes one \`ai_calls\` row and the 16th call this month stops on the server with the friendly message
- [ ] Live on a Vercel URL
`;

const BUILD_NIGHT_DECK = {
  title: "Build the MVP",
  includeRoiSlide: false,
  includeShowcaseSlide: false,
  visual: true,
  slides: [
    {
      title: "",
      layout: "checklist",
      diagram: "stage",
      stage: {
        scene: "launch",
        dark: true,
        logo: true,
        kicker: "FOUNDERS NIGHT · PART 2 · TUE JAN 5",
        lines: ["Build the"],
        em: "MVP",
        body: "One skill. One page spec. Live on Vercel tonight.",
      },
    },
    HOST_SLIDE,
    PARTNER_SLIDE,
    {
      title: "Tonight",
      layout: "checklist",
      diagram: "result",
      items: [
        { title: "Spec", body: "One user, one job, one page." },
        { title: "Stack", body: "Next.js, Neon, auth and AI." },
        { title: "Build", body: "Vertical slices, phone first." },
        { title: "Ship", body: "Break it, fix it, go live." },
      ],
    },
    {
      title: "Grab the skill",
      layout: "checklist",
      diagram: "skill",
      skill: {
        kicker: "CLAUDE CODE SKILL",
        file: "build-the-mvp",
        summary: "One file. Turns RESEARCH.md into SPEC.md and ships a working MVP on Vercel.",
        href: BUILD_SKILL_HREF,
        download: "SKILL.md",
        cta: "Download SKILL.md ↓",
        steps: [
          {
            title: "Save it in your project",
            body: "Download it or run one command.",
            cmd: BUILD_SKILL_INSTALL,
          },
          {
            title: "Add planning & polish skills",
            body: "Optional: Matt Pocock (/grill-me) and Emil Kowalski (/break-ui).",
          },
          {
            title: "Run /build-the-mvp",
            body: "Start from RESEARCH.md or a fresh idea.",
          },
        ],
      },
      promptLabel: "install the skill and optional plugins",
      prompt: `1. Save the skill (terminal):
${BUILD_SKILL_INSTALL}

2. Optional planning and UI polish skills (terminal):
claude plugin install mattpocock-skills@claude-plugins-official
npx skills@latest add emilkowalski/skills

3. Start in Claude Code:
/build-the-mvp`,
      promptPreview: "Save SKILL.md, add optional planning and UI skills, then run /build-the-mvp.",
      promptDestination: "your terminal, then Claude Code",
    },
    {
      title: "One page drives the build",
      layout: "checklist",
      diagram: "doc",
      doc: {
        file: "SPEC.md",
        sections: [
          { h: "01 User & job", lit: true, lines: ["Collector at a show. Scan a card and pre-grade it in 15 seconds."] },
          { h: "02 Out of scope", lines: ["No marketplace, social feed, chat or settings page."] },
          { h: "03 Data & cost", lines: ["scans table + ai_calls logging tokens and cost from day one."] },
          { h: "04 Done when", lines: ["[ ] Works at 390px phone width", "[ ] Free limit runs on the server", "[ ] Live on Vercel"] },
        ],
      },
      takeaway: "The bottleneck used to be code. Now it's clarity.",
    },
    {
      title: "Five tools, one job each",
      layout: "checklist",
      diagram: "calls",
      calls: [
        { name: "App framework", id: "Next.js (App Router + Tailwind)", price: "npx create-next-app@latest" },
        { name: "Postgres + MCP", id: "Neon serverless database", price: "npx neon@latest init" },
        { name: "Email sign-in", id: "Better Auth in your own DB", price: "npm install better-auth" },
        { name: "AI calls + cost", id: "AI SDK + Vercel AI Gateway", price: "npm install ai" },
        { name: "Live hosting", id: "Vercel deploy on every push", price: "npx vercel" },
      ],
      takeaway: "Every secret stays in .env.local and Vercel. Never printed or committed.",
    },
    {
      title: "Start with a one-page spec",
      layout: "checklist",
      diagram: "walkthrough",
      live: buildLive(0, "Step 1 · SPEC.md", "Write five things you will NOT build. That saves half the night."),
      walk: {
        kicker: "CASE STUDY · TCGPAL.APP",
        meta: "RESEARCH.md → SPEC.md",
        steps: [
          { title: "Carry over Part 1 decisions", body: "Pull the customer, free limit (15 scans) and AI cost logging straight from RESEARCH.md." },
          { title: "Let Claude grill the idea", body: "Run /grill-me or the spec interview so vague answers get challenged before code starts." },
          { title: "Lock five Done-when checks", body: "Every check must be something you can click and prove on your phone tonight." },
        ],
        callout: "Never prompt 'build me an app.' The one-page spec is the prompt.",
      },
      promptLabel: "write the one-page SPEC.md",
      prompt: SPEC_INTERVIEW_PROMPT,
      promptPreview: "Interview me one question at a time, push back on vague answers, and write a one-page SPEC.md.",
    },
    {
      title: "Wire the stack in order",
      layout: "checklist",
      diagram: "walkthrough",
      live: buildLive(1, "Step 2 · Stack", "Stop after each piece so you never debug three broken layers at once."),
      walk: {
        kicker: "FOUNDATIONS · ONE STEP AT A TIME",
        meta: "Next.js · Neon · Auth · AI Gateway",
        steps: [
          { title: "Scaffold Next.js and Neon", body: "Create the app, move SPEC.md inside, and run npx neon@latest init to wire Postgres + MCP." },
          { title: "Add Better Auth", body: "Email and password sign-in stored in your own Neon tables, with BETTER_AUTH_SECRET in .env.local." },
          { title: "Log every AI call from day one", body: "Add AI SDK + AI Gateway and create the ai_calls table so real token costs replace guesses immediately." },
        ],
        callout: "Check vercel.com/ai-gateway/models for the live model ID. Never guess from memory.",
      },
      promptLabel: "set up Next.js, Neon, auth and AI",
      prompt: `Read SPEC.md. Set up the foundations one step at a time, stopping after each step.

1. Create a Next.js app with TypeScript, Tailwind CSS and App Router:
   npx create-next-app@latest mvp-app --ts --tailwind --app --eslint --use-npm --yes
   Move SPEC.md inside it. Tell me to cd into the folder, run npx neon@latest init, and restart Claude Code there.
2. Confirm DATABASE_URL is in .env.local (or create the database with Neon tools). Never print secrets.
3. Add Better Auth with email and password against Postgres, generate BETTER_AUTH_SECRET in .env.local, and create its tables.
4. Install the AI SDK (npm install ai), ask me to paste AI_GATEWAY_API_KEY into .env.local, and create only the tables SPEC.md names (including ai_calls).

Do not build feature screens yet. List the 4 smallest vertical slices to reach Done when and wait for my OK.`,
      promptPreview: "Scaffold Next.js, wire Neon, Better Auth and AI Gateway one step at a time, then list the build slices.",
    },
    {
      title: "Build slice by slice, steer from spec",
      layout: "checklist",
      diagram: "walkthrough",
      live: buildLive(2, "Step 3 · Build", "When it drifts, quote the exact line in SPEC.md and tell it to fix only that."),
      walk: {
        kicker: "VERTICAL SLICES · PHONE FIRST",
        meta: "Check localhost:3000 at 390px",
        steps: [
          { title: "Slice 1 & 2: sign-in + core job", body: "Ship email sign-in first, then the card scan route returning structured JSON with a 15s timeout." },
          { title: "Slice 3 & 4: history + server cap", body: "Save scans privately per user, log every call in ai_calls, and stop at the free limit on the server." },
          { title: "Steer back when it invents", body: "Quote the line from SPEC.md, describe what you saw, and fix only that. Nothing from Out of scope." },
        ],
        callout: "Every slice gets checked at 390px phone width before starting the next one.",
      },
      promptLabel: "build the slices and steer back",
      prompt: `Read SPEC.md. Build the approved slices one at a time.

Rules for every slice:
- Build only the current slice. Never add anything under Out of scope.
- Log every AI call (including failures) to ai_calls, and check the free monthly limit on the server before calling the model.
- After each slice, run the app, tell me the exact screen and test case to check at 390px phone width, and wait for my OK.

If something drifts from the spec, I'll reply with:
"That doesn't match SPEC.md. I saw: [what happened]. The spec says: [quote]. Explain why in one sentence, fix only that, and tell me what to check."`,
      promptPreview: "Build one vertical slice at a time, enforce the free limit on the server, and verify each at 390px.",
    },
    {
      title: "Break the UI, verify and ship",
      layout: "checklist",
      diagram: "walkthrough",
      live: buildLive(3, "Your turn · Ship", "Test ugly inputs and timeouts before anyone else touches your URL.", true),
      walk: {
        kicker: "POLISH & LIVE DEPLOY",
        meta: "Done when → GitHub → Vercel",
        steps: [
          { title: "Try to break the screen", body: "Run /break-ui on long card names, empty states, bad photos, timeouts and hitting the free limit." },
          { title: "Check every Done-when box", body: "Prove sign-in, scan speed, private history, ai_calls logging and the server limit all work." },
          { title: "Push live on Vercel", body: "Push to GitHub, deploy on Vercel with DATABASE_URL, BETTER_AUTH_SECRET and AI_GATEWAY_API_KEY." },
        ],
        callout: "Next: The Front Door, Tue Jan 12. Give your live app a landing page and tracking.",
      },
      promptLabel: "break the UI, verify and deploy",
      prompt: `1. Run /break-ui (or test manually at 390px phone width) with worst-case data: very long names, an empty state, a non-food/blurry image, an API timeout, and hitting the free monthly limit. Fix what breaks one issue at a time.
2. Test every check under Done when in SPEC.md and report pass or fail. Fix any failures first.
3. Get it live: push to GitHub, connect to Vercel, confirm DATABASE_URL, BETTER_AUTH_SECRET and AI_GATEWAY_API_KEY are set in Vercel (ask me before any login step), and give me the live URL to open on my phone.`,
      promptPreview: "Run /break-ui with worst-case data, pass every Done-when check, and deploy live on Vercel.",
    },
    takeHomeSlide("claude-code-build-night"),
  ],
};

const BUILD_NIGHT_TALKS = [
  {
    slug: "claude-code-build-night",
    series: 2,
    eventTitle: "Build the MVP",
    key: "MVP",
    summary: "Turn RESEARCH.md into a one-page SPEC.md and ship a working app live on Vercel tonight.",
    copy: "Download the build-the-mvp skill and watch Claude Code take TCGPal.app from a one-page spec to a live Next.js + Neon + Better Auth + AI Gateway app with per-user cost logging and server-side limits.",
    ...WORKUITY,
    startISO: "2027-01-05T17:00:00-07:00",
    endISO: "2027-01-05T19:00:00-07:00",
    dateLabel: "Tue Jan 5, 2027",
    timeLabel: "5:00 - 7:00 PM MST",
    rsvp: [
      { label: "RSVP on Luma", href: "https://luma.com/u0d4mqdn" },
      { label: "RSVP on Meetup", href: "https://www.meetup.com/shipai/events/317432282/" },
    ],
    steps: [
      { title: "Spec", body: "Turn RESEARCH.md into one clear page with five things out of scope." },
      { title: "Stack", body: "Wire Next.js, Neon Postgres, Better Auth and Vercel AI Gateway." },
      { title: "Build", body: "Ship vertical slices at phone width, logging every AI call." },
      { title: "Ship", body: "Break the UI, pass Done when, and open the live Vercel URL." },
    ],
    stepsLede: "Twenty minutes of AI news, a live walkthrough of the build-the-mvp skill, then five-minute demos from the room.",
    closing: ["Download the skill.", "Leave with a live URL."],
    skill: {
      name: "build-the-mvp",
      file: ".claude/skills/build-the-mvp/SKILL.md",
      href: BUILD_SKILL_HREF,
      download: "SKILL.md",
      cta: "Download SKILL.md ↓",
      lede: "Drop this skill into Claude Code to go from RESEARCH.md to a live Vercel MVP, slice by slice.",
      summary: "Writes a tight one-page SPEC.md, wires Next.js + Neon + Better Auth + AI Gateway with per-user ai_calls cost tracking, enforces free limits on the server, stress-tests the UI at 390px, and deploys to Vercel.",
      steps: [
        "Download SKILL.md into .claude/skills/build-the-mvp/SKILL.md",
        "Optional: add Matt Pocock (/grill-me) and Emil Kowalski (/break-ui) skills",
        "Run /build-the-mvp inside your project folder",
        "Check each slice on localhost:3000 at phone width, then deploy live",
      ],
      installCmd: BUILD_SKILL_INSTALL,
    },
    toolsLede: "One skill runs the build. Five tools handle the app, database, sign-in, AI calls and hosting.",
    tools: [
      { name: "build-the-mvp SKILL.md", job: "Downloadable Claude Code skill that takes you from SPEC.md to Vercel", cmd: BUILD_SKILL_INSTALL, href: `https://www.shipai.club${BUILD_SKILL_HREF}` },
      { name: "Matt Pocock's skills", job: "Planning: /grill-me, /to-spec, /to-tickets", cmd: "claude plugin install mattpocock-skills@claude-plugins-official", href: "https://github.com/mattpocock/skills" },
      { name: "Emil Kowalski's skills", job: "UI polish: /break-ui, /animate, /emil-design-eng", cmd: "npx skills@latest add emilkowalski/skills", href: "https://github.com/emilkowalski/skills" },
      { name: "Next.js", job: "App Router, TypeScript and Tailwind CSS", cmd: "npx create-next-app@latest", href: "https://nextjs.org" },
      { name: "Neon", job: "Serverless Postgres plus its MCP server and agent skills", cmd: "npx neon@latest init", href: "https://neon.com" },
      { name: "Better Auth", job: "Email and password sign-in in your own Postgres tables", cmd: "npm install better-auth", href: "https://www.better-auth.com" },
      { name: "AI SDK + AI Gateway", job: "Structured model calls with per-user cost logging", cmd: "npm install ai", href: "https://vercel.com/docs/ai-gateway" },
      { name: "Vercel", job: "Live URL on every push", cmd: "npx vercel", href: "https://vercel.com" },
    ],
    example: {
      file: "SPEC.md",
      name: "TCGPal.app",
      heading: ["Tonight's", "case study."],
      lede: "The one-page spec we carry straight out of Part 1's RESEARCH.md: one user, one job, five things out of scope, and real AI cost logging from day one.",
      pitch: "Scan or enter a raw trading card and return live market comps plus an AI condition pre-grade in under 15 seconds.",
      jobLabel: "The one job",
      job: "Turn a quick phone photo of a raw card into live comps and an honest pre-grade before you buy or pay $25 to grade it.",
      stack: ["build-the-mvp SKILL.md", "Next.js", "Better Auth", "Neon", "AI SDK + Gateway", "Vercel"],
      doneLabel: "Done when",
      done: [
        "Sign up, sign in and sign out at 390px phone width",
        "Card check returns live comps and subgrades in under 15 seconds",
        "Scan history stays private to your account after a refresh",
        "Every call logs to ai_calls and the free limit blocks extra calls on the server",
        "Live on a Vercel URL",
      ],
      spec: EXAMPLE_SPEC,
      specLabel: "The full SPEC.md",
      specDestination: "a SPEC.md file",
    },
    deck: BUILD_NIGHT_DECK,
  },
];

export const TALKS = [...[...BUILD_NIGHT_TALKS, ...SERIES_TALKS].sort((a, b) => a.series - b.series), ...LUNCH_TALKS, ...STANDALONE_TALKS];

export function talkBySlug(slug) {
  return TALKS.find((t) => t.slug === slug) ?? null;
}

export function talkPrompts(talk) {
  return (talk.deck?.slides || []).filter((s) => s.prompt).map((s) => ({ title: s.title, label: s.promptLabel || s.title, prompt: s.prompt }));
}

export function talkScheduled(talk) {
  return Boolean(talk.startISO);
}

export function talkEnded(talk, now = Date.now()) {
  return talkScheduled(talk) && now >= new Date(talk.endISO).getTime();
}

export const SERIES_NAME = "Founders Night";
export const LUNCH_NAME = "Lunch & Learn";

export function talkFullTitle(talk) {
  if (talk.series) return `${SERIES_NAME}: ${talk.eventTitle}`;
  if (talk.lunch) return `${LUNCH_NAME}: ${talk.eventTitle}`;
  return talk.eventTitle;
}

export function talkListingTitle(talk) {
  return `Phoenix | ${talkFullTitle(talk)}`;
}

export function talkKind(talk) {
  if (talk.series) return `${SERIES_NAME} · Part ${talk.series}`;
  if (talk.lunch) return LUNCH_NAME;
  return "Standalone talk";
}

export function talkWhen(talk) {
  return talkScheduled(talk) ? `${talk.dateLabel} · ${talk.timeLabel}` : "Date to be announced";
}
