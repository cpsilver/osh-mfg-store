import server from "@astrojs/cloudflare/entrypoints/server";
import { hasValidSession, hasValidSessionSecret, isAuthExemptPath, isLoopbackHost, loginRedirect, safeReturnPath, withNoCache } from "./utils/auth";

const fetch: typeof server.fetch = async (request, env, context) => {
  const url = new URL(request.url);
  if (isLoopbackHost(url)) {
    if (url.pathname === "/login" || url.pathname === "/login/") {
      const returnPath = safeReturnPath(url.searchParams.get("returnTo"), url.origin);
      return withNoCache(Response.redirect(new URL(returnPath, url.origin), 302));
    }
    return withNoCache(await server.fetch(request, env, context));
  }

  if (isAuthExemptPath(url.pathname)) {
    return server.fetch(request, env, context);
  }

  if (!hasValidSessionSecret(env.SESSION_SECRET)) {
    return withNoCache(new Response("Authentication is not configured: set SESSION_SECRET to a random value of at least 32 bytes.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    }));
  }

  if (!await hasValidSession(request.headers.get("Cookie"), env.SESSION_SECRET)) {
    return loginRedirect(url, safeReturnPath(`${url.pathname}${url.search}`, url.origin));
  }

  return withNoCache(await server.fetch(request, env, context));
};

export default { fetch };
