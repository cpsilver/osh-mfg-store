import type { APIRoute } from "astro";
import { getUsdExchangeRate, isCurrency } from "../../utils/currency";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const currency = new URL(request.url).searchParams.get("currency");
  if (!isCurrency(currency)) {
    return new Response(JSON.stringify({ error: "Choose a supported currency." }), {
      status: 400,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }

  try {
    const rate = await getUsdExchangeRate(currency);
    return new Response(JSON.stringify({ currency, rate }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=3600",
        "CDN-Cache-Control": "public, max-age=86400, stale-while-revalidate=3600"
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Currency conversion is currently unavailable.";
    return new Response(JSON.stringify({ error: message }), {
      status: 502,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }
};
