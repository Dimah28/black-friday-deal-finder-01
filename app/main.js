import { deals } from "./data.js";

const app = document.getElementById("app");

function pct(d) {
  return Math.round((1 - d.price / d.was) * 100);
}
function save(d) {
  return d.was - d.price;
}
function verdict(d) {
  const p = pct(d);
  if (p >= 40) return { key: "real", label: "REAL DEAL" };
  if (p >= 25) return { key: "solid", label: "SOLID DEAL" };
  return { key: "meh", label: "MEH — WAIT" };
}
function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}
function checkedAt(d) {
  const dt = new Date(d.checked);
  return dt.toUTCString().slice(0, 22) + " UTC";
}
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function statsBar() {
  const total = deals.reduce((s, d) => s + save(d), 0);
  const real = deals.filter((d) => verdict(d).key === "real").length;
  const best = deals.reduce((a, b) => (pct(b) > pct(a) ? b : a), deals[0]);
  return `
  <div class="stats">
    <div class="stat"><span class="lbl">Deals checked</span><b>${deals.length}</b></div>
    <div class="stat"><span class="lbl">Total savings if you bought all</span><b>${money(total)}</b></div>
    <div class="stat"><span class="lbl">Real deals (40%+ off)</span><b>${real} of ${deals.length}</b></div>
    <div class="stat"><span class="lbl">Deepest cut</span><b>${pct(best)}% — ${esc(best.title)}</b></div>
  </div>`;
}

function bestPick() {
  // Deepest cut that still saves real money (>= $50): the single best buy.
  const cands = deals.filter((d) => save(d) >= 50);
  return cands.reduce((a, b) => (pct(b) > pct(a) ? b : a), cands[0]);
}

function card(d) {
  const v = verdict(d);
  const pick = d.id === bestPick().id ? `<span class="verdict pick">★ BEST PICK</span> ` : "";
  return `
  <article class="card">
    <span class="verdict ${v.key}">${v.label} · ${pct(d)}% OFF</span>
    ${pick}
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <div class="meta">${esc(d.store)} · ${esc(d.category)}</div>
    <div class="prices"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="save">save ${money(save(d))}</span></div>
    <p class="why">${esc(d.why)}</p>
    <div class="checked">Price checked ${checkedAt(d)} · via ${esc(d.source)}</div>
    <a class="store-link" href="${d.url}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a>
  </article>`;
}

const firstFilters = new URLSearchParams((location.hash.split("?")[1] || ""));

