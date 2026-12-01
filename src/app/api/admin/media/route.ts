import { randomUUID } from "crypto";
import { guardAdminApi } from "@/lib/auth";
import { storage } from "@/lib/storage";

const MAX_SIZE = 4 * 1024 * 1024;

/** Detects the image type from its first bytes – never trust the client's MIME type. */
function sniffImage(b: Uint8Array): { ext: string; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return { ext: "gif", type: "image/gif" };
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") {
    return { ext: "webp", type: "image/webp" };
  }
  return null;
}

/** POST /api/admin/media – uploads an image for articles. Returns its public URL. */
export async function POST(request: Request) {
  const denied = await guardAdminApi();
  if (denied) return denied;

  const value = (await request.formData().catch(() => null))?.get("file");
  if (!(value instanceof File) || value.size === 0) {
    return Response.json({ error: "Keine Datei erhalten." }, { status: 400 });
  }
  if (value.size > MAX_SIZE) {
    return Response.json({ error: "Das Bild ist größer als 4 MB." }, { status: 413 });
  }

  const bytes = new Uint8Array(await value.arrayBuffer());
  const kind = sniffImage(bytes);
  if (!kind) {
    return Response.json({ error: "Nur JPG, PNG, GIF und WebP sind erlaubt." }, { status: 400 });
  }

  const key = `media/${new Date().getFullYear()}/${randomUUID()}.${kind.ext}`;
  try {
    await storage.write(key, Buffer.from(bytes), kind.type);
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Upload fehlgeschlagen." }, { status: 500 });
  }
  return Response.json({ url: `/${key}` });
}
