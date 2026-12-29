// node --experimental-vm-modules --test tests/ses-email.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSign, generateKeyPairSync } from "node:crypto";

import { emailProvider } from "../lib/email.js";
import { decodeMimeWords, parseMimeEmail } from "../lib/mime.js";
import {
  buildSnsStringToSign,
  isValidAwsSnsUrl,
  normalizeSesNotification,
  sesWebhookConfigured,
  validateSnsTopicArn,
  verifySnsSignature,
} from "../lib/ses-sns.js";

test("emailProvider selects AWS SES by default and Resend only as explicit fallback", () => {
  assert.equal(emailProvider({}), "ses");
  assert.equal(emailProvider({ EMAIL_PROVIDER: "ses" }), "ses");
  assert.equal(emailProvider({ ECS_CONTAINER_METADATA_URI_V4: "http://169.254.170.2/v4", RESEND_API_KEY: "re_123" }), "ses");
  assert.equal(emailProvider({ APP_ENV: "production", RESEND_API_KEY: "re_123" }), "ses");
  assert.equal(emailProvider({ RESEND_API_KEY: "re_123" }), "ses");
  assert.equal(emailProvider({ EMAIL_PROVIDER: "resend", RESEND_API_KEY: "re_123" }), "resend");
  assert.equal(emailProvider({ EMAIL_PROVIDER: "resend" }), "ses");
  assert.equal(emailProvider({ EMAIL_PROVIDER: "none" }), "none");
});

test("parseMimeEmail decodes multipart/mixed with quoted-printable text, base64 html, and attachments", () => {
  const htmlB64 = Buffer.from("<p>Hello <strong>Ship AI</strong> — café</p>", "utf8").toString("base64");
  const raw = [
    "From: Alice <alice@example.com>",
    "To: hi@shipai.club",
    "Message-ID: <msg-123@example.com>",
    "Subject: =?UTF-8?B?V2VsY29tZSDigJQgU2hpcCBBSSBDbHVi?=",
    'Content-Type: multipart/mixed; boundary="outer-b"',
    "",
    "--outer-b",
    'Content-Type: multipart/alternative; boundary="inner-b"',
    "",
    "--inner-b",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: quoted-printable",
    "",
    "Hello Ship AI =E2=80=94 caf=C3=A9!",
    "Second line.",
    "--inner-b",
    "Content-Type: text/html; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    htmlB64,
    "--inner-b--",
    "--outer-b",
    'Content-Type: application/pdf; name="deck.pdf"',
    'Content-Disposition: attachment; filename="deck.pdf"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from("%PDF-1.4 sample").toString("base64"),
    "--outer-b--",
  ].join("\r\n");

  const parsed = parseMimeEmail(Buffer.from(raw, "utf8"));
  assert.equal(parsed.subject, "Welcome — Ship AI Club");
  assert.equal(parsed.messageId, "<msg-123@example.com>");
  assert.equal(parsed.text.replace(/\r\n/g, "\n"), "Hello Ship AI — café!\nSecond line.");
  assert.equal(parsed.html, "<p>Hello <strong>Ship AI</strong> — café</p>");
  assert.equal(parsed.attachments.length, 1);
  assert.equal(parsed.attachments[0].filename, "deck.pdf");
  assert.equal(parsed.attachments[0].content_type, "application/pdf");
});

test("parseMimeEmail falls back to stripped text when email is HTML-only", () => {
  const raw = [
    "Content-Type: text/html; charset=utf-8",
    "",
    "<div><p>Line one</p><p>Line &amp; two</p></div>",
  ].join("\r\n");

  const parsed = parseMimeEmail(raw);
  assert.match(parsed.text, /Line one/);
  assert.match(parsed.text, /Line & two/);
  assert.equal(decodeMimeWords("=?UTF-8?Q?Hello_World?="), "Hello World");
});

