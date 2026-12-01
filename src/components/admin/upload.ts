/**
 * Client-side upload helpers for the admin area.
 */

const MAX_DIMENSION = 2000;

/**
 * Scales large photos down in the browser before uploading (max. 2000 px, JPEG/WebP).
 * Keeps uploads well below the 4.5 MB request limit on Vercel and makes pages faster.
 * GIFs are uploaded unchanged to keep animations.
 */
async function downscale(file: File): Promise<Blob> {
  if (file.type === "image/gif" || !file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const type = file.type === "image/png" ? "image/webp" : "image/jpeg";
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.85));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/** Uploads an image and returns its URL (e.g. "/media/2026/<uuid>.jpg"). */
export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", await downscale(file), file.name);
  const res = await fetch("/api/admin/media", { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Upload fehlgeschlagen.");
  return json.url as string;
}
