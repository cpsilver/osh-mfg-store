export const SESSION_COOKIE_NAME = "osh_session";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

const textEncoder = new TextEncoder();

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function decodeBase64Url(value: string): Uint8Array | undefined {
  try {
    const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    return undefined;
  }
}

export function hasValidSessionSecret(secret: string | undefined): secret is string {
  return typeof secret === "string" && textEncoder.encode(secret).byteLength >= 32;
}

export function isLoopbackHost(url: URL): boolean {
  return url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]";
}

async function importSessionKey(secret: string, usage: KeyUsage[]): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usage
  );
}

export async function createSessionToken(secret: string, now = Date.now()): Promise<string> {
  const payload = encodeBase64Url(textEncoder.encode(JSON.stringify({
    exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS
  })));
  const key = await importSessionKey(secret, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payload));
  return `${payload}.${encodeBase64Url(new Uint8Array(signature))}`;
}

function getSessionToken(cookieHeader: string | null): string | undefined {
  if (!cookieHeader) return undefined;
  const prefix = `${SESSION_COOKIE_NAME}=`;
  const cookie = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
  return cookie?.slice(prefix.length);
}

export async function hasValidSession(cookieHeader: string | null, secret: string): Promise<boolean> {
  const token = getSessionToken(cookieHeader);
  if (!token || token.length > 1024) return false;
  const [encodedPayload, encodedSignature, ...extra] = token.split(".");
  if (!encodedPayload || !encodedSignature || extra.length > 0) return false;

  const signature = decodeBase64Url(encodedSignature);
  const payloadBytes = decodeBase64Url(encodedPayload);
  if (!signature || signature.byteLength !== 32 || !payloadBytes) return false;

  try {
    const key = await importSessionKey(secret, ["verify"]);
    const validSignature = await crypto.subtle.verify(
      "HMAC",
      key,
      signature,
      textEncoder.encode(encodedPayload)
    );
    if (!validSignature) return false;

    const payload: unknown = JSON.parse(new TextDecoder().decode(payloadBytes));
    if (typeof payload !== "object" || payload === null || !("exp" in payload)) return false;
    return typeof payload.exp === "number"
      && Number.isInteger(payload.exp)
      && payload.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function safeReturnPath(value: string | null, origin: string): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || /[\u0000-\u001f\u007f]/.test(value)) {
    return "/";
  }

  try {
    const target = new URL(value, origin);
    if (target.origin !== origin || target.username || target.password) return "/";
    if (target.pathname === "/login" || target.pathname === "/api/auth/login" || target.pathname === "/api/auth/logout") return "/";
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/";
  }
}

export function isAuthExemptPath(pathname: string): boolean {
  return pathname === "/login"
    || pathname === "/login/"
    || pathname === "/api/auth/login"
    || pathname === "/api/auth/logout";
}

export function noCacheHeaders(): Headers {
  return new Headers({
    "Cache-Control": "no-store, no-cache, must-revalidate, private",
    "Pragma": "no-cache",
    "Expires": "0"
  });
}

export function withNoCache(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of noCacheHeaders()) headers.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export function sessionCookie(token: string, secure: boolean): string {
  return `${SESSION_COOKIE_NAME}=${token}; Max-Age=${SESSION_TTL_SECONDS}; Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function clearSessionCookie(secure: boolean): string {
  return `${SESSION_COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function loginRedirect(url: URL, returnPath: string): Response {
  const loginUrl = new URL("/login", url.origin);
  loginUrl.searchParams.set("returnTo", returnPath);
  return withNoCache(Response.redirect(loginUrl, 302));
}
