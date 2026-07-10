// Student-facing map: aggregated (identity-free) workplace markers.
const map = L.map("map").setView([15.5, 100.8], 6);
L.tileLayer("https://tile.openstreetmap.de/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors", maxZoom: 18,
}).addTo(map);

const detailEl = document.getElementById("detail");

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function positionsHtml(positions) {
  return Object.entries(positions).sort((a, b) => b[1] - a[1])
    .map(([r, n]) => `<span class="chip">${esc(r)}${n > 1 ? " ×" + n : ""}</span>`).join(" ");
}
function locationLabel(w) {
  return [w.city, w.province, w.country].filter(Boolean).map(esc).join(", ") || "Location";
}
function companyCardHtml(c) {
  return `
    <div class="detail-card">
      <h3>${esc(c.companyName)}</h3>
      <div class="detail-row"><span class="k">Sector:</span> ${esc(c.sector)}</div>
      <div class="detail-row"><span class="k">Alumni here:</span> ${c.alumniCount}</div>
      <div class="detail-row"><span class="k">Positions:</span><br/>${positionsHtml(c.positions)}</div>
      ${c.yearBuckets && c.yearBuckets.length ? `<div class="detail-row"><span class="k">Graduated:</span> ${c.yearBuckets.map(esc).join(", ")}</div>` : ""}
      ${c.notes && c.notes.length ? `<div class="detail-row"><span class="k">What they do:</span><br/>${c.notes.map((n) => "• " + esc(n)).join("<br/>")}</div>` : ""}
    </div>`;
}
function showDetail(w) {
  detailEl.innerHTML =
    `<div class="detail-loc"><strong>${locationLabel(w)}</strong><br/>
      <span class="hint">${w.companyCount} employer${w.companyCount > 1 ? "s" : ""} · ${w.alumniCount} alum${w.alumniCount > 1 ? "ni" : ""}</span></div>` +
    w.companies.map(companyCardHtml).join("");
}
function showBanner() {
  const b = document.getElementById("banner");
  if (b && API.isDemo()) {
    b.className = "banner warn";
    b.innerHTML = "<strong>Preview mode</strong> — showing sample data (Bangkok &amp; Chiang Mai). Connect the backend to go live.";
    b.classList.remove("hidden");
  }
}

async function load() {
  showBanner();
  const data = await API.workplaces();
  const list = (data && data.workplaces) || [];
  const bounds = [];
  list.forEach((w) => {
    if (w.lat == null || w.lng == null) return;
    const marker = L.marker([w.lat, w.lng]).addTo(map);
    const head = w.companyCount === 1 ? esc(w.companies[0].companyName) : `${w.companyCount} employers`;
    marker.bindPopup(`<strong>${head}</strong><br/>${locationLabel(w)}<br/>${w.alumniCount} alum${w.alumniCount > 1 ? "ni" : ""}`);
    marker.on("click", () => showDetail(w));
    bounds.push([w.lat, w.lng]);
  });
  if (bounds.length) map.fitBounds(bounds, { padding: [60, 60], maxZoom: 11 });
  else detailEl.innerHTML = `<p class="hint">No workplaces yet. If you're an alum, add yours.</p>`;
}
load().catch((e) => { detailEl.innerHTML = `<p class="hint">Could not load data: ${esc(e.message)}</p>`; });