function renderList() {
  const qEl = document.getElementById("q");
  const qRaw = qEl?.value ?? firstFilters.get("q") ?? "";
  const q = qRaw.toLowerCase();
  const cat = document.getElementById("cat")?.value || firstFilters.get("cat") || "All";
  const store = document.getElementById("store")?.value || firstFilters.get("store") || "All";
  const min = parseInt(document.getElementById("mind")?.value || firstFilters.get("mind") || "0", 10);
  const sort = document.getElementById("sort")?.value || firstFilters.get("sort") || "pct";
  let list = deals.filter(
    (d) =>
      (cat === "All" || d.category === cat) &&
      (store === "All" || d.store === store) &&
      pct(d) >= min &&
      (q === "" || (d.title + " " + d.store + " " + d.category).toLowerCase().includes(q))
  );
  const by = {
    pct: (a, b) => pct(b) - pct(a),
    save: (a, b) => save(b) - save(a),
    price: (a, b) => a.price - b.price,
  };
  list = [...list].sort(by[sort] || by.pct);
  const cats = ["All", ...new Set(deals.map((d) => d.category))];
  const stores = ["All", ...new Set(deals.map((d) => d.store))];
  app.innerHTML = `
  <div class="legend"><b>How the verdict works:</b>
    <span class="verdict real">REAL DEAL</span> 40%+ off the store's own usual price ·
    <span class="verdict solid">SOLID DEAL</span> 25–39% off ·
    <span class="verdict meh">MEH — WAIT</span> under 25% off — buy it because you want it, not for the discount.
    Every price was checked by this agent on Black Friday, 27 Nov 2026, and links go to the store's own listing.</div>
  <div class="controls">
    <label>Search<input type="search" id="q" placeholder="AirPods, Dyson, TV…" value="${esc(qRaw)}"></label>
    <label>Category<select id="cat">${cats.map((c) => `<option ${c === cat ? "selected" : ""}>${c}</option>`).join("")}</select></label>
    <label>Store<select id="store">${stores.map((s) => `<option ${s === store ? "selected" : ""}>${s}</option>`).join("")}</select></label>
    <label>Min. discount<select id="mind">
      ${[0, 25, 40, 50].map((m) => `<option value="${m}" ${m === min ? "selected" : ""}>${m === 0 ? "Any" : m + "%+"}</option>`).join("")}
    </select></label>
    <label>Sort by<select id="sort">
      <option value="pct" ${sort === "pct" ? "selected" : ""}>Biggest % off</option>
      <option value="save" ${sort === "save" ? "selected" : ""}>Biggest $ saving</option>
      <option value="price" ${sort === "price" ? "selected" : ""}>Lowest price</option>
    </select></label>
  </div>
  <p class="count">Showing <b>${list.length}</b> of ${deals.length} deals · sorted by ${sort === "pct" ? "biggest % off" : sort === "save" ? "biggest $ saving" : "lowest price"}</p>
  ${list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="empty">No deals match those filters. Loosen the discount or clear the search.</div>`}`;
  for (const id of ["q", "cat", "store", "mind", "sort"]) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", () => {
      const q = document.getElementById("q");
      const pos = q === el ? q.selectionStart : null;
      renderList();
      if (pos !== null) {
        const nq = document.getElementById("q");
        nq.focus();
        nq.setSelectionRange(pos, pos);
      }
    });
  }
}

function renderDeal(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    app.innerHTML = `<div class="empty">That deal is not on this board. <a href="#/">Back to all deals</a></div>`;
    return;
  }
  const v = verdict(d);
  const same = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  app.innerHTML = `
  <a class="back" href="#/">← All ${deals.length} deals</a>
  <div class="detail">
    <span class="verdict ${v.key}">${v.label} · ${pct(d)}% OFF</span>
    <h2>${esc(d.title)}</h2>
    <div class="meta">${esc(d.store)} · ${esc(d.category)}</div>
    <div class="prices"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="save">you save ${money(save(d))}</span></div>
    <p>${esc(d.why)}</p>
    <dl>
      <dt>Store</dt><dd>${esc(d.store)} — <a href="${d.url}" target="_blank" rel="noopener">open the live listing →</a></dd>
      <dt>Sale price</dt><dd>${money(d.price)}</dd>
      <dt>Usual price</dt><dd>${money(d.was)} (the store's own listed price)</dd>
      <dt>Discount</dt><dd>${pct(d)}% off, ${money(save(d))} saved</dd>
      <dt>Price checked</dt><dd>${checkedAt(d)}</dd>
      <dt>Checked via</dt><dd>${esc(d.source)}</dd>
      <dt>Verdict</dt><dd><b>${v.label}</b> — ${v.key === "real" ? "a cut deep enough to buy now, not wait for Cyber Monday." : v.key === "solid" ? "a fair cut; worth it if you already wanted it." : "a small cut — only buy if you need it today."}</dd>
    </dl>
    <p><a class="store-link" href="${d.url}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a></p>
  </div>
  ${same.length ? `<h3>More in ${esc(d.category)}</h3><div class="grid">${same.map(card).join("")}</div>` : ""}`;
}

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)/);
  if (m) renderDeal(m[1]);
  else renderList();
  window.scrollTo(0, 0);
}

document.querySelector("header.top .stats")?.remove();
document.querySelector("header.top .wrap").insertAdjacentHTML("beforeend", statsBar());
window.addEventListener("hashchange", route);
route();
