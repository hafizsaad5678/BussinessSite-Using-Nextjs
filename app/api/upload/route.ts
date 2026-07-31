import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { requireAdminAction } from "@/lib/auth/session";
import { rateLimitAction } from "@/lib/rate-limit";
import { PRODUCT_IMAGE_UPLOAD } from "@/lib/config";

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

/**
 * Admin-only product/category image upload. Never trusts the client-supplied
 * filename or the browser-side compression in lib/compress-image.ts — MIME
 * type, extension, and size are all re-validated here, and the stored
 * filename is a fresh random UUID rather than anything derived from user
 * input, so this endpoint can't be used for path traversal or to serve an
 * unexpected content type.
 */
export async function POST(req: Request): Promise<Response> {
  const authError = await requireAdminAction();
  if (authError) {
    return NextResponse.json({ error: authError.error }, { status: 403 });
  }

  const limited = await rateLimitAction("upload", { limit: 30, windowMs: 60_000 });
  if (limited) {
    return NextResponse.json({ error: limited.error }, { status: 429 });
  }

  const formData = await req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (!PRODUCT_IMAGE_UPLOAD.acceptedMimeTypes.includes(file.type as any)) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  }

  const maxBytes = PRODUCT_IMAGE_UPLOAD.maxUploadSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return NextResponse.json(
      { error: `File too large (max ${PRODUCT_IMAGE_UPLOAD.maxUploadSizeMB}MB)` },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const extension = EXTENSION_BY_MIME[file.type];
  const filename = `${randomUUID()}.${extension}`;

  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, filename), buffer);

  return NextResponse.json({ url: `/uploads/${filename}` });
}
