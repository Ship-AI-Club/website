import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { EVENT } from "./hackathon.js";

/* ------------------------------------------------------------------
   Transactional email — Amazon SES (SESv2) primary, Resend fallback.

   On AWS ECS Fargate, SESv2Client authenticates automatically via the
   ECS task IAM role (zero static access keys). Every message is sent
   as text *and* html: the code in a login email has to be readable in
   a plain-text client, in a notification preview, and in a dark-mode
   inbox, so the text part is the real one and the html is a wrapper
   around it.

   Env:
     EMAIL_PROVIDER         "ses" (default) | "resend" | "none"
     SES_REGION             defaults to AWS_REGION || AWS_DEFAULT_REGION || "us-east-1"
     SES_FROM_EMAIL         defaults to AUTH_EMAIL_FROM || "Ship AI <hi@shipai.club>"
     SES_CONFIGURATION_SET  optional SES configuration set name
     ADMIN_EMAIL            where role requests and submissions get announced
     RESEND_API_KEY         legacy fallback only when EMAIL_PROVIDER=resend

   With EMAIL_PROVIDER=none (or console), send() logs the message and
   reports success for local development without a mail provider.
------------------------------------------------------------------ */

const RESEND_API = "https://api.resend.com/emails";

/* Every link we email is absolute, so this has to be the origin the
   recipient can actually reach. Production is the canonical domain;
   SITE_URL overrides it locally, where a magic link pointing at
   www.shipai.club would sign you into production instead of the
   dev server you were testing. */
export const SITE = (process.env.SITE_URL || "https://www.shipai.club").replace(/\/$/, "");
export const FROM =
  process.env.SES_FROM_EMAIL?.trim() ||
  process.env.AUTH_EMAIL_FROM?.trim() ||
  "Ship AI <hi@shipai.club>";

/* Replies to transactional mail should reach a human inbox. Mail to
   shipai.club is received (catch-all via SES inbound -> S3) and shows
   up in /admin/email, so a reply here isn't a black hole. */
export const INBOX = process.env.REPLY_TO_EMAIL || "hi@shipai.club";

let cachedSesClient = null;
let cachedSesRegion = null;

function sesRegion() {
  return (
    (process.env.SES_REGION || "").trim() ||
    (process.env.AWS_REGION || "").trim() ||
    (process.env.AWS_DEFAULT_REGION || "").trim() ||
    "us-east-1"
  );
}

function getSesClient() {
  const region = sesRegion();
  if (!cachedSesClient || cachedSesRegion !== region) {
    cachedSesClient = new SESv2Client({ region });
    cachedSesRegion = region;
  }
  return cachedSesClient;
}

function fromAddress() {
  return (
    (process.env.SES_FROM_EMAIL || "").trim() ||
    (process.env.AUTH_EMAIL_FROM || "").trim() ||
    "Ship AI <hi@shipai.club>"
  );
}

/**
 * Resolves the active outbound email provider.
 *
 * Uses AWS SES whenever EMAIL_PROVIDER=ses, when running on AWS
 * (ECS_CONTAINER_METADATA_URI_V4 / APP_ENV=production), or when
 * RESEND_API_KEY is absent. Keeps Resend only as an explicit legacy
 * fallback when EMAIL_PROVIDER=resend and RESEND_API_KEY is set.
 */
export function emailProvider(env = process.env) {
  const explicit = (env.EMAIL_PROVIDER || "").trim().toLowerCase();
  const hasResendKey = Boolean((env.RESEND_API_KEY || "").trim());

  if (explicit === "none" || explicit === "console") return "none";
  if (explicit === "resend" && hasResendKey) return "resend";

  const onAws = Boolean(
    (env.ECS_CONTAINER_METADATA_URI_V4 || "").trim() ||
      (env.APP_ENV || "").trim().toLowerCase() === "production" ||
      (env.AWS_EXECUTION_ENV || "").trim(),
  );

  if (explicit === "ses" || onAws || !hasResendKey) return "ses";
  return "ses";
}

export function mailConfigured() {
  return emailProvider() !== "none";
}

export function adminEmail() {
  return process.env.ADMIN_EMAIL || process.env.INTAKE_NOTIFY_EMAIL || "";
}

