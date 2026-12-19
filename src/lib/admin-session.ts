// Petit système de session "maison" pour le gate admin, sans dépendance externe.
// Utilise Web Crypto (disponible à la fois en runtime Node et en Edge/middleware).

export type AdminRole = "listeux" | "gerant";

const SESSION_DURATION_SECONDS = 60 * 60 * 12; // 12h, à re-saisir le mot de passe après
export const ADMIN_COOKIE_NAME = "pb_admin_session";

function base64url(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let str = "";
  for (const b of arr) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64urlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const withPad = padded + "===".slice((padded.length + 3) % 4);
  const str = atob(withPad);
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i);
  return bytes;
}

async function getKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error(
      "ADMIN_SESSION_SECRET manquant : ajoute-le dans .env.local / Vercel env vars."
    );
  }
  return secret;
}

export async function createSessionCookieValue(role: AdminRole): Promise<string> {
  const expires = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
  const payload = `${role}.${expires}`;
  const key = await getKey(getSecret());
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload)
  );
  return `${payload}.${base64url(signature)}`;
}

export async function verifySessionCookieValue(
  value: string | undefined
): Promise<AdminRole | null> {
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [role, expiresStr, signature] = parts;
  if (role !== "listeux" && role !== "gerant") return null;

  const expires = Number(expiresStr);
  if (!Number.isFinite(expires) || Date.now() / 1000 > expires) return null;

  const payload = `${role}.${expiresStr}`;
  const key = await getKey(getSecret());
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    base64urlToBytes(signature) as BufferSource,
    new TextEncoder().encode(payload)
  );
  return valid ? (role as AdminRole) : null;
}

// Un gérant hérite de tout ce que voit un listeux.
export function roleCanAccess(role: AdminRole, required: AdminRole): boolean {
  if (role === "gerant") return true;
  return role === required;
}
