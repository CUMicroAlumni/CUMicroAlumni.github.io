// Student-facing map: aggregated (identity-free) workplace markers.
const map = L.map("map").setView([15.5, 100.8], 6);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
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
function showDetail(w) {
  detailEl.innerHTML = `
    <div class="detail-card">
      <h3>${esc(w.companyName)}</h3>
      <div class="detail-row"><span class="k">Sector:</span> ${esc(w.sector)}</div>
      <div class="detail-row"><span class="k">Location:</span> ${esc(w.city)}${w.city && w.province ? ", " : ""}${esc(w.province)}${w.country ? ", " + esc(w.country) : ""}</div>
      <div class="detail-row"><span class="k">Alumni here:</span> ${w.alumniCount}</div>
      <div class="detail-row"><span class="k">Positions:</span><br/>${positionsHtml(w.positions)}</div>
      ${w.yearBuckets && w.yearBuckets.length ? `<div class="detail-row"><span class="k">Graduated:</span> ${w.yearBuckets.map(esc).join(", ")}</div>` : ""}
      ${w.notes && w.notes.length ? `<div class="detail-row"><span class="k">What they do:</span><br/>${w.notes.map((n) => "• " + esc(n)).join("<br/>")}</div>` : ""}
    </div>`;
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
    marker.bindPopup(`<strong>${esc(w.companyName)}</strong><br/>${esc(w.city)}${w.province ? ", " + esc(w.province) : ""}<br/>${w.alumniCount} alum${w.alumniCount > 1 ? "ni" : ""}`);
    marker.on("click", () => showDetail(w));
    bounds.push([w.lat, w.lng]);
  });
  if (bounds.length) map.fitBounds(bounds, { padding: [60, 60], maxZoom: 11 });
  else detailEl.innerHTML = `<p class="hint">No workplaces yet. If you're an alum, add yours.</p>`;
}
load().catch((e) => { detailEl.innerHTML = `<p class="hint">Could not load data: ${esc(e.message)}</p>`; });
