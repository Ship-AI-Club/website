const MEDIA_CDN_URL = (process.env.NEXT_PUBLIC_MEDIA_CDN_URL || "https://media.shipaistudio.com").replace(/\/+$/, "");

export const FOUNDER_WEEKEND = {
  id: "founder-weekend-2027",
  name: "Founder Weekend",
  path: "/hackathons/founder-weekend",
  url: "https://www.shipai.club/hackathons/founder-weekend",
  tagline: "Build an AI company. Ship it by Sunday.",
  seoTitle: "Arizona AI Hackathon in Phoenix | Founder Weekend, Feb 6–7, 2027",
  metaDescription:
    "Founder Weekend is a free two-day AI hackathon in Phoenix, Arizona on Feb 6–7, 2027. Teams of 1–4 build an AI company and pitch it to judges and investors.",
  description:
    "Founder Weekend is a free, two-day Arizona AI hackathon in Phoenix on February 6–7, 2027, presented by Ship AI and Workuity AI Exchange at Workuity Biltmore. Founders and small businesses in teams of 1–4 build an AI company or automate a real business workflow with tools like Claude Code, ChatGPT (Codex) and Grok, get expert mentorship on the floor, and pitch in five minutes for judges' awards and Crowd Favorite voting. No application, no coding required, and every team that submits gets a certificate.",
  ogImage: "/og-founder-weekend.jpg",
  dates: "February 6–7, 2027",
  datesShort: "Feb 6–7, 2027",
  startISO: "2027-02-06T09:00:00-07:00",
  endISO: "2027-02-07T16:00:00-07:00",
  deadline: "12:00 PM MST, Sunday Feb 7",
  city: "Phoenix, AZ",
  venue: "Workuity Biltmore",
  street: "2390 E Camelback Rd, Suite 130",
  address: "2390 E Camelback Rd, Suite 130, Phoenix, AZ 85016",
  rsvpUrl: "https://luma.com/ha2lclw6",
  partner: { name: "Workuity AI Exchange", url: "https://exchange.workuity.com" },
  region: "Arizona",
  cost: "Free",
  teams: "Teams of 1–4",
  prizePool: null,
  whyVideo: null,
  whyPoster: null,
};

export const FW_HOSTS = [
  {
    name: "Santos Hernandez",
    role: "Host and judge",
    photo: `${MEDIA_CDN_URL}/avatars/a4f16ea4-1faa-48e2-8217-8d497c66e4be/santos-profile-87AfTV8OdwNzGq9veGx5hs9gDefawu.png`,
  },
  { name: "Dan Kite", role: "Host and judge", photo: "/hackathon-opening/dan-kite.png" },
  {
    name: "Raj Shah",
    role: "Judge and mentor",
    photo: `${MEDIA_CDN_URL}/avatars/5e64fe05-f818-4a96-a34c-4c25de77d48c/raj-SpfPyHo8z3IKmz6ms8LeeZyPsOW5tN.jpg`,
  },
];

export const FW_MENTORS = [{ name: "Jonathan Chambless", role: "Mentor", photo: null }];

export const FW_WEEKEND = [
  {
    day: "Saturday, Feb 6",
    hours: "9 AM–5 PM",
    copy: "Kickoff, team formation and a full day of building with mentors in the room.",
    beats: [
      { time: "9 AM", what: "Kickoff and team formation" },
      { time: "All day", what: "Build with mentors on the floor" },
      { time: "5 PM", what: "Day one wraps" },
    ],
  },
  {
    day: "Sunday, Feb 7",
    hours: "9 AM–4 PM",
    copy: "Final push, submissions close at noon, five-minute pitches after lunch, Crowd Favorite voting, then awards.",
    beats: [
      { time: "9 AM", what: "Final push" },
      { time: "12 PM", what: "Submissions close" },
      { time: "Afternoon", what: "Five-minute pitches to the judges" },
      { time: "4 PM", what: "Crowd Favorite vote and judges' awards" },
    ],
  },
];

