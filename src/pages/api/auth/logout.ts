import type { APIRoute } from "astro";
import { clearSessionCookie, noCacheHeaders } from "../../../utils/auth";

export const prerender = false;

export const POST: APIRoute = async ({ url }) => {
  const headers = noCacheHeaders();
  headers.set("Set-Cookie", clearSessionCookie(url.protocol === "https:"));
  headers.set("Location", new URL("/login", url.origin).toString());
  return new Response(null, { status: 303, headers });
};
