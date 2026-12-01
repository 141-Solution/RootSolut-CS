import { storage } from "@/lib/storage";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
};

/**
 * GET /media/... – serves uploaded images from the (private) storage.
 * File names contain a random UUID and never change, so they can be cached forever
 * by browsers and the Vercel CDN.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const key = `media/${path.join("/")}`;
  const ext = key.split(".").pop()?.toLowerCase() ?? "";
  if (!TYPES[ext] || !/^media\/[a-zA-Z0-9/_-]+\.[a-z]+$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }

  const data = await storage.read(key);
  if (!data) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": TYPES[ext],
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