/* The Star fix, as far as email clients allow: paper ground, sheet
   card, banknote ink, square corners, hairlines, and the Ship AI
   lockup on top. Web fonts are a coin flip in mail, so the display
   face falls back to Georgia and the body to Helvetica. Inline styles
   only. */
function wrap({ heading, body, cta }) {
  const button = cta
    ? `<tr><td style="padding:4px 0 8px">
         <a href="${cta.href}" style="display:inline-block;background:#0D241E;color:#F3EFE3;
            text-decoration:none;font-weight:600;font-size:15px;padding:14px 26px;
            border-radius:0">${cta.label}</a>
       </td></tr>`
    : "";

  return `<!doctype html>
<html><head><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"></head>
<body style="margin:0;padding:0;background:#F3EFE3;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"
       style="background:#F3EFE3;padding:40px 16px">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
           style="max-width:560px;background:#FBF9F3;border:1px solid #D6CFBC;
                  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;
                  color:#0D241E">
      <tr><td style="padding:32px 36px 22px;border-bottom:1px solid #D6CFBC">
        <a href="${SITE}" style="text-decoration:none"><img src="${SITE}/brand/email-logo.png"
           width="154" alt="Ship AI" style="display:block;border:0;height:auto;width:154px"></a>
      </td></tr>
      <tr><td style="padding:34px 36px 0;font-family:Georgia,'Times New Roman',serif;font-size:30px;
                     font-weight:400;letter-spacing:-.015em;line-height:1.15;color:#0D241E">${heading}</td></tr>
      <tr><td style="padding:18px 36px 22px;font-size:16px;line-height:1.65;color:#0D241E">${body}</td></tr>
      ${cta ? `<tr><td style="padding:0 36px 30px"><table role="presentation" cellpadding="0" cellspacing="0">${button}</table></td></tr>` : ""}
      <tr><td style="border-top:1px solid #D6CFBC;padding:20px 36px 26px;font-size:12px;
                     line-height:1.6;color:#4B5B53">
        Ship AI &middot; Practical AI, Built Together<br>
        <a href="${SITE}" style="color:#4B5B53">shipai.club</a> &middot; Phoenix, Arizona
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

async function sendViaSes({ recipients, subject, text, html, replyTo, headers }) {
  const configurationSet = (process.env.SES_CONFIGURATION_SET || "").trim() || undefined;
  const headerList = Object.entries(headers || {})
    .filter(([, value]) => Boolean(value))
    .map(([Name, Value]) => ({ Name, Value: String(Value) }));

  const command = new SendEmailCommand({
    FromEmailAddress: fromAddress(),
    Destination: { ToAddresses: recipients },
    ReplyToAddresses: [replyTo || INBOX],
    ...(configurationSet ? { ConfigurationSetName: configurationSet } : {}),
    Content: {
      Simple: {
        Subject: { Data: subject, Charset: "UTF-8" },
        Body: {
          Text: { Data: text, Charset: "UTF-8" },
          Html: { Data: html, Charset: "UTF-8" },
        },
        ...(headerList.length ? { Headers: headerList } : {}),
      },
    },
  });

  const sent = await getSesClient().send(command, {
    abortSignal: AbortSignal.timeout(10_000),
  });
  return { ok: true, id: sent.MessageId };
}

async function sendViaResend({ recipients, subject, text, html, replyTo, headers }) {
  const key = (process.env.RESEND_API_KEY || "").trim();
  const res = await fetch(RESEND_API, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: fromAddress(),
      to: recipients,
      subject,
      text,
      html,
      reply_to: replyTo || INBOX,
      ...(headers ? { headers } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("email: resend rejected the message", res.status, detail);
    return { ok: false, error: `resend ${res.status}` };
  }
  const sent = await res.json().catch(() => ({}));
  return { ok: true, id: sent.id };
}

/**
 * Sends one email. Never throws — a failed notification must not fail
 * the action that triggered it. Returns { ok, skipped, error }.
 *
 * Login codes are the exception: requestLoginCode() checks the return
 * value, because "we sent you a code" is a lie if we didn't.
 */
export async function send({ to, subject, text, heading, body, cta, replyTo, headers }) {
  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (!recipients.length) return { ok: false, skipped: true, error: "no recipient" };

  const provider = emailProvider();
  if (provider === "none") {
    console.info(
      `\n[email: not sent — EMAIL_PROVIDER=${process.env.EMAIL_PROVIDER || "none"}]\n  to: ${recipients.join(", ")}\n  subject: ${subject}\n${text
        .split("\n")
        .map((l) => `  ${l}`)
        .join("\n")}\n`,
    );
    return { ok: true, skipped: true };
  }

  const html = wrap({ heading: heading ?? subject, body: body ?? "", cta });

  try {
    if (provider === "resend") {
      return await sendViaResend({ recipients, subject, text, html, replyTo, headers });
    }
    return await sendViaSes({ recipients, subject, text, html, replyTo, headers });
  } catch (error) {
    console.error(`email: ${provider} send failed`, error);
    return { ok: false, error: provider === "ses" ? error?.name || "ses" : "network" };
  }
}

/* ---------- the messages ---------- */

export function loginCodeEmail({ to, code, link, minutes }) {
  return send({
    to,
    subject: `${code} is your Ship AI sign-in code`,
    heading: "Your sign-in code",
    text: [
      `Your Ship AI sign-in code is ${code}`,
      "",
      `It expires in ${minutes} minutes and works once.`,
      "",
      "Or open this link to sign in directly:",
      link,
      "",
      "If you didn't ask for this, ignore it — nobody can sign in without the code.",
    ].join("\n"),
    body: `
      <p style="margin:0 0 20px">Enter this code to sign in. It expires in
        ${minutes} minutes and works once.</p>
      <p style="margin:0 0 20px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
                font-size:34px;letter-spacing:.32em;color:#0D241E;font-weight:600">${code}</p>
      <p style="margin:0;color:#4B5B53;font-size:13px">If you didn't ask for this, ignore it —
        nobody can sign in without the code.</p>`,
    cta: { href: link, label: "Sign in" },
  });
}

export function roleRequestReceivedEmail({ to, name, role }) {
  return send({
    to,
    subject: `Your request to ${role === "sponsor" ? "sponsor" : role} Zero to Launch`,
    heading: "Request received",
    text: [
      `${name || "Hi"} —`,
      "",
      `We've got your request to ${role === "sponsor" ? "sponsor" : `${role} at`} ${EVENT.name}.`,
      "Santos reads every one of these himself and comes back with a real answer,",
      "usually within a couple of days.",
      "",
      `Track it at ${SITE}/dashboard/requests`,
    ].join("\n"),
    body: `<p style="margin:0 0 16px">We've got your request to
      ${role === "sponsor" ? "sponsor" : `${role} at`} <strong>${EVENT.name}</strong>.</p>
      <p style="margin:0">Santos reads every one of these himself and comes back with a
      real answer, usually within a couple of days.</p>`,
    cta: { href: `${SITE}/dashboard/requests`, label: "Track your request" },
  });
}

