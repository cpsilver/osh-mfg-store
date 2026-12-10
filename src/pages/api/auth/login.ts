import { getSecret } from "astro:env/server";
import type { APIRoute } from "astro";
import {
  createSessionToken,
  hasValidSessionSecret,
  noCacheHeaders,
  safeReturnPath,
  sessionCookie
} from "../../../utils/auth";

export const prerender = false;

async function matchesPassword(input: string, expected: string): Promise<boolean> {
  const [inputDigest, expectedDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(input)),
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(expected))
  ]);
  const inputBytes = new Uint8Array(inputDigest);
  const expectedBytes = new Uint8Array(expectedDigest);
  let difference = 0;
  for (let index = 0; index < expectedBytes.length; index++) {
    difference |= inputBytes[index] ^ expectedBytes[index];
  }
  return difference === 0;
}

export const POST: APIRoute = async ({ request, url }) => {
  const headers = noCacheHeaders();
  const password = getSecret("SITE_PASSWORD");
  const sessionSecret = getSecret("SESSION_SECRET");
  if (!password || !hasValidSessionSecret(sessionSecret)) {
    return new Response("Authentication is not configured. Set SITE_PASSWORD and a SESSION_SECRET of at least 32 bytes.", {
      status: 503,
      headers: new Headers([...headers, ["Content-Type", "text/plain; charset=utf-8"]])
    });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new Response("Invalid login request.", {
      status: 400,
      headers: new Headers([...headers, ["Content-Type", "text/plain; charset=utf-8"]])
    });
  }

  const submitted = form.get("password");
  const requestedReturnTo = form.get("returnTo");
  const returnTo = safeReturnPath(typeof requestedReturnTo === "string" ? requestedReturnTo : null, url.origin);
  if (typeof submitted !== "string" || submitted.length > 1024 || !await matchesPassword(submitted, password)) {
    const loginUrl = new URL("/login", url.origin);
    loginUrl.searchParams.set("returnTo", returnTo);
    loginUrl.searchParams.set("error", "1");
    return new Response(null, {
      status: 303,
      headers: new Headers([...headers, ["Location", loginUrl.toString()]])
    });
  }

  const token = await createSessionToken(sessionSecret);
  const responseHeaders = new Headers([...headers, ["Location", new URL(returnTo, url.origin).toString()]]);
  responseHeaders.set("Set-Cookie", sessionCookie(token, url.protocol === "https:"));
  return new Response(null, { status: 303, headers: responseHeaders });
};
