import { createVerify } from "node:crypto";

/* ------------------------------------------------------------------
   AWS SNS + SES notification verification and normalization.

   Validates:
     1. TopicArn against configured SES_SNS_TOPIC_ARN (comma-separated)
        or, when only SES_INBOUND_BUCKET is set with an AWS account ID
        suffix (e.g. desic-ses-inbound-prod-574565805041), against that
        AWS account's SNS topic ARN.
     2. SigningCertURL / SubscribeURL strictly match AWS SNS HTTPS
        endpoints (prevents SSRF and forged certificates).
     3. Cryptographic SNS signature (RSA-SHA1 for SignatureVersion 1,
        RSA-SHA256 for SignatureVersion 2).
------------------------------------------------------------------ */

const SNS_HOST_RE = /^sns\.[a-z0-9-]+\.amazonaws\.com(\.cn)?$/i;
const SNS_TOPIC_ARN_RE = /^arn:aws(?:-cn|-us-gov)?:sns:([a-z0-9-]+):(\d{12}):[a-zA-Z0-9._-]+$/;

const NOTIFICATION_FIELDS = ["Message", "MessageId", "Subject", "Timestamp", "TopicArn", "Type"];
const SUBSCRIPTION_FIELDS = [
  "Message",
  "MessageId",
  "SubscribeURL",
  "Timestamp",
  "Token",
  "TopicArn",
  "Type",
];

const certCache = new Map();

export function allowedSnsTopicArns(env = process.env) {
  const raw = [
    env.SES_SNS_TOPIC_ARN,
    env.SES_INBOUND_SNS_TOPIC_ARN,
    env.SES_EVENTS_SNS_TOPIC_ARN,
  ]
    .filter(Boolean)
    .join(",");

  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function allowedSnsAccountId(env = process.env) {
  const explicit = (env.SES_SNS_ACCOUNT_ID || env.AWS_ACCOUNT_ID || "").trim();
  if (/^\d{12}$/.test(explicit)) return explicit;

  const bucket = (env.SES_INBOUND_BUCKET || "").trim();
  const match = bucket.match(/(?:^|-)(\d{12})$/);
  return match ? match[1] : "";
}

export function sesWebhookConfigured(env = process.env) {
  return allowedSnsTopicArns(env).length > 0 || Boolean(allowedSnsAccountId(env));
}

export function isValidAwsSnsUrl(rawUrl, { requirePem = false } = {}) {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    if (!SNS_HOST_RE.test(parsed.hostname)) return false;
    if (requirePem && !parsed.pathname.endsWith(".pem")) return false;
    return true;
  } catch {
    return false;
  }
}

export function validateSnsTopicArn(topicArn, env = process.env) {
  const arn = String(topicArn || "").trim();
  const match = arn.match(SNS_TOPIC_ARN_RE);
  if (!match) return { ok: false, reason: "invalid topic arn" };

  const explicitArns = allowedSnsTopicArns(env);
  if (explicitArns.length > 0) {
    if (!explicitArns.includes(arn)) {
      return { ok: false, reason: "topic arn not allowed" };
    }
    return { ok: true };
  }

  const expectedAccount = allowedSnsAccountId(env);
  if (expectedAccount) {
    if (match[2] !== expectedAccount) {
      return { ok: false, reason: "topic arn account mismatch" };
    }
    return { ok: true };
  }

  return { ok: false, reason: "no allowed sns topic configured" };
}

export function buildSnsStringToSign(message) {
  const type = String(message?.Type || "");
  const fields =
    type === "Notification"
      ? NOTIFICATION_FIELDS
      : type === "SubscriptionConfirmation" || type === "UnsubscribeConfirmation"
        ? SUBSCRIPTION_FIELDS
        : null;

  if (!fields) return null;

  let out = "";
  for (const field of fields) {
    if (message[field] !== undefined && message[field] !== null) {
      out += `${field}\n${message[field]}\n`;
    }
  }
  return out;
}

async function fetchSigningCert(certUrl, fetchImpl = fetch) {
  if (certCache.has(certUrl)) return certCache.get(certUrl);
  const res = await fetchImpl(certUrl, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`Failed to fetch SNS signing cert (${res.status})`);
  const pem = await res.text();
  if (!pem.includes("BEGIN CERTIFICATE")) {
    throw new Error("Invalid SNS signing certificate PEM");
  }
  if (certCache.size > 20) certCache.clear();
  certCache.set(certUrl, pem);
  return pem;
}

