const currency = process.env.NEXT_PUBLIC_CURRENCY || "PHP";
const locale = process.env.NEXT_PUBLIC_LOCALE || "en-PH";

const full = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });

export const money = (n: number) => full.format(n || 0);
export const moneyShort = (n: number) => compact.format(Math.round(n || 0));
export const currencySymbol = (() => {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? currency;
  } catch {
    return currency;
  }
})();
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
