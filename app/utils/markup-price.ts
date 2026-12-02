/**
 * Retail pricing for mail accounts (the "EMAIL TRUSTED" category: Hotmail /
 * Outlook accounts). Everything else in the store keeps the normal rate-based
 * conversion.
 *
 * The client fixed two retail prices for the two mail tiers. Their current
 * in-store prices are used as the anchors:
 *
 *   $0.01 mails, currently sold at ₦22.55  ->  ₦278
 *   $0.02 mails, currently sold at ₦45.10  ->  ₦343
 *
 * Two points define a straight line, so the markup is one equation instead of a
 * hardcoded figure per product:
 *
 *   ₦ = 213 + 2.8825 × (usd × rate × 1.65)
 *
 * where `usd × rate × 1.65` is the price the store would show today. Any mail
 * priced below the cheapest anchor is floored at ₦278.
 *
 * To re-price mails, change the two anchors below — nothing else.
 */

const MAIL_PRICE_ANCHORS = [
  { current: 22.55, retail: 278 },
  { current: 45.10, retail: 343 },
] as const;

const [CHEAPEST_ANCHOR, HIGHEST_ANCHOR] = MAIL_PRICE_ANCHORS;

/** Retail naira per 1 naira of current price: (343 - 278) / (45.10 - 22.55) */
const MARKUP_SLOPE =
  (HIGHEST_ANCHOR.retail - CHEAPEST_ANCHOR.retail) /
  (HIGHEST_ANCHOR.current - CHEAPEST_ANCHOR.current);

/** Fixed part of the line: 278 - 22.55 × MARKUP_SLOPE = 213 */
const MARKUP_BASE = CHEAPEST_ANCHOR.retail - CHEAPEST_ANCHOR.current * MARKUP_SLOPE;

/** Cheapest price a mail account is sold at. */
export const MIN_MAIL_PRICE_NAIRA = CHEAPEST_ANCHOR.retail;

/** Same conversion markup used for the rest of the catalogue. */
const STORE_MARKUP = 1.65;

/** Categories whose products get the mail pricing above. */
const MAIL_CATEGORY_PATTERN = /e-?mail|hotmail|outlook/i;

export const isMailCategory = (categoryName?: string | null): boolean =>
  MAIL_CATEGORY_PATTERN.test(categoryName ?? "");

/**
 * Returns the naira price a mail account should be sold at.
 *
 * @param usdPrice - the vendor price in USD
 * @param rate - the USD -> NGN rate used for the rest of the store
 */
export const getMailPriceInNaira = (usdPrice: number, rate: number): number => {
  const usd = Number(usdPrice);
  const fxRate = Number(rate);

  if (!Number.isFinite(usd) || !Number.isFinite(fxRate) || fxRate <= 0) {
    return 0;
  }

  const currentPrice = usd * fxRate * STORE_MARKUP;
  const retail = MARKUP_BASE + MARKUP_SLOPE * currentPrice;

  return Math.max(MIN_MAIL_PRICE_NAIRA, retail);
};