export async function verifySnsSignature(message, { fetchImpl = fetch, certPem } = {}) {
  const version = String(message?.SignatureVersion || "");
  const algorithm = version === "1" ? "RSA-SHA1" : version === "2" ? "RSA-SHA256" : null;
  if (!algorithm) return { ok: false, reason: "unsupported signature version" };

  const signature = String(message?.Signature || "");
  if (!signature) return { ok: false, reason: "missing signature" };

  const certUrl = String(message?.SigningCertURL || message?.SigningCertUrl || "");
  if (!certPem && !isValidAwsSnsUrl(certUrl, { requirePem: true })) {
    return { ok: false, reason: "invalid signing cert url" };
  }

  const stringToSign = buildSnsStringToSign(message);
  if (!stringToSign) return { ok: false, reason: "unsupported sns message type" };

  try {
    const pem = certPem || (await fetchSigningCert(certUrl, fetchImpl));
    const verifier = createVerify(algorithm);
    verifier.update(stringToSign, "utf8");
    const valid = verifier.verify(pem, signature, "base64");
    return valid ? { ok: true } : { ok: false, reason: "signature mismatch" };
  } catch (error) {
    return { ok: false, reason: error?.message || "signature verification failed" };
  }
}

const SES_EVENT_TYPE_MAP = {
  Received: "email.received",
  Send: "email.sent",
  Delivery: "email.delivered",
  Bounce: "email.bounced",
  Complaint: "email.complained",
  Reject: "email.failed",
  "Rendering Failure": "email.failed",
  DeliveryDelay: "email.delayed",
  Open: "email.opened",
  Click: "email.clicked",
};

function normalizeAddressList(value) {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value])
    .map((item) => String(item || "").trim().slice(0, 320))
    .filter(Boolean);
}

/**
 * Normalizes an SES SNS Notification body (either inbound receipt or
 * outbound event publishing) into rows ready for `email_events` and
 * (when inbound) `storeInbound()`.
 */
export function normalizeSesNotification(sesPayload, snsEnvelope = {}) {
  const rawType = String(sesPayload?.notificationType || sesPayload?.eventType || "").trim();
  const mappedType = SES_EVENT_TYPE_MAP[rawType] || (rawType ? `email.${rawType.toLowerCase()}` : "email.unknown");

  const mail = sesPayload?.mail || {};
  const headers = mail.commonHeaders || {};
  const receipt = sesPayload?.receipt || {};
  const action = receipt.action || {};

  const from =
    (Array.isArray(headers.from) && headers.from[0]) ||
    mail.source ||
    "";

  const to = normalizeAddressList(
    (Array.isArray(headers.to) && headers.to.length ? headers.to : null) ||
      (Array.isArray(receipt.recipients) && receipt.recipients.length ? receipt.recipients : null) ||
      mail.destination ||
      [],
  );

  const cc = normalizeAddressList(headers.cc || []);
  const subject = String(headers.subject || "").slice(0, 500);
  const emailId = String(mail.messageId || snsEnvelope.MessageId || "").trim();
  const occurredAt =
    mail.timestamp ||
    receipt.timestamp ||
    snsEnvelope.Timestamp ||
    new Date().toISOString();

  const eventRow = {
    event_id: String(snsEnvelope.MessageId || emailId || ""),
    type: mappedType,
    email_id: emailId,
    from_addr: String(from).slice(0, 320),
    to_addrs: to,
    subject,
    occurred_at: new Date(occurredAt).toISOString(),
  };

  if (rawType !== "Received") {
    return { kind: "delivery", eventRow, inbound: null };
  }

  const spamFailed =
    receipt.spamVerdict?.status === "FAIL" ||
    receipt.virusVerdict?.status === "FAIL";

  const s3Key =
    action.type === "S3" || action.objectKey
      ? String(action.objectKey || "").replace(/^\/+/, "")
      : "";
  const s3Bucket =
    action.type === "S3" || action.bucketName
      ? String(action.bucketName || "").trim()
      : "";

  const inbound = {
    email_id: emailId,
    message_id: String(headers.messageId || "").trim(),
    from: String(from).slice(0, 320),
    to,
    cc,
    received_for: String(receipt.recipients?.[0] || mail.destination?.[0] || "").slice(0, 320),
    subject,
    attachments: [],
    spam: spamFailed,
    created_at: eventRow.occurred_at,
    s3_key: s3Key,
    s3_bucket: s3Bucket,
    raw_content: typeof sesPayload?.content === "string" ? sesPayload.content : "",
  };

  return { kind: "inbound", eventRow, inbound };
}
