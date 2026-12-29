import { randomBytes } from "node:crypto";
import { statSync } from "node:fs";
import { extname } from "node:path";
import { Readable } from "node:stream";
import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  PutObjectCommand,
  S3Client,
  UploadPartCommand,
} from "@aws-sdk/client-s3";

/* ------------------------------------------------------------------
   Public media storage — Amazon S3 primary, Vercel Blob fallback.

   On AWS ECS Fargate, credentials come automatically from the ECS
   task IAM role (zero static access keys). Configure:
     - S3_MEDIA_BUCKET       (target S3 bucket name)
     - S3_MEDIA_PUBLIC_URL   (or NEXT_PUBLIC_MEDIA_CDN_URL; e.g.
                              https://media.shipai.club)
     - AWS_REGION            (defaults to us-east-1)

   If S3_MEDIA_BUCKET is unset and BLOB_READ_WRITE_TOKEN is present,
   falls back gracefully to @vercel/blob so legacy/preview environments
   keep working during cutover.
------------------------------------------------------------------ */

const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".m4v": "video/x-m4v",
  ".vtt": "text/vtt; charset=utf-8",
  ".srt": "application/x-subrip; charset=utf-8",
  ".pdf": "application/pdf",
  ".json": "application/json",
};

const MULTIPART_CHUNK_BYTES = 10 * 1024 * 1024; // 10 MiB (S3 min part size is 5 MiB)

let cachedClient = null;
let cachedRegion = null;

function s3Bucket() {
  return (process.env.S3_MEDIA_BUCKET || "").trim();
}

function s3Region() {
  return (
    (process.env.S3_MEDIA_REGION || "").trim() ||
    (process.env.AWS_REGION || "").trim() ||
    (process.env.AWS_DEFAULT_REGION || "").trim() ||
    "us-east-1"
  );
}

function getS3Client() {
  const region = s3Region();
  if (!cachedClient || cachedRegion !== region) {
    cachedClient = new S3Client({ region });
    cachedRegion = region;
  }
  return cachedClient;
}

export function hasS3Storage() {
  return Boolean(s3Bucket());
}

export function hasBlobFallback() {
  return Boolean(!hasS3Storage() && (process.env.BLOB_READ_WRITE_TOKEN || "").trim());
}

export function hasStorage() {
  return hasS3Storage() || hasBlobFallback();
}

export function publicMediaUrl(key) {
  const cleanKey = String(key || "").replace(/^\/+/, "");
  const configuredPrefix = (
    process.env.S3_MEDIA_PUBLIC_URL ||
    process.env.NEXT_PUBLIC_MEDIA_CDN_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  const prefix =
    configuredPrefix || `https://${s3Bucket()}.s3.${s3Region()}.amazonaws.com`;

  const encodedKey = cleanKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `${prefix}/${encodedKey}`;
}

function inferContentType(pathname, explicitType) {
  if (explicitType) return explicitType;
  const ext = extname(pathname).toLowerCase();
  return MIME_BY_EXT[ext] || "application/octet-stream";
}

function buildObjectKey(pathname, addRandomSuffix) {
  const clean = String(pathname || "").replace(/^\/+/, "");
  if (!addRandomSuffix) return clean;
  const suffix = randomBytes(8).toString("hex");
  const lastSlash = clean.lastIndexOf("/");
  const dot = clean.lastIndexOf(".");
  if (dot > lastSlash) {
    return `${clean.slice(0, dot)}-${suffix}${clean.slice(dot)}`;
  }
  return `${clean}-${suffix}`;
}

async function uploadMultipartStream(client, { bucket, key, contentType, cacheControl, stream }) {
  const created = await client.send(
    new CreateMultipartUploadCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      CacheControl: cacheControl,
    }),
  );
  const uploadId = created.UploadId;
  const parts = [];

  try {
    let buffer = Buffer.alloc(0);
    let partNumber = 1;

    for await (const chunk of stream) {
      const piece = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      buffer = buffer.length ? Buffer.concat([buffer, piece]) : piece;

      while (buffer.length >= MULTIPART_CHUNK_BYTES) {
        const partBody = buffer.subarray(0, MULTIPART_CHUNK_BYTES);
        buffer = buffer.subarray(MULTIPART_CHUNK_BYTES);
        const uploaded = await client.send(
          new UploadPartCommand({
            Bucket: bucket,
            Key: key,
            UploadId: uploadId,
            PartNumber: partNumber,
            Body: partBody,
            ContentLength: partBody.length,
          }),
        );
        parts.push({ ETag: uploaded.ETag, PartNumber: partNumber });
        partNumber += 1;
      }
    }

    if (buffer.length > 0 || parts.length === 0) {
      const uploaded = await client.send(
        new UploadPartCommand({
          Bucket: bucket,
          Key: key,
          UploadId: uploadId,
          PartNumber: partNumber,
          Body: buffer,
          ContentLength: buffer.length,
        }),
      );
      parts.push({ ETag: uploaded.ETag, PartNumber: partNumber });
    }

    await client.send(
      new CompleteMultipartUploadCommand({
        Bucket: bucket,
        Key: key,
        UploadId: uploadId,
        MultipartUpload: { Parts: parts },
      }),
    );
  } catch (error) {
    try {
      await client.send(
        new AbortMultipartUploadCommand({
          Bucket: bucket,
          Key: key,
          UploadId: uploadId,
        }),
      );
    } catch {
      // Ignore abort failure when propagating original upload error.
    }
    throw error;
  }
}

