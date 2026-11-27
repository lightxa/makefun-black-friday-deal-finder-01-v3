// Deal Score: one number, 0-100, computed from the same figures the card
// shows. Discount depth carries the score; the verdict moves it. A new low
// adds 20, a strong cut adds 10, a fair cut adds nothing, and a "watch it"
// deal loses 15, so a weak cut on an inflated reference can never outrank a
// real cut. The score is clamped to 0-100 and rounded to a whole number.

export const VERDICTS = {
  "new-low": { label: "New low", blurb: "Lowest price on record" },
  strong: { label: "Strong deal", blurb: "A deep cut on a real list price" },
  fair: { label: "Fair price", blurb: "A real but modest cut" },
  watch: { label: "Watch it", blurb: "Price rose, or the reference is inflated" },
};

const BONUS = { "new-low": 20, strong: 10, fair: 0, watch: -15 };

export function discountPct(deal) {
  return ((deal.usual - deal.sale) / deal.usual) * 100;
}

export function saving(deal) {
  return deal.usual - deal.sale;
}

export function dealScore(deal) {
  const raw = discountPct(deal) * 1.2 + (BONUS[deal.verdict] ?? 0);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function money(n) {
  const s = n.toLocaleString("en-US", {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return "$" + s;
}

export function pct(n) {
  return Math.round(n) + "%";
}