test("SNS topic ARN and URL validation enforce strict AWS boundaries", () => {
  assert.equal(isValidAwsSnsUrl("https://sns.us-east-1.amazonaws.com/SimpleNotificationService-abc.pem", { requirePem: true }), true);
  assert.equal(isValidAwsSnsUrl("https://evil.example.com/cert.pem", { requirePem: true }), false);
  assert.equal(isValidAwsSnsUrl("http://sns.us-east-1.amazonaws.com/cert.pem", { requirePem: true }), false);

  const arn = "arn:aws:sns:us-east-1:574565805041:desic-ses-inbound-prod";
  assert.equal(validateSnsTopicArn(arn, { SES_SNS_TOPIC_ARN: arn }).ok, true);
  assert.equal(validateSnsTopicArn(arn, { SES_SNS_TOPIC_ARN: "arn:aws:sns:us-east-1:574565805041:other" }).ok, false);
  assert.equal(validateSnsTopicArn(arn, { SES_INBOUND_BUCKET: "desic-ses-inbound-prod-574565805041" }).ok, true);
  assert.equal(
    validateSnsTopicArn("arn:aws:sns:us-east-1:999999999999:attacker-topic", {
      SES_INBOUND_BUCKET: "desic-ses-inbound-prod-574565805041",
    }).ok,
    false,
  );
  assert.equal(sesWebhookConfigured({ SES_INBOUND_BUCKET: "desic-ses-inbound-prod-574565805041" }), true);
  assert.equal(sesWebhookConfigured({}), false);
});

test("verifySnsSignature verifies RSA-SHA256 SNS envelopes", async () => {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const pubPem = publicKey.export({ type: "spki", format: "pem" });

  const envelope = {
    Type: "Notification",
    MessageId: "sns-msg-1",
    TopicArn: "arn:aws:sns:us-east-1:574565805041:desic-ses-inbound-prod",
    Message: JSON.stringify({ notificationType: "Received" }),
    Timestamp: "2026-12-29T04:00:00.000Z",
    SignatureVersion: "2",
    SigningCertURL: "https://sns.us-east-1.amazonaws.com/SimpleNotificationService-test.pem",
  };

  const signer = createSign("RSA-SHA256");
  signer.update(buildSnsStringToSign(envelope), "utf8");
  envelope.Signature = signer.sign(privateKey, "base64");

  const valid = await verifySnsSignature(envelope, { certPem: pubPem });
  assert.equal(valid.ok, true);

  const tampered = await verifySnsSignature({ ...envelope, Message: "tampered" }, { certPem: pubPem });
  assert.equal(tampered.ok, false);
});

test("normalizeSesNotification maps SES inbound receipts and delivery events", () => {
  const received = normalizeSesNotification(
    {
      notificationType: "Received",
      mail: {
        timestamp: "2026-12-29T04:00:00.000Z",
        source: "founder@example.com",
        messageId: "ses-inbound-1",
        destination: ["hi@shipai.club"],
        commonHeaders: {
          from: ["Founder <founder@example.com>"],
          to: ["hi@shipai.club"],
          messageId: "<orig-1@example.com>",
          subject: "Sponsorship question",
        },
      },
      receipt: {
        recipients: ["hi@shipai.club"],
        spamVerdict: { status: "PASS" },
        virusVerdict: { status: "PASS" },
        action: {
          type: "S3",
          bucketName: "desic-ses-inbound-prod-574565805041",
          objectKey: "inbound/ses-inbound-1",
        },
      },
    },
    { MessageId: "sns-1", Timestamp: "2026-12-29T04:00:01.000Z" },
  );

  assert.equal(received.kind, "inbound");
  assert.equal(received.eventRow.type, "email.received");
  assert.equal(received.inbound.email_id, "ses-inbound-1");
  assert.equal(received.inbound.s3_key, "inbound/ses-inbound-1");
  assert.equal(received.inbound.s3_bucket, "desic-ses-inbound-prod-574565805041");
  assert.equal(received.inbound.message_id, "<orig-1@example.com>");
  assert.equal(received.inbound.spam, false);

  const delivery = normalizeSesNotification(
    {
      eventType: "Bounce",
      mail: {
        timestamp: "2026-12-29T04:05:00.000Z",
        source: "hi@shipai.club",
        messageId: "ses-out-1",
        destination: ["bad@example.invalid"],
        commonHeaders: { subject: "Your sign-in code" },
      },
    },
    { MessageId: "sns-2" },
  );

  assert.equal(delivery.kind, "delivery");
  assert.equal(delivery.eventRow.type, "email.bounced");
  assert.equal(delivery.inbound, null);
});
