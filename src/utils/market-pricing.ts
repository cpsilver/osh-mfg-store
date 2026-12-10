export const markets = [
  { country: "Australia", currency: "AUD", locale: "en-AU", roundingIncrement: 5, fractionDigits: 0 },
  { country: "Canada", currency: "CAD", locale: "en-CA", roundingIncrement: 5, fractionDigits: 0 },
  { country: "Denmark", currency: "DKK", locale: "da-DK", roundingIncrement: 50, fractionDigits: 0 },
  { country: "France", currency: "EUR", locale: "fr-FR", roundingIncrement: 5, fractionDigits: 0 },
  { country: "Japan", currency: "JPY", locale: "ja-JP", roundingIncrement: 500, fractionDigits: 0 },
  { country: "Sweden", currency: "SEK", locale: "sv-SE", roundingIncrement: 50, fractionDigits: 0 },
  { country: "Switzerland", currency: "CHF", locale: "de-CH", roundingIncrement: 5, fractionDigits: 0 },
  { country: "United Kingdom", currency: "GBP", locale: "en-GB", roundingIncrement: 5, fractionDigits: 0 },
  { country: "United States", currency: "USD", locale: "en-US", roundingIncrement: 5, fractionDigits: 2 }
] as const;

export const baseCurrency = "USD";
export type Currency = typeof markets[number]["currency"];
export type MarketPrices = Partial<Record<Currency, number>>;

export function isCurrency(value: unknown): value is Currency {
  return markets.some((market) => market.currency === value);
}

function getMarket(currency: Currency) {
  return markets.find((market) => market.currency === currency)!;
}

export function localPriceFromUsd(basePrice: number, currency: Currency, exchangeRate: number, marketPrices?: MarketPrices): number {
  const override = marketPrices?.[currency];
  if (typeof override === "number" && Number.isFinite(override) && override >= 0) return override;
  // The catalog's base prices stay unchanged in the base market.
  if (currency === baseCurrency) return basePrice;

  const market = getMarket(currency);
  return Math.round((basePrice * exchangeRate) / market.roundingIncrement) * market.roundingIncrement;
}

export function formatCurrencyAmount(amount: number, currency: Currency, fractionDigits?: number): string {
  const market = getMarket(currency);
  const digits = fractionDigits ?? market.fractionDigits;
  const number = new Intl.NumberFormat(market.locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
  if (currency === "AUD" || currency === "CAD") {
    return `${currency === "AUD" ? "A$" : "CA$"}${number.format(amount)}`;
  }
  return new Intl.NumberFormat(market.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(amount);
}

export function formatPrice(basePrice: number, currency: Currency, exchangeRate: number, marketPrices?: MarketPrices, fractionDigits?: number): string {
  if (currency !== baseCurrency && (!Number.isFinite(exchangeRate) || exchangeRate <= 0)) {
    throw new Error(`A valid exchange rate is required for ${currency}.`);
  }
  const localPrice = localPriceFromUsd(basePrice, currency, exchangeRate, marketPrices);
  return formatCurrencyAmount(localPrice, currency, fractionDigits);
}

export function stripeUnitAmount(basePrice: number, currency: Currency, exchangeRate: number, marketPrices?: MarketPrices): number {
  const minorUnitMultiplier = currency === "JPY" ? 1 : 100;
  return Math.round(localPriceFromUsd(basePrice, currency, exchangeRate, marketPrices) * minorUnitMultiplier);
}
