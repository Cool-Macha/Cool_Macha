import "server-only";

type R2Like = { put: (key: string, body: ArrayBuffer, opts?: { httpMetadata?: { contentType?: string } }) => Promise<unknown> };

/** "local" = running with `next dev`/`next start`; otherwise we're on Cloudflare (bucket may be missing). */
async function mediaBucket(): Promise<R2Like | null | "local"> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const env = getCloudflareContext().env as unknown as { MEDIA?: R2Like };
    return env.MEDIA ?? null;
  } catch {
    return "local";
  }
}

/**
 * Saves an uploaded product image/video and returns its public URL.
 * On Cloudflare: stored in the R2 bucket bound as MEDIA, served from /media/<key>.
 * Locally: written to /public/uploads.
 */
export async function saveUpload(file: File): Promise<string> {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!["jpg", "jpeg", "png", "webp", "gif", "mp4", "webm"].includes(ext)) throw new Error("Unsupported file type");
  if (file.size > 15 * 1024 * 1024) throw new Error("File too large (max 15 MB)");
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const data = await file.arrayBuffer();

  const bucket = await mediaBucket();
  if (bucket === null) {
    throw new Error("Image upload isn't turned on yet (R2). Paste image links in the Images box instead.");
  }
  if (bucket !== "local") {
    await bucket.put(`uploads/${name}`, data, { httpMetadata: { contentType: file.type || undefined } });
    return `/media/uploads/${name}`;
  }

  const { writeFile, mkdir } = await import("node:fs/promises");
  const path = await import("node:path");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(data));
  return `/uploads/${name}`;
}