export function roleDecidedEmail({ to, name, role, approved, note }) {
  const verb = { sponsor: "sponsor", mentor: "mentor", judge: "judge" }[role] || role;
  return send({
    to,
    subject: approved
      ? `You're confirmed as a ${verb} for Zero to Launch`
      : `About your ${verb} request`,
    heading: approved ? `You're in — ${verb}, confirmed.` : "About your request",
    text: [
      `${name || "Hi"} —`,
      "",
      approved
        ? `You're confirmed as a ${verb} for ${EVENT.name}, ${EVENT.dates}.`
        : `We can't take you on as a ${verb} this round.`,
      note ? `\n${note}\n` : "",
      approved
        ? `Your dashboard has what happens next: ${SITE}/dashboard`
        : "It's not a no forever — the next season comes around fast.",
    ]
      .filter(Boolean)
      .join("\n"),
    body: approved
      ? `<p style="margin:0 0 16px">You're confirmed as a <strong>${verb}</strong> for
         ${EVENT.name}, ${EVENT.dates}.</p>${note ? `<p style="margin:0 0 16px">${note}</p>` : ""}
         <p style="margin:0">Your dashboard has what happens next.</p>`
      : `<p style="margin:0 0 16px">We can't take you on as a ${verb} this round.</p>
         ${note ? `<p style="margin:0 0 16px">${note}</p>` : ""}
         <p style="margin:0">It's not a no forever — the next season comes around fast.</p>`,
    cta: approved ? { href: `${SITE}/dashboard`, label: "Open your dashboard" } : null,
  });
}