/**
 * Uploads a public object to Amazon S3 (or falls back to @vercel/blob
 * only when S3_MEDIA_BUCKET is unset and BLOB_READ_WRITE_TOKEN is set).
 *
 * Returns `{ url, pathname, contentType }` matching @vercel/blob's shape.
 */
export async function putPublicObject(pathname, body, options = {}) {
  const {
    addRandomSuffix = true,
    allowOverwrite = false,
    multipart = false,
    cacheControl,
    contentLength,
  } = options;

  let resolvedContentType = options.contentType;
  let resolvedBody = body;
  let resolvedLength = contentLength;

  if (body && typeof body.arrayBuffer === "function") {
    resolvedContentType = resolvedContentType || body.type || undefined;
    const buf = Buffer.from(await body.arrayBuffer());
    resolvedBody = buf;
    resolvedLength = buf.length;
  } else if (typeof body === "string") {
    const buf = Buffer.from(body, "utf8");
    resolvedBody = buf;
    resolvedLength = buf.length;
  } else if (Buffer.isBuffer(body) || body instanceof Uint8Array) {
    resolvedLength = body.byteLength;
  } else if (body instanceof Readable && resolvedLength === undefined && body.path) {
    try {
      resolvedLength = statSync(body.path).size;
    } catch {
      // Fall back to streaming without known size.
    }
  }

  const contentType = inferContentType(pathname, resolvedContentType);

  if (hasS3Storage()) {
    const bucket = s3Bucket();
    const key = buildObjectKey(pathname, addRandomSuffix);
    const effectiveCacheControl =
      cacheControl ||
      (addRandomSuffix
        ? "public, max-age=31536000, immutable"
        : "public, max-age=3600");
    const client = getS3Client();

    const shouldMultipart =
      resolvedBody instanceof Readable &&
      (multipart || (resolvedLength !== undefined && resolvedLength > MULTIPART_CHUNK_BYTES));

    if (shouldMultipart) {
      await uploadMultipartStream(client, {
        bucket,
        key,
        contentType,
        cacheControl: effectiveCacheControl,
        stream: resolvedBody,
      });
    } else {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: resolvedBody,
          ContentType: contentType,
          CacheControl: effectiveCacheControl,
          ...(resolvedLength !== undefined ? { ContentLength: resolvedLength } : {}),
        }),
      );
    }

    return {
      url: publicMediaUrl(key),
      pathname: key,
      contentType,
    };
  }

  if (hasBlobFallback()) {
    const { put } = await import("@vercel/blob");
    const blob = await put(pathname, resolvedBody, {
      access: "public",
      addRandomSuffix,
      allowOverwrite,
      multipart,
      contentType,
    });
    return {
      url: blob.url,
      pathname: blob.pathname,
      contentType: blob.contentType || contentType,
    };
  }

  throw new Error(
    "Media storage is not configured. Set S3_MEDIA_BUCKET (and optionally S3_MEDIA_PUBLIC_URL), " +
      "or set BLOB_READ_WRITE_TOKEN for Vercel Blob fallback.",
  );
}
