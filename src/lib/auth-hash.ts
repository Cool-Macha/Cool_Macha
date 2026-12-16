const enc = new TextEncoder();

// PBKDF2 via Web Crypto: works in Node and on Cloudflare Workers.
const ITER = 100_000;
function b64(buf: ArrayBuffer | Uint8Array) {
  return Buffer.from(buf instanceof Uint8Array ? buf : new Uint8Array(buf)).toString("base64");
}
async function derive(password: string, salt: Uint8Array, iter: number) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations: iter }, key, 256);
}
export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await derive(password, salt, ITER);
  return `pbkdf2$${ITER}$${b64(salt)}$${b64(bits)}`;
}
export async function verifyPassword(password: string, stored: string) {
  const [, iter, saltB64, hashB64] = stored.split("$");
  const bits = new Uint8Array(await derive(password, new Uint8Array(Buffer.from(saltB64, "base64")), Number(iter)));
  const expected = new Uint8Array(Buffer.from(hashB64, "base64"));
  if (bits.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < bits.length; i++) diff |= bits[i] ^ expected[i];
  return diff === 0;
}

