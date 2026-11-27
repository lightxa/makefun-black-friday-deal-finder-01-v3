// Rendering: cards, stats and filtering are pure functions of the deal
// list plus the current filter state, so the numbers on the page can never
// disagree with the cards shown. A card shows the product, the store, the
// sale and usual prices, the discount, the saving, the Deal Score, the
// verdict, the check date and the source, plus the store link. The evidence
// paragraph opens on demand, and any second store's verified price appears
// as an "also at" line.

import { DEALS, CHECKED_DAY } from "./deals.js";
import { VERDICTS, discountPct, saving, dealScore, money, pct } from "./score.js";

export const CATEGORIES = [...new Set(DEALS.map((d) => d.category))];
export const STORES = [...new Set(DEALS.map((d) => d.store))];

export function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    if (discountPct(d) < state.minOff) return false;
    if (q) {
      const hay = (d.product + " " + d.detail + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a),
    off: (a, b) => discountPct(b) - discountPct(a),
    save: (a, b) => saving(b) - saving(a),
    low: (a, b) => a.sale - b.sale,
    high: (a, b) => b.sale - a.sale,
  }[state.sort];
  return [...list].sort(by);
}

export function stats(list) {
  const totalSave = list.reduce((s, d) => s + saving(d), 0);
  const avgOff = list.length ? list.reduce((s, d) => s + discountPct(d), 0) / list.length : 0;
  const newLows = list.filter((d) => d.verdict === "new-low").length;
  const stores = new Set(list.map((d) => d.store)).size;
  return { count: list.length, totalSave, avgOff, newLows, stores };
}

function scoreBar(score) {
  const tone = score >= 80 ? "hi" : score >= 55 ? "mid" : "low";
  return (
    '<div class="score"><span class="score-num">' +
    score +
    '<small>/100</small></span><span class="score-bar"><span class="score-fill ' +
    tone +
    '" style="width:' +
    score +
    '%"></span></span><span class="score-label">Deal Score</span></div>'
  );
}

function alsoAtLine(deal) {
  if (!deal.alsoAt || !deal.alsoAt.length) return "";
  const parts = deal.alsoAt.map((a) => a.store + " " + money(a.price)).join(" · ");
  return '<p class="also">Also at ' + parts + '</p>';
}

export function cardHTML(deal, expanded) {
  const v = VERDICTS[deal.verdict];
  const off = discountPct(deal);
  return (
    '<article class="card" data-id="' +
    deal.id +
    '">' +
    '<div class="card-top"><span class="cat">' +
    deal.category +
    '</span><span class="verdict v-' +
    deal.verdict +
    '">' +
    v.label +
    "</span></div>" +
    '<h3 class="pname">' +
    deal.product +
    "</h3>" +
    '<p class="pdetail">' +
    deal.detail +
    "</p>" +
    '<p class="store">Sold by <strong>' +
    deal.store +
    "</strong></p>" +
    '<div class="prices"><span class="sale">' +
    money(deal.sale) +
    '</span><span class="usual"><s>' +
    money(deal.usual) +
    "</s></span></div>" +
    '<p class="off">−' +
    pct(off) +
    " · save " +
    money(saving(deal)) +
    "</p>" +
    scoreBar(dealScore(deal)) +
    alsoAtLine(deal) +
    '<p class="meta">Checked ' +
    CHECKED_DAY +
    " · " +
    deal.source +
    "</p>" +
    '<div class="card-actions"><a class="btn" href="' +
    deal.url +
    '" target="_blank" rel="noopener">View at ' +
    deal.store +
    " ↗</a>" +
    '<button class="btn ghost" type="button" data-evidence="' +
    deal.id +
    '" aria-expanded="' +
    (expanded ? "true" : "false") +
    '">' +
    (expanded ? "Hide the verdict" : "Why this verdict?") +
    "</button></div>" +
    (expanded
      ? '<p class="evidence"><span class="ev-label">The evidence</span> ' + deal.evidence + "</p>"
      : "") +
    "</article>"
  );
}
