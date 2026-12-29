import "server-only";

import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";

import { sql } from "./db";
import { INBOUND_RETENTION_DAYS } from "./inbound-retention.js";
import { parseMimeEmail } from "./mime.js";

/* ------------------------------------------------------------------
   Mail sent to shipai.club.

   Receiving is catch-all — every address at the domain reaches our
   SES inbound receipt rule (SNS notification + raw MIME stored in S3)
   or legacy Resend webhook — so santos@ and hi@ both arrive here and
   `to_addrs` tells them apart.

   Primary storage (AWS SES + S3):
     SES_INBOUND_BUCKET   S3 bucket holding raw inbound MIME objects
                          (e.g. desic-ses-inbound-prod-574565805041)
     SES_INBOUND_PREFIX   optional key prefix when deriving a key from id
     SES_INBOUND_REGION   defaults to SES_REGION || AWS_REGION || "us-east-1"

   Legacy fallback (Resend):
     RESEND_READ_API_KEY  optional fallback for pre-migration Resend rows
------------------------------------------------------------------ */

const RESEND_API = "https://api.resend.com";

let cachedS3Client = null;
let cachedS3Region = null;
let ensuredS3KeyColumn = false;

function inboundBucket() {
  return (process.env.SES_INBOUND_BUCKET || "").trim();
}

function inboundPrefix() {
  return (process.env.SES_INBOUND_PREFIX || "").trim().replace(/^\/+|\/+$/g, "");
}

function inboundRegion() {
  return (
    (process.env.SES_INBOUND_REGION || "").trim() ||
    (process.env.SES_REGION || "").trim() ||
    (process.env.AWS_REGION || "").trim() ||
    (process.env.AWS_DEFAULT_REGION || "").trim() ||
    "us-east-1"
  );
}

function getS3Client() {
  const region = inboundRegion();
  if (!cachedS3Client || cachedS3Region !== region) {
    cachedS3Client = new S3Client({ region });
    cachedS3Region = region;
  }
  return cachedS3Client;
}

export function inboundS3Configured() {
  return Boolean(inboundBucket());
}

export function inboundReadConfigured() {
  return inboundS3Configured() || Boolean((process.env.RESEND_READ_API_KEY || "").trim());
}

/** Addresses we consider ours, for display and routing. */
export const INBOX_ADDRESSES = ["hi@shipai.club", "santos@shipai.club"];

function list(value) {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value]).map((v) => String(v).slice(0, 320));
}

async function ensureS3KeyColumn() {
  if (ensuredS3KeyColumn) return;
  try {
    await sql`alter table inbound_emails add column if not exists s3_key text not null default ''`;
    ensuredS3KeyColumn = true;
  } catch {
    // Non-fatal: schema may already have the column or role may be restricted.
  }
}

/**
 * Reads and parses a raw MIME email object directly from Amazon S3.
 */
export async function fetchInboundBodyFromS3(s3Key, bucketOverride) {
  const bucket = (bucketOverride || inboundBucket()).trim();
  const key = String(s3Key || "").replace(/^\/+/, "");
  if (!bucket || !key) return null;

  try {
    const response = await getS3Client().send(
      new GetObjectCommand({ Bucket: bucket, Key: key }),
      { abortSignal: AbortSignal.timeout(10_000) },
    );
    if (!response.Body) return null;
    const bytes = await response.Body.transformToByteArray();
    return parseMimeEmail(Buffer.from(bytes));
  } catch (error) {
    console.error("inbound: could not read body from S3", bucket, key, error?.name || error);
    return null;
  }
}

async function fetchInboundBodyFromResend(emailId) {
  const key = (process.env.RESEND_READ_API_KEY || "").trim();
  if (!key) return null;

  try {
    const res = await fetch(`${RESEND_API}/emails/receiving/${encodeURIComponent(emailId)}`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("inbound: could not read body from Resend", emailId, res.status);
      return null;
    }
    return await res.json();
  } catch (error) {
    console.error("inbound: Resend body fetch failed", error);
    return null;
  }
}

/**
 * Fetches the body of a received email. Prefers AWS S3 (via `s3Key` or
 * `SES_INBOUND_BUCKET`), falling back to Resend only when
 * `RESEND_READ_API_KEY` is configured. Returns null when unavailable —
 * the caller keeps the metadata row either way and can retry later.
 */