export const FW_CRITERIA = [
  { name: "Craftsmanship", parts: ["Product quality", "Attention to detail", "It works when we click it"] },
  { name: "Opportunity size", parts: ["How big the market is", "How painful the problem is"] },
  { name: "Market fit", parts: ["Founder–market fit", "Traction and product–market signal"] },
  { name: "Scalability", parts: ["Unit economics", "Tech stack", "Ability to bootstrap"] },
  { name: "The pitch", parts: ["Stays within five minutes", "Clarity", "Energy"] },
  { name: "Go-to-market", parts: ["Surface: marketing site and socials", "Growth strategy"] },
];

export const FW_BENEFITS = [
  { name: "Awards + Crowd Favorite", copy: "Judges' awards for the top teams on Sunday, plus live Crowd Favorite voting by everyone in the room." },
  { name: "Venture capitalists", copy: "Investors in the room for Sunday's pitches. Five minutes in front of people who write checks." },
  { name: "Employer network", copy: "Hiring managers from Phoenix companies watch you build and pitch. Your weekend is your interview." },
  { name: "Certificates", copy: "Every team that submits gets a verifiable certificate to share on LinkedIn." },
  { name: "Mentors", copy: "Founders, engineers and operators on the floor all weekend to unblock your startup or small business workflow." },
  { name: "Your pitch, recorded", copy: "Walk away with a filmed five-minute pitch you can send to customers and investors." },
];

export const FW_FAQS = [
  {
    q: "Who can join Founder Weekend?",
    a: "Anyone in Arizona or willing to travel to Phoenix. Founders, small business owners, operators, developers, designers, marketers and students all compete on equal footing. There is no application and no selection.",
  },
  {
    q: "Can my small business use Founder Weekend to automate an internal workflow?",
    a: "Yes. Small businesses have a unique place in the room: bring a real operational bottleneck (quoting, onboarding, scheduling, reporting or follow-ups), automate it with AI over the weekend with hands-on expert mentorship to increase your margin and save hours every week, and keep 100% ownership of what you build.",
  },
  {
    q: "How much does it cost?",
    a: "Nothing. Founder Weekend is free to enter, with no application and no selection round.",
  },
  {
    q: "Do I need a team or an idea?",
    a: "No. Come solo and form a team at Saturday's kickoff, or RSVP and register a team of up to four now. Bring an idea if you have one; we will help you find one if you don't.",
  },
  {
    q: "Do I need to know how to code?",
    a: "No. Today's AI tools let anyone ship a working product. Teams also need someone who can sell, design and pitch, and those skills are judged too.",
  },
  {
    q: "Can I bring something I've already started?",
    a: "Yes. Existing projects are welcome. Judges score what the company is by Sunday, so show what you shipped during the weekend.",
  },
  {
    q: "Who owns what we build?",
    a: "You do. Your team keeps full ownership of the code, the brand and the company.",
  },
  {
    q: "How is it judged?",
    a: "Judges score six criteria from 1 to 10: craftsmanship, opportunity size, market fit, scalability, the pitch and go-to-market. Pitches run five minutes, and going over costs points.",
  },
  {
    q: "What should I bring?",
    a: "A laptop, a charger, and accounts for the AI tools you like to use. We provide the room, Wi-Fi and power.",
  },
  {
    q: "Can I mentor, judge, sponsor or volunteer instead?",
    a: "Yes. Sign in and request the role from your dashboard, or ask in the Ship AI Discord.",
  },
];

export const FW_SPONSOR_TIERS = [
  {
    id: "title",
    name: "Title sponsor",
    price: 2500,
    slots: "1 slot",
    headline: "Your name on Founder Weekend.",
    perks: [
      "Named on every graphic, including the share image and event cards",
      "Named in the event description on the site, Luma and Meetup",
      "Named in every announcement post on LinkedIn, X and Discord",
    ],
  },
  {
    id: "sponsor",
    name: "Sponsor",
    price: 500,
    slots: "Open",
    headline: "On the page, the feed and the decks.",
    perks: [
      "Logo on the Founder Weekend page",
      "Three dedicated social posts across LinkedIn and X",
      "Logo on every educational deck we present",
    ],
  },
];
