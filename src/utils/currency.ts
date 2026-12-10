import { baseCurrency, type Currency, isCurrency } from "./market-pricing";

export { isCurrency };
export type { Currency };

const exchangeRates = new Map<Currency, { rate: number; expiresAt: number }>();
const pendingRates = new Map<Currency, Promise<number>>();
const CACHE_DURATION = 24 * 60 * 60 * 1000;

export async function getUsdExchangeRate(currency: Currency): Promise<number> {
  if (currency === baseCurrency) return 1;

  const cached = exchangeRates.get(currency);
  if (cached && cached.expiresAt > Date.now()) return cached.rate;

  const pending = pendingRates.get(currency);
  if (pending) return pending;

  const request = fetchUsdExchangeRate(currency);
  pendingRates.set(currency, request);
  try {
    const rate = await request;
    exchangeRates.set(currency, { rate, expiresAt: Date.now() + CACHE_DURATION });
    return rate;
  } finally {
    pendingRates.delete(currency);
  }
}

async function fetchUsdExchangeRate(currency: Currency): Promise<number> {
  const url = new URL("https://api.frankfurter.dev/v1/latest");
  url.searchParams.set("base", baseCurrency);
  url.searchParams.set("symbols", currency);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Exchange rates are currently unavailable for ${currency}.`);

  const result = await response.json() as { base?: string; rates?: Record<string, number> };
  const rate = result.rates?.[currency];
  if (result.base !== baseCurrency || typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
    throw new Error(`A valid exchange rate is currently unavailable for ${currency}.`);
  }
  return rate;
}