export async function fetchInboundBody(emailId, options = {}) {
  const explicitKey = String(options.s3Key || "").replace(/^\/+/, "");
  const explicitBucket = String(options.s3Bucket || "").trim();

  if (explicitKey && (explicitBucket || inboundS3Configured())) {
    const fromS3 = await fetchInboundBodyFromS3(explicitKey, explicitBucket);
    if (fromS3) return fromS3;
  } else if (inboundS3Configured() && emailId) {
    const prefix = inboundPrefix();
    const derivedKey = prefix ? `${prefix}/${emailId}` : String(emailId);
    const fromS3 = await fetchInboundBodyFromS3(derivedKey, explicitBucket);
    if (fromS3) return fromS3;
  }

  if (!explicitKey) {
    return fetchInboundBodyFromResend(emailId);
  }
  return null;
}

/**
 * Stores an inbound email event (from SES SNS or legacy Resend webhook).
 * Idempotent on the email id, so retries update rather than duplicate
 * and never wipe a body that was already fetched.
 */
export async function storeInbound(data) {
  const id = String(data?.email_id || data?.id || "");
  if (!id) return null;

  await ensureS3KeyColumn();

  const to = list(data.to);
  const s3Key = String(data.s3_key || "").replace(/^\/+/, "");
  const s3Bucket = String(data.s3_bucket || "").trim();

  let body = null;
  if (typeof data.raw_content === "string" && data.raw_content.trim()) {
    body = parseMimeEmail(data.raw_content);
  } else if (data.text || data.html) {
    body = { text: String(data.text || ""), html: String(data.html || ""), attachments: [] };
  } else {
    body = await fetchInboundBody(id, { s3Key, s3Bucket });
  }

  const attachments =
    Array.isArray(data.attachments) && data.attachments.length > 0
      ? data.attachments
      : Array.isArray(body?.attachments)
        ? body.attachments
        : [];

  const messageId = String(data.message_id || body?.messageId || "");
  const subject = String(data.subject || body?.subject || "").slice(0, 500);

  await sql`
    insert into inbound_emails
      (id, message_id, from_addr, to_addrs, cc_addrs, received_for, subject,
       body_text, body_html, attachments, has_body, spam, s3_key, received_at)
    values
      (${id}, ${messageId}, ${String(data.from ?? "")},
       ${to}::text[], ${list(data.cc)}::text[], ${String(data.received_for ?? "")},
       ${subject},
       ${String(body?.text ?? "")}, ${String(body?.html ?? "")},
       ${JSON.stringify(attachments)}::jsonb,
       ${Boolean(body)}, ${Boolean(data.spam)}, ${s3Key},
       ${data.created_at ? new Date(data.created_at).toISOString() : new Date().toISOString()})
    on conflict (id) do update set
      subject    = case when excluded.subject <> '' then excluded.subject else inbound_emails.subject end,
      message_id = case when excluded.message_id <> '' then excluded.message_id else inbound_emails.message_id end,
      from_addr  = excluded.from_addr,
      to_addrs   = excluded.to_addrs,
      s3_key     = case when excluded.s3_key <> '' then excluded.s3_key else inbound_emails.s3_key end,
      attachments = case when jsonb_array_length(excluded.attachments) > 0 then excluded.attachments else inbound_emails.attachments end,
      /* only overwrite a body we actually managed to fetch */
      body_text  = case when excluded.has_body then excluded.body_text else inbound_emails.body_text end,
      body_html  = case when excluded.has_body then excluded.body_html else inbound_emails.body_html end,
      has_body   = inbound_emails.has_body or excluded.has_body`;

  return id;
}

/** Backfills bodies for rows whose fetch failed the first time. */
export async function backfillBodies(limit = 20) {
  if (!inboundReadConfigured()) return 0;

  await ensureS3KeyColumn();

  // S3-backed rows stay readable beyond Resend's 30-day retention window.
  const rows = await sql`
    select id, s3_key from inbound_emails
    where has_body = false
      and (
        s3_key <> ''
        or received_at > now() - make_interval(days => ${INBOUND_RETENTION_DAYS})
      )
    order by received_at desc limit ${limit}`;

  let filled = 0;
  for (const row of rows) {
    const body = await fetchInboundBody(row.id, { s3Key: row.s3_key || undefined });
    if (!body) continue;
    const attachments = Array.isArray(body.attachments) ? body.attachments : [];
    await sql`
      update inbound_emails
         set body_text   = ${String(body.text ?? "")},
             body_html   = ${String(body.html ?? "")},
             attachments = case when ${attachments.length > 0} then ${JSON.stringify(attachments)}::jsonb else attachments end,
             has_body    = true
       where id = ${row.id}`;
    filled += 1;
  }
  return filled;
}
