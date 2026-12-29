import { sql, hasDb } from "../../../../lib/db";
import { inboundS3Configured, storeInbound } from "../../../../lib/inbound";
import {
  isValidAwsSnsUrl,
  normalizeSesNotification,
  sesWebhookConfigured,
  validateSnsTopicArn,
  verifySnsSignature,
} from "../../../../lib/ses-sns.js";

/* ------------------------------------------------------------------
   AWS SES (via Amazon SNS) → us.

   Handles:
     · SNS SubscriptionConfirmation — validates TopicArn, verifies the
       AWS SNS signature, validates SubscribeURL is an AWS SNS HTTPS
       endpoint, and confirms the subscription automatically.
     · SES Inbound Receipt notifications (`notificationType: "Received"`)
       — records `email.received` in `email_events` and stores metadata,
       S3 key, and parsed MIME body in `inbound_emails`.
     · SES Outbound Event notifications (Delivery, Bounce, Complaint,
       Send, Reject, DeliveryDelay, Open, Click) — records delivery
       events in `email_events` so /admin/email shows live SES stats.
------------------------------------------------------------------ */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!sesWebhookConfigured()) {
    console.error("ses webhook: neither SES_SNS_TOPIC_ARN nor SES_INBOUND_BUCKET account is configured");
    return new Response("SES webhook not configured", { status: 503 });
  }

  const raw = await request.text();
  let envelope;
  try {
    envelope = JSON.parse(raw);
  } catch {
    return new Response("Malformed JSON body", { status: 400 });
  }

  const topicCheck = validateSnsTopicArn(envelope?.TopicArn);
  if (!topicCheck.ok) {
    console.warn("ses webhook: rejected topic —", topicCheck.reason, envelope?.TopicArn);
    return new Response("Forbidden topic", { status: 403 });
  }

  const sigCheck = await verifySnsSignature(envelope);
  if (!sigCheck.ok) {
    console.warn("ses webhook: rejected signature —", sigCheck.reason);
    return new Response("Invalid SNS signature", { status: 401 });
  }

  const type = String(envelope?.Type || "");

  if (type === "SubscriptionConfirmation") {
    const subscribeUrl = String(envelope?.SubscribeURL || "");
    if (!isValidAwsSnsUrl(subscribeUrl)) {
      console.warn("ses webhook: rejected SubscribeURL", subscribeUrl);
      return new Response("Invalid SubscribeURL", { status: 400 });
    }
    try {
      const confirm = await fetch(subscribeUrl, { signal: AbortSignal.timeout(8000) });
      if (!confirm.ok) {
        console.error("ses webhook: SNS subscription confirmation failed", confirm.status);
        return new Response("Subscription confirmation failed", { status: 502 });
      }
      console.info("ses webhook: confirmed SNS subscription for", envelope.TopicArn);
      return Response.json({ ok: true, confirmed: true, topicArn: envelope.TopicArn });
    } catch (error) {
      console.error("ses webhook: error confirming SNS subscription", error);
      return new Response("Subscription confirmation error", { status: 502 });
    }
  }

  if (type === "UnsubscribeConfirmation") {
    console.info("ses webhook: received UnsubscribeConfirmation for", envelope.TopicArn);
    return Response.json({ ok: true, unsubscribed: true });
  }

  if (type !== "Notification") {
    return new Response("Unsupported SNS message type", { status: 400 });
  }

  if (!hasDb()) {
    return new Response("Database unavailable", { status: 503 });
  }

  let sesPayload;
  try {
    sesPayload =
      typeof envelope.Message === "string" ? JSON.parse(envelope.Message) : envelope.Message;
  } catch {
    // Non-JSON test notification from SNS console — acknowledge so SNS does not retry forever.
    return Response.json({ ok: true, ignored: true });
  }

  const normalized = normalizeSesNotification(sesPayload, envelope);
  const { eventRow, inbound } = normalized;

  if (!eventRow.event_id) {
    return Response.json({ ok: true, ignored: true });
  }

  try {
    const stored = await sql`
      insert into email_events
        (event_id, type, email_id, from_addr, to_addrs, subject, payload, occurred_at)
      values
        (${eventRow.event_id}, ${eventRow.type}, ${eventRow.email_id},
         ${eventRow.from_addr}, ${eventRow.to_addrs}::text[],
         ${eventRow.subject}, ${JSON.stringify(sesPayload)}::jsonb,
         ${eventRow.occurred_at})
      on conflict (event_id) do nothing
      returning id`;

    if (!stored.length) {
      return Response.json({ ok: true, duplicate: true });
    }

    if (inbound) {
      await storeInbound(inbound);
    }
  } catch (error) {
    console.error("ses webhook: could not store event", error);
    return new Response("Storage failed", { status: 500 });
  }

  return Response.json({ ok: true, kind: normalized.kind });
}

export async function GET() {
  return Response.json({
    ok: true,
    endpoint: "ses",
    configured: sesWebhookConfigured(),
    inboundBucketConfigured: inboundS3Configured(),
    database: hasDb(),
  });
}