export function judgeAssignedEmail({ to, name, count }) {
  return send({
    to,
    subject: `${count} project${count === 1 ? "" : "s"} assigned to you to judge`,
    heading: "Your judging assignments are up",
    text: [
      `${name || "Hi"} —`,
      "",
      `${count} project${count === 1 ? " has" : "s have"} been assigned to you.`,
      "Score design, craft, and receipts equally, from 0 to 10.",
      "Receipts are evidence of shipped pages, working features, and improvements.",
      "",
      `${SITE}/judge`,
    ].join("\n"),
    body: `<p style="margin:0 0 16px"><strong>${count}</strong> project${count === 1 ? " has" : "s have"}
      been assigned to you.</p>
      <p style="margin:0">Score design, craft, and receipts equally, from 0 to 10.
      Receipts are evidence of shipped pages, working features, and improvements.</p>`,
    cta: { href: `${SITE}/judge`, label: "Open your scorecards" },
  });
}

export function submissionReceiptEmail({ to, project, category, deadline }) {
  return send({
    to,
    subject: `Submitted: ${project}`,
    heading: "Submission received",
    text: [
      `${project} is in, entered for ${category}.`,
      "",
      `You can keep editing it until ${deadline}. After that it locks.`,
      "",
      `${SITE}/dashboard/submission`,
    ].join("\n"),
    body: `<p style="margin:0 0 16px"><strong>${project}</strong> is in, entered for
      ${category}.</p><p style="margin:0">You can keep editing it until ${deadline}.
      After that it locks.</p>`,
    cta: { href: `${SITE}/dashboard/submission`, label: "Review your submission" },
  });
}

export function certificateIssuedEmail({ to, name, credential, url }) {
  return send({
    to,
    subject: `Your ${EVENT.name} certification`,
    heading: "Your certification is live",
    text: [
      `${name || "Hi"} —`,
      "",
      `${credential}`,
      "",
      "It lives at a permanent public URL you can link from LinkedIn or a job",
      "application. The exact fields LinkedIn asks for are on the page.",
      "",
      url,
    ].join("\n"),
    body: `<p style="margin:0 0 16px"><strong>${credential}</strong></p>
      <p style="margin:0">It lives at a permanent public URL you can link from LinkedIn or a
      job application. The exact fields LinkedIn asks for are on the page.</p>`,
    cta: { href: url, label: "View your certificate" },
  });
}

