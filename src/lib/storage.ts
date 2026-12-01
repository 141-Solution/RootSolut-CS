import "server-only";
import fs from "fs/promises";
import path from "path";

/**
 * Storage abstraction.
 *
 * - On Vercel (or whenever BLOB_READ_WRITE_TOKEN is set) everything is stored in a
 *   **private** Vercel Blob store. Nothing in the store has a public URL; media files are
 *   streamed to visitors through `/media/[...key]`, so drafts and the raw GEDCOM file
 *   (which can contain data on living persons) are never directly reachable.
 * - Locally without a token, files are written to `data/store/` (gitignored).
 *
 * Keys are slash-separated paths such as `content/articles.json` or `media/abc.jpg`.
 */

export interface StoredObjectInfo {
  key: string;
  size: number;
  uploadedAt: string;
}

interface StorageDriver {
  readonly name: "vercel-blob" | "filesystem";
  read(key: string): Promise<Buffer | null>;
  write(key: string, data: Buffer | string, contentType: string): Promise<void>;
  remove(key: string): Promise<void>;
  list(prefix: string): Promise<StoredObjectInfo[]>;
}

/** Reject keys that could escape the storage root. */
function assertSafeKey(key: string) {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._\-/]*$/.test(key) || key.includes("..")) {
    throw new Error(`Ungültiger Speicherschlüssel: ${key}`);
  }
}

// ── Vercel Blob driver ────────────────────────────────────────────────────────

const blobDriver: StorageDriver = {
  name: "vercel-blob",

  async read(key) {
    assertSafeKey(key);
    const { get } = await import("@vercel/blob");
    // useCache:false → always read the latest version from origin. Our own page
    // caching (ISR + revalidateTag) keeps the number of reads low.
    const result = await get(key, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200) return null;
    return Buffer.from(await new Response(result.stream).arrayBuffer());
  },

  async write(key, data, contentType) {
    assertSafeKey(key);
    const { put } = await import("@vercel/blob");
    await put(key, data, {
      access: "private",
      contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  },

  async remove(key) {
    assertSafeKey(key);
    const { del } = await import("@vercel/blob");
    await del(key);
  },

  async list(prefix) {
    const { list } = await import("@vercel/blob");
    const out: StoredObjectInfo[] = [];
    let cursor: string | undefined;
    do {
      const res = await list({ prefix, cursor });
      for (const b of res.blobs) {
        out.push({ key: b.pathname, size: b.size, uploadedAt: b.uploadedAt.toISOString() });
      }
      cursor = res.hasMore ? res.cursor : undefined;
    } while (cursor);
    return out;
  },
};

// ── Local filesystem driver ───────────────────────────────────────────────────

const FS_ROOT = path.join(process.cwd(), "data", "store");

const fsDriver: StorageDriver = {
  name: "filesystem",

  async read(key) {
    assertSafeKey(key);
    try {
      return await fs.readFile(path.join(FS_ROOT, key));
    } catch {
      return null;
    }
  },

  async write(key, data) {
    assertSafeKey(key);
    if (process.env.VERCEL) {
      throw new Error(
        "Kein Speicher konfiguriert: Bitte in Vercel einen Blob-Store verbinden (BLOB_READ_WRITE_TOKEN)."
      );
    }
    const file = path.join(FS_ROOT, key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, data);
  },

  async remove(key) {
    assertSafeKey(key);
    await fs.rm(path.join(FS_ROOT, key), { force: true });
  },

  async list(prefix) {
    const dir = path.join(FS_ROOT, prefix);
    try {
      const entries = await fs.readdir(dir, { recursive: true, withFileTypes: true });
      const out: StoredObjectInfo[] = [];
      for (const e of entries) {
        if (!e.isFile()) continue;
        const full = path.join(e.parentPath, e.name);
        const stat = await fs.stat(full);
        out.push({
          key: path.relative(FS_ROOT, full).split(path.sep).join("/"),
          size: stat.size,
          uploadedAt: stat.mtime.toISOString(),
        });
      }
      return out;
    } catch {
      return [];
    }
  },
};

export const storage: StorageDriver = process.env.BLOB_READ_WRITE_TOKEN ? blobDriver : fsDriver;

/** True when content can be persisted in the current environment. */
export function isStorageConfigured(): boolean {
  return storage.name === "vercel-blob" || !process.env.VERCEL;
}

export async function readJson<T>(key: string): Promise<T | null> {
  const buf = await storage.read(key);
  if (!buf) return null;
  try {
    return JSON.parse(buf.toString("utf-8")) as T;
  } catch {
    console.error(`Beschädigte JSON-Datei im Speicher: ${key}`);
    return null;
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  await storage.write(key, JSON.stringify(value), "application/json");
}
