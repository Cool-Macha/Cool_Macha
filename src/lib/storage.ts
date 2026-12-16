import "server-only";

/**
 * Saves an uploaded product image and returns its public URL.
 * Local development: writes to /public/uploads.
 * Cloudflare (production): will use an R2 bucket. This is wired up at the deployment step.
 */
export async function saveUpload(file: File): Promise<string> {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!["jpg", "jpeg", "png", "webp", "gif", "mp4", "webm"].includes(ext)) throw new Error("Unsupported file type");
  if (file.size > 15 * 1024 * 1024) throw new Error("File too large (max 15 MB)");
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { writeFile, mkdir } = await import("node:fs/promises");
  const path = await import("node:path");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
