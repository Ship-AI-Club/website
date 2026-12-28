import { currentUser } from "../../../lib/auth";
import { sql, one } from "../../../lib/db";
import {
  AVATAR_TYPES,
  MAX_AVATAR_BYTES,
  parseUploadPath,
} from "../../../lib/accounts";
import { hasBlobFallback, putPublicObject } from "../../../lib/storage";

/* ------------------------------------------------------------------
   Profile avatars, company logos and team logos.

   Security boundary: every upload requires a signed-in session, a
   pathname accepted by parseUploadPath(), and proof that the signed-in
   user owns the target folder (their own user ID, or a team they
   belong to).

   The server uploads the validated image to Amazon S3 (or falls back
   to Vercel Blob when S3_MEDIA_BUCKET is unset and
   BLOB_READ_WRITE_TOKEN is present) and records the resulting public
   URL directly in Postgres so the client can never invent a URL.

   These objects are deliberately public: an avatar is rendered on a
   roster and a team logo on a results page, and both want a plain
   public URL rather than a proxied read.
------------------------------------------------------------------ */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function ownsTarget(user, parsed) {
  if (parsed.kind === "avatar") return parsed.ownerId === user.id;

  /* A company logo hangs off the account that uploaded it, so the
     check is the same one an avatar gets. No role gate: someone can
     tick "sponsoring" at onboarding minutes before an admin grants
     them the role, and refusing their logo until then would be a
     rule they'd have to discover by failing. */
  if (parsed.kind === "company-logo") return parsed.ownerId === user.id;

  if (parsed.kind === "team-logo") {
    /* Any member can set the team's logo — the same rule the
       submission follows, because a team is a unit, not a hierarchy. */
    const row = one(await sql`
      select 1 as ok from team_members
       where team_id = ${parsed.ownerId} and user_id = ${user.id}`);
    return Boolean(row);
  }

  return false;
}

async function persistUploadRecord(meta, blob) {
  if (meta.kind === "avatar") {
    await sql`
      update users set avatar_url = ${blob.url}, avatar_path = ${blob.pathname}
       where id = ${meta.ownerId}`;
  } else if (meta.kind === "company-logo") {
    await sql`
      update users
         set company_logo = ${blob.url}, company_logo_path = ${blob.pathname}
       where id = ${meta.ownerId}`;
  } else if (meta.kind === "team-logo") {
    await sql`
      update teams set logo_url = ${blob.url}, logo_path = ${blob.pathname}
       where id = ${meta.ownerId}`;
  }
}

async function handleMultipartUpload(request) {
  const user = await currentUser();
  if (!user) {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }

  const form = await request.formData();
  const pathname = String(form.get("pathname") || "");
  const file = form.get("file");

  const parsed = parseUploadPath(pathname);
  if (!parsed) {
    return Response.json({ error: "That upload path isn't allowed." }, { status: 400 });
  }
  if (!(await ownsTarget(user, parsed))) {
    return Response.json({ error: "That isn't yours to write to." }, { status: 403 });
  }
  if (!file || typeof file.arrayBuffer !== "function" || !file.size) {
    return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (!AVATAR_TYPES.includes(file.type)) {
    return Response.json({ error: "PNG, JPEG, WebP, AVIF or GIF." }, { status: 400 });
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return Response.json({ error: "5 MB is the cap." }, { status: 400 });
  }

  const blob = await putPublicObject(pathname, file, {
    contentType: file.type,
    addRandomSuffix: true,
  });

  await persistUploadRecord(parsed, blob);

  return Response.json({
    url: blob.url,
    pathname: blob.pathname,
    contentType: blob.contentType,
  });
}

async function handleLegacyVercelBlobUpload(request) {
  const { handleUpload } = await import("@vercel/blob/client");
  const body = await request.json();

  const result = await handleUpload({
    body,
    request,
    onBeforeGenerateToken: async (pathname) => {
      const user = await currentUser();
      if (!user) throw new Error("Sign in first.");

      const parsed = parseUploadPath(pathname);
      if (!parsed) throw new Error("That upload path isn't allowed.");
      if (!(await ownsTarget(user, parsed))) {
        throw new Error("That isn't yours to write to.");
      }

      return {
        allowedContentTypes: AVATAR_TYPES,
        maximumSizeInBytes: MAX_AVATAR_BYTES,
        addRandomSuffix: true,
        access: "public",
        tokenPayload: JSON.stringify({ userId: user.id, ...parsed }),
      };
    },
    onUploadCompleted: async ({ blob, tokenPayload }) => {
      const meta = JSON.parse(tokenPayload || "{}");
      await persistUploadRecord(meta, blob);
    },
  });

  return Response.json(result);
}

export async function POST(request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      if (!hasBlobFallback()) {
        return Response.json(
          { error: "Use multipart/form-data to upload files." },
          { status: 400 },
        );
      }
      return await handleLegacyVercelBlobUpload(request);
    }

    return await handleMultipartUpload(request);
  } catch (error) {
    return Response.json(
      { error: error?.message || "Upload failed." },
      { status: 400 },
    );
  }
}
