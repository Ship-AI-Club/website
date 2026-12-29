/* ------------------------------------------------------------------
   Lightweight RFC 5322 / MIME email parser for raw SES inbound emails
   stored in Amazon S3. Zero external dependencies.

   Handles:
     - header unfolding and case-insensitive lookup
     - RFC 2047 encoded-word decoding (=?UTF-8?B?...?= / =?UTF-8?Q?...?=)
     - multipart/alternative, multipart/mixed, multipart/related (nested)
     - base64, quoted-printable, 7bit / 8bit transfer encodings
     - charset decoding via TextDecoder (with UTF-8 fallback)
     - attachment metadata extraction (filename, content_type, size)
------------------------------------------------------------------ */

function decodeBytes(bytes, charset = "utf-8") {
  const normalized = String(charset || "utf-8")
    .trim()
    .replace(/^["']|["']$/g, "")
    .toLowerCase();
  try {
    return new TextDecoder(normalized || "utf-8", { fatal: false }).decode(bytes);
  } catch {
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  }
}

function decodeQuotedPrintableBytes(raw) {
  const unfolded = raw.replace(/=\r?\n/g, "");
  const out = [];
  for (let i = 0; i < unfolded.length; i += 1) {
    const ch = unfolded[i];
    if (ch === "=" && i + 2 < unfolded.length) {
      const hex = unfolded.slice(i + 1, i + 3);
      if (/^[0-9a-fA-F]{2}$/.test(hex)) {
        out.push(Number.parseInt(hex, 16));
        i += 2;
        continue;
      }
    }
    out.push(unfolded.charCodeAt(i) & 0xff);
  }
  return Buffer.from(out);
}

function decodeTransferEncoding(bodyStr, encoding) {
  const enc = String(encoding || "7bit")
    .trim()
    .toLowerCase();
  if (enc === "base64") {
    return Buffer.from(bodyStr.replace(/\s+/g, ""), "base64");
  }
  if (enc === "quoted-printable") {
    return decodeQuotedPrintableBytes(bodyStr);
  }
  return Buffer.from(bodyStr, "latin1");
}

export function decodeMimeWords(value) {
  if (!value) return "";
  // Collapse whitespace between adjacent encoded words per RFC 2047 §6.2
  const collapsed = String(value).replace(/\?=\s+=\?/g, "?==?");
  return collapsed.replace(
    /=\?([^?]+)\?([bqBQ])\?([^?]*)\?=/g,
    (_, charset, enc, text) => {
      try {
        if (enc.toUpperCase() === "B") {
          return decodeBytes(Buffer.from(text, "base64"), charset);
        }
        const qp = text.replace(/_/g, " ");
        return decodeBytes(decodeQuotedPrintableBytes(qp), charset);
      } catch {
        return text;
      }
    },
  );
}

function splitHeaderAndBody(raw) {
  const crlf = raw.indexOf("\r\n\r\n");
  const lf = raw.indexOf("\n\n");
  if (crlf !== -1 && (lf === -1 || crlf < lf)) {
    return [raw.slice(0, crlf), raw.slice(crlf + 4)];
  }
  if (lf !== -1) {
    return [raw.slice(0, lf), raw.slice(lf + 2)];
  }
  return ["", raw];
}

function parseHeaders(headerBlock) {
  const headers = new Map();
  if (!headerBlock) return headers;
  const unfolded = headerBlock.replace(/\r?\n[ \t]+/g, " ");
  for (const line of unfolded.split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    const name = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (!headers.has(name)) {
      headers.set(name, value);
    } else {
      headers.set(name, `${headers.get(name)}, ${value}`);
    }
  }
  return headers;
}

function parseParameterizedHeader(value) {
  if (!value) return { main: "", params: {} };
  const parts = String(value).split(";");
  const main = parts[0].trim().toLowerCase();
  const params = {};
  for (const part of parts.slice(1)) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim().toLowerCase();
    let val = part.slice(eq + 1).trim();
    if (val.startsWith('"') && val.endsWith('"') && val.length >= 2) {
      val = val.slice(1, -1).replace(/\\(.)/g, "$1");
    }
    params[key] = val;
  }
  return { main, params };
}

function splitMultipart(body, boundary) {
  const escaped = boundary.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const delimiter = new RegExp(`(?:^|\\r?\\n)--${escaped}(?:--)?[ \\t]*(?:\\r?\\n|$)`);
  const segments = [];
  let rest = body;

  const first = rest.match(new RegExp(`(?:^|\\r?\\n)--${escaped}[ \\t]*(?:\\r?\\n|$)`));
  if (!first || first.index === undefined) return segments;
  rest = rest.slice(first.index + first[0].length);

  const endMarker = new RegExp(`(?:^|\\r?\\n)--${escaped}--`);
  const endMatch = rest.match(endMarker);
  if (endMatch && endMatch.index !== undefined) {
    rest = rest.slice(0, endMatch.index);
  }

  for (const chunk of rest.split(delimiter)) {
    if (chunk.trim()) segments.push(chunk);
  }
  return segments;
}

export function stripHtmlToText(html) {
  if (!html) return "";
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6]|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function extractPart(rawPart, result, depth = 0) {
  if (depth > 10) return;

  const [headerBlock, body] = splitHeaderAndBody(rawPart);
  const headers = parseHeaders(headerBlock);
  const contentType = parseParameterizedHeader(headers.get("content-type") || "text/plain; charset=utf-8");
  const disposition = parseParameterizedHeader(headers.get("content-disposition") || "");
  const encoding = headers.get("content-transfer-encoding") || "7bit";

  if (contentType.main.startsWith("multipart/") && contentType.params.boundary) {
    for (const part of splitMultipart(body, contentType.params.boundary)) {
      extractPart(part, result, depth + 1);
    }
    return;
  }

  const rawFilename = disposition.params.filename || contentType.params.name || "";
  const filename = decodeMimeWords(rawFilename).trim();
  const isAttachment =
    disposition.main === "attachment" ||
    (Boolean(filename) && contentType.main !== "text/plain" && contentType.main !== "text/html");

  const decodedBytes = decodeTransferEncoding(body, encoding);

  if (isAttachment) {
    result.attachments.push({
      filename: filename || "attachment",
      content_type: contentType.main || "application/octet-stream",
      size: decodedBytes.length,
    });
    return;
  }

  if (contentType.main === "text/plain" || !contentType.main) {
    const text = decodeBytes(decodedBytes, contentType.params.charset).trim();
    if (text && !result.text) result.text = text;
    return;
  }

  if (contentType.main === "text/html") {
    const html = decodeBytes(decodedBytes, contentType.params.charset).trim();
    if (html && !result.html) result.html = html;
  }
}

/**
 * Parses a raw RFC 5322 / MIME email buffer or string into plain text,
 * HTML, attachment metadata, and common headers.
 */
export function parseMimeEmail(input) {
  const raw = Buffer.isBuffer(input)
    ? input.toString("latin1")
    : input instanceof Uint8Array
      ? Buffer.from(input).toString("latin1")
      : String(input || "");

  const [headerBlock] = splitHeaderAndBody(raw);
  const headers = parseHeaders(headerBlock);

  const result = {
    text: "",
    html: "",
    attachments: [],
    subject: decodeMimeWords(headers.get("subject") || ""),
    messageId: headers.get("message-id") || "",
  };

  extractPart(raw, result, 0);

  if (!result.text && result.html) {
    result.text = stripHtmlToText(result.html);
  }

  return result;
}
