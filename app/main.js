// Wiring: reads the controls and the URL, re-renders the grid and the
// stats bar from the same filtered list. The URL carries the filter state
// (?q=&cat=&store=&verdict=&off=&sort=&expand=), so a filtered view and a
// single deal's evidence can be shared as a link and land in the same state.

import { DEALS, CHECKED_DAY } from "./deals.js";
import { CATEGORIES, STORES, applyFilters, stats, cardHTML } from "./render.js";
import { VERDICTS, money, pct } from "./score.js";

const $ = (id) => document.getElementById(id);
const grid = $("grid");
const statsBar = $("stats");
const countLine = $("count");
const emptyBox = $("empty");

const params = new URLSearchParams(location.search);
const state = {
  q: params.get("q") || "",
  category: params.get("cat") || "All",
  store: params.get("store") || "All",
  verdict: params.get("verdict") || "All",
  minOff: Number(params.get("off") || 0),
  sort: params.get("sort") || "score",
};
const expanded = new Set(params.get("expand") ? [params.get("expand")] : []);

function buildControls() {
  const catSel = $("f-cat");
  for (const c of CATEGORIES) {
    const o = document.createElement("option");
    o.value = c;
    o.textContent = c;
    catSel.appendChild(o);
  }
  const storeSel = $("f-store");
  for (const s of STORES) {
    const o = document.createElement("option");
    o.value = s;
    o.textContent = s;
    storeSel.appendChild(o);
  }
  const verdictSel = $("f-verdict");
  for (const [k, v] of Object.entries(VERDICTS)) {
    const o = document.createElement("option");
    o.value = k;
    o.textContent = v.label;
    verdictSel.appendChild(o);
  }
  $("f-q").value = state.q;
  catSel.value = state.category;
  storeSel.value = state.store;
  verdictSel.value = state.verdict;
  $("f-off").value = String(state.minOff);
  $("f-sort").value = state.sort;
}

function syncUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.category !== "All") p.set("cat", state.category);
  if (state.store !== "All") p.set("store", state.store);
  if (state.verdict !== "All") p.set("verdict", state.verdict);
  if (state.minOff) p.set("off", String(state.minOff));
  if (state.sort !== "score") p.set("sort", state.sort);
  if (expanded.size) p.set("expand", [...expanded][0]);
  history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p.toString() : ""));
}

function render() {
  const list = applyFilters(state);
  const s = stats(list);
  grid.innerHTML = list.map((d) => cardHTML(d, expanded.has(d.id))).join("");
  emptyBox.hidden = list.length > 0;
  statsBar.innerHTML =
    "<strong>" +
    s.count +
    "</strong> deals · <strong>" +
    s.stores +
    "</strong> stores · <strong>" +
    money(s.totalSave) +
    "</strong> total saving · avg <strong>" +
    pct(s.avgOff) +
    "</strong> off · <strong>" +
    s.newLows +
    "</strong> new lows";
  countLine.textContent =
    list.length === DEALS.length
      ? "Showing all " + DEALS.length + " verified deals"
      : "Showing " + list.length + " of " + DEALS.length + " verified deals";
  syncUrl();
}

function resetFilters() {
  state.q = "";
  state.category = "All";
  state.store = "All";
  state.verdict = "All";
  state.minOff = 0;
  state.sort = "score";
  expanded.clear();
  $("f-q").value = "";
  $("f-cat").value = "All";
  $("f-store").value = "All";
  $("f-verdict").value = "All";
  $("f-off").value = "0";
  $("f-sort").value = "score";
  render();
}

$("f-q").addEventListener("input", (e) => {
  state.q = e.target.value;
  render();
});
$("f-cat").addEventListener("change", (e) => {
  state.category = e.target.value;
  render();
});
$("f-store").addEventListener("change", (e) => {
  state.store = e.target.value;
  render();
});
$("f-verdict").addEventListener("change", (e) => {
  state.verdict = e.target.value;
  render();
});
$("f-off").addEventListener("change", (e) => {
  state.minOff = Number(e.target.value);
  render();
});
$("f-sort").addEventListener("change", (e) => {
  state.sort = e.target.value;
  render();
});
$("reset").addEventListener("click", resetFilters);
grid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-evidence]");
  if (!btn) return;
  const id = btn.getAttribute("data-evidence");
  if (expanded.has(id)) expanded.delete(id);
  else expanded.add(id);
  render();
});

document.getElementById("checked-day").textContent = CHECKED_DAY;
buildControls();
render();