const esc = (value) =>
  String(value ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function certificateReadyEmail({ to, name, certificates, resultsUrl, testLabel }) {
  const first = String(name || "").trim().split(/\s+/)[0];
  const hello = first ? `Hi ${first},` : "Hi,";
  const placed = certificates.find((c) => c.placement);
  const many = certificates.length > 1;
  const place = placed
    ? placed.placement.replace(/(First|Second|Third) place/, (m) => m.toLowerCase()).replace(" · ", " and ")
    : "";

  const subject = placed
    ? `${placed.placement.replace(" · ", " and ")} at the ${EVENT.name}`
    : "You shipped. Your certificate is online.";

  const opener = placed
    ? `Congratulations. ${placed.project} took ${place} at the ${EVENT.name}, and I could not be happier for you.`
    : `I am still thinking about the ${EVENT.name}. You put real work out in front of people, and that takes guts. You felt the fear and did it anyway. That is the whole thing.`;

  const online = placed
    ? `Your certificate${many ? "s are" : " is"} online now. ${many ? "Each has" : "It has"} its own public link, so you can send it to anyone, put it on your site, or add it to LinkedIn in one click. The button on the page fills in the form for you.`
    : `Your certificate${many ? "s are" : " is"} online now. ${many ? "Each has" : "It has"} its own public link, so you can send it to anyone, put it on your site, or add it to LinkedIn in one click. The button on the page fills in the form for you.`;

  const everyone = placed
    ? "The winners are up on the results page, and so is everyone else, because everyone who shipped is a winner to me. The work that room delivered was inspiring, and every team made it better."
    : "Here is what I want you to know: everyone who shipped is a winner to me. Yes, we named first, second and third. But what this room delivered was inspiring, and every single team made it better.";

  const close = placed ? "Thank you for building with us. Keep going." : "Thank you for showing up and shipping. Keep going.";

  const lines = certificates.map((c) => `${c.project}: ${c.url}`);

  return send({
    to,
    subject: testLabel ? `[Test, sample for ${testLabel}] ${subject}` : subject,
    heading: placed ? `${placed.placement}. Congratulations.` : "You shipped.",
    text: [
      hello,
      "",
      opener,
      "",
      online,
      "",
      ...lines,
      "",
      everyone,
      "",
      `See everything everyone built: ${resultsUrl}`,
      "",
      close,
      "",
      "Just ship it.",
      "Santos",
      "Ship AI",
    ].join("\n"),
    body: `<p style="margin:0 0 14px">${esc(hello)}</p>
      <p style="margin:0 0 14px">${esc(opener)}</p>
      <p style="margin:0 0 14px">${esc(online)}</p>
      ${certificates
        .map(
          (c) =>
            `<p style="margin:0 0 6px"><a href="${esc(c.url)}" style="color:#1C5544;font-weight:600;text-decoration:underline">${esc(c.project)}</a></p>`,
        )
        .join("")}
      <p style="margin:14px 0 14px">${esc(everyone)}</p>
      <p style="margin:0 0 14px"><a href="${esc(resultsUrl)}" style="color:#1C5544">See everything everyone built</a></p>
      <p style="margin:0 0 14px">${esc(close)}</p>
      <p style="margin:0">Just ship it.<br>Santos<br>Ship AI</p>`,
    cta: { href: certificates[0].url, label: many ? "View your certificates" : "View your certificate" },
  });
}

/**
 * Fire-and-forget note to Santos. Skipped when ADMIN_EMAIL is unset.
 *
 * `replyTo` is the point of this one: a role request or a submission
 * notice is about a specific person, so hitting reply in a normal
 * mail client should reach *them*, not noreply@. Without it every
 * one of these is a dead end that has to be answered by hand from
 * somewhere else.
 */
const escapeHtml = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function adminNotice({ subject, lines, cta, replyTo }) {
  const to = adminEmail();
  if (!to) return Promise.resolve({ ok: true, skipped: true });
  return send({
    to,
    subject,
    heading: escapeHtml(subject),
    text: lines.join("\n"),
    body: lines.map((l) => `<p style="margin:0 0 8px">${l ? escapeHtml(l) : "&nbsp;"}</p>`).join(""),
    cta,
    replyTo,
  });
}

/**
 * A reply to inbound mail, sent from the admin panel.
 *
 * Threading is the whole job. In-Reply-To and References are what
 * make a mail client file this under the original conversation
 * rather than starting a new one — without them the recipient sees an
 * unrelated message from an address they've never written to.
 */
export function replyToInbound({ to, subject, body: text, messageId, from }) {
  const headers = messageId
    ? { "In-Reply-To": messageId, References: messageId }
    : undefined;

  const quoted = text
    .split("\n")
    .map((line) => `<p style="margin:0 0 8px">${line || "&nbsp;"}</p>`)
    .join("");

  return send({
    to,
    subject: /^re:/i.test(subject) ? subject : `Re: ${subject}`,
    heading: "",
    text,
    body: quoted,
    replyTo: from || INBOX,
    headers,
  });
}

/* The one email a workshop waitlist was promised: the date, the place
   and where to book. Sent one recipient at a time so no address is
   ever visible to another. */
export function workshopDateEmail({ to, workshop, when, where, link }) {
  const esc = (value) => String(value).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  return send({
    to,
    subject: `${workshop} has a date: ${when}`,
    heading: `${esc(workshop)} has a date.`,
    text: [
      `You asked us to tell you when ${workshop} was scheduled.`,
      "",
      `When: ${when}`,
      `Where: ${where}`,
      "",
      "Seats are limited and booking is open now:",
      link,
      "",
      "This is the only email this signup sends. You are not on a mailing list.",
    ].join("\n"),
    body: `<p style="margin:0 0 16px">You asked us to tell you when
        <strong>${esc(workshop)}</strong> was scheduled.</p>
      <p style="margin:0 0 6px"><strong>When:</strong> ${esc(when)}</p>
      <p style="margin:0 0 16px"><strong>Where:</strong> ${esc(where)}</p>
      <p style="margin:0 0 16px">Seats are limited and booking is open now.</p>
      <p style="margin:0;color:#4B5B53;font-size:13px">This is the only email this signup sends.
        You are not on a mailing list.</p>`,
    cta: { href: link, label: "See the workshop" },
  });
}
