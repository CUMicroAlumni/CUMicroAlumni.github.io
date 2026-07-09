// Summary dashboard: KPI tiles, position bars, province donut.
const CAT_COLORS = ["#17347F", "#E9518A", "#4C9A3F", "#E8A400", "#8E6FB0", "#2C9FB0", "#9AA1AE"];

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function pct(n) { return (Math.round(n * 10) / 10).toFixed(n % 1 === 0 ? 0 : 1); }

function showBanner() {
  const b = document.getElementById("banner");
  if (!b) return;
  if (API.isDemo()) {
    b.className = "banner warn";
    b.innerHTML = "<strong>Preview mode</strong> — showing sample data (Bangkok &amp; Chiang Mai). Connect the Google backend (see README) to go live.";
    b.classList.remove("hidden");
  }
}

function kpis(s) {
  const top = s.byPosition[0];
  const tiles = [
    { cls: "", num: s.total, lbl: "Alumni recorded" },
    { cls: "pink", num: s.companies, lbl: "Employers" },
    { cls: "green", num: s.cities != null ? s.cities : s.provinces, lbl: "Cities" },
    { cls: "amber", num: top ? pct(top.pct) + "%" : "—", lbl: top ? "in " + top.label : "Top role" },
  ];
  document.getElementById("kpis").innerHTML = tiles.map((t) =>
    `<div class="kpi ${t.cls}"><div class="num">${esc(t.num)}</div><div class="lbl">${esc(t.lbl)}</div></div>`
  ).join("");
}

function positionBars(items) {
  const max = Math.max.apply(null, items.map((i) => i.pct).concat([1]));
  document.getElementById("positionBars").innerHTML = items.map((i) => `
    <div class="bar-row">
      <span class="bl">${esc(i.label)}</span>
      <span class="bv">${pct(i.pct)}% · ${i.count}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(i.pct / max) * 100}%"></div></div>
    </div>`).join("");
}

function donut(itemsRaw) {
  // Cap at the 6 biggest slices; fold the rest into "Other" so the donut stays readable.
  let items = itemsRaw.slice(0, 6);
  if (itemsRaw.length > 6) {
    const rest = itemsRaw.slice(6).reduce((a, b) => ({ count: a.count + b.count, pct: a.pct + b.pct }), { count: 0, pct: 0 });
    items = items.concat([{ label: "Other", count: rest.count, pct: rest.pct }]);
  }
  const r = 54, C = 2 * Math.PI * r, GAP = 2;
  let off = 0;
  const arcs = items.map((it, i) => {
    let len = C * (it.pct / 100) - GAP;
    if (len < 0.5) len = 0.5;
    const seg = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${CAT_COLORS[i % CAT_COLORS.length]}"
      stroke-width="20" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}"
      transform="rotate(-90 70 70)" stroke-linecap="round"></circle>`;
    off += C * (it.pct / 100);
    return seg;
  }).join("");
  const total = items.reduce((a, b) => a + b.count, 0);
  document.getElementById("provinceDonut").innerHTML = `
    <svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label="Alumni by province">
      ${arcs}
      <text x="70" y="66" text-anchor="middle" class="donut-center" font-size="26" fill="#1A1F2B">${total}</text>
      <text x="70" y="86" text-anchor="middle" font-size="11" fill="#667085">alumni</text>
    </svg>`;
  document.getElementById("provinceLegend").innerHTML = items.map((it, i) => `
    <div class="lg">
      <span class="dot" style="background:${CAT_COLORS[i % CAT_COLORS.length]}"></span>
      <span>${esc(it.label)}</span>
      <span class="pct">${pct(it.pct)}% · ${it.count}</span>
    </div>`).join("");
}

async function load() {
  showBanner();
  try {
    const s = await API.stats();
    if (!s || !s.total) {
      document.querySelector(".page").insertAdjacentHTML("beforeend",
        `<p class="hint" style="margin-top:1rem">No data yet. Once alumni submit their workplaces, the dashboard fills in.</p>`);
      document.getElementById("kpis").innerHTML = "";
      return;
    }
    kpis(s);
    positionBars(s.byPosition);
    donut(s.byCity);
  } catch (e) {
    document.getElementById("kpis").innerHTML = `<p class="hint">Could not load data: ${esc(e.message)}</p>`;
  }
}
load();
