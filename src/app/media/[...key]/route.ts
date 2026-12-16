// Serves admin-uploaded files from the Cloudflare R2 bucket (binding MEDIA).
type R2Obj = { body: ReadableStream; httpEtag: string; httpMetadata?: { contentType?: string } };
type R2Get = { get: (key: string) => Promise<R2Obj | null> };

export async function GET(_: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!key.startsWith("uploads/") || key.includes("..")) return new Response("Not found", { status: 404 });
  let bucket: R2Get | undefined;
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    bucket = (getCloudflareContext().env as unknown as { MEDIA?: R2Get }).MEDIA;
  } catch {}
  const obj = bucket ? await bucket.get(key) : null;
  if (!obj) return new Response("Not found", { status: 404 });
  return new Response(obj.body, {
    headers: {
      "content-type": obj.httpMetadata?.contentType || "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable",
      etag: obj.httpEtag,
    },
  });
}
