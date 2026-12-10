import type { APIRoute } from "astro";
import { products } from "../../data/products";
import { stripeUnitAmount } from "../../utils/market-pricing";
import { getUsdExchangeRate, isCurrency } from "../../utils/currency";
export const prerender = false;

export const POST: APIRoute = async ({ request, url, locals }) => {
  try {
    const body = await request.json() as { items?: Array<{ id?: string; quantity?: number; size?: string }>; currency?: string };
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return new Response(JSON.stringify({ error: "Your bag is empty." }), { status: 400 });
    }
    const currency = body.currency ?? "USD";
    if (!isCurrency(currency)) {
      return new Response(JSON.stringify({ error: "Choose a supported currency." }), { status: 400 });
    }
    const runtime = (locals as any).runtime;
    const secretKey = runtime?.env?.STRIPE_SECRET_KEY;
    if (!secretKey || !secretKey.startsWith("sk_test_")) {
      return new Response(JSON.stringify({ error: "Stripe test mode is not configured. Add STRIPE_SECRET_KEY to your local or Cloudflare environment." }), { status: 500 });
    }
    let exchangeRate: number;
    try {
      exchangeRate = await getUsdExchangeRate(currency);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Currency conversion is currently unavailable.";
      return new Response(JSON.stringify({ error: message }), {
        status: 502,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
      });
    }
    const form = new URLSearchParams();
    form.set("mode", "payment");
    form.set("success_url", `${url.origin}/success?session_id={CHECKOUT_SESSION_ID}`);
    form.set("cancel_url", `${url.origin}/cancelled`);
    form.set("billing_address_collection", "required");
    form.set("allow_promotion_codes", "true");
    let lineIndex = 0;
    for (const item of body.items) {
      const product = products.find((entry) => entry.id === item.id);
      if (!product || product.soldOut || !product.sizes.length) continue;
      const quantity = Math.min(10, Math.max(1, Math.floor(Number(item.quantity) || 1)));
      const size = typeof item.size === "string" && product.sizes.includes(item.size) ? item.size : "";
      if (!size || product.soldOutSizes?.includes(size)) continue;
      const prefix = `line_items[${lineIndex}]`;
      form.set(`${prefix}[price_data][currency]`, currency.toLowerCase());
      form.set(`${prefix}[price_data][product_data][name]`, product.name);
      form.set(`${prefix}[price_data][product_data][description]`, `${product.category}${size ? ` · Size ${size}` : ""}`);
      form.set(`${prefix}[price_data][unit_amount]`, String(stripeUnitAmount(product.price, currency, exchangeRate, product.marketPrices)));
      form.set(`${prefix}[quantity]`, String(quantity));
      lineIndex++;
    }
    if (!lineIndex) return new Response(JSON.stringify({ error: "No available, valid products were found in your bag." }), { status: 400 });
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString()
    });
    const session = await response.json() as { url?: string; error?: { message?: string } };
    if (!response.ok || !session.url) return new Response(JSON.stringify({ error: session.error?.message || "Unable to start checkout." }), { status: 502 });
    return new Response(JSON.stringify({ url: session.url }), { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch {
    return new Response(JSON.stringify({ error: "Something went wrong creating your checkout session." }), { status: 500 });
  }
};
