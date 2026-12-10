import { getSecret } from "astro:env/server";
import { defineMiddleware } from "astro:middleware";
import {
  hasValidSession,
  hasValidSessionSecret,
  isAuthExemptPath,
  loginRedirect,
  safeReturnPath,
  withNoCache
} from "./utils/auth";

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  if (isAuthExemptPath(pathname)) {
    return withNoCache(await next());
  }

  const sessionSecret = getSecret("SESSION_SECRET");
  if (!hasValidSessionSecret(sessionSecret)) {
    return withNoCache(new Response("Authentication is not configured: set SESSION_SECRET to a random value of at least 32 bytes.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    }));
  }

  if (!await hasValidSession(context.request.headers.get("Cookie"), sessionSecret)) {
    const returnPath = safeReturnPath(`${context.url.pathname}${context.url.search}`, context.url.origin);
    return loginRedirect(context.url, returnPath);
  }

  return withNoCache(await next());
});
