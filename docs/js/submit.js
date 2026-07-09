// Alumni submission: verify name -> position + workplace -> pick location -> submit.
let verifiedName = null;
let picked = null;
let pickMap = null, pickMarker = null;
const $ = (id) => document.getElementById(id);
function msg(el, type, text) { el.className = "msg " + type; el.textContent = text; }

// Preview-mode banner
(function () {
  const b = $("banner");
  if (b && API.isDemo()) {
    b.className = "banner warn";
    b.innerHTML = "<strong>Preview mode</strong> — submissions update the on-page sample data only. Try the name <em>Somchai Jaidee</em>. Connect the backend to go live.";
    b.classList.remove("hidden");
  }
})();

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Position "Other" toggle
$("position").addEventListener("change", function () {
  const other = this.value === "__other__";
  $("positionOther").classList.toggle("hidden", !other);
  if (other) $("positionOther").focus();
});

// ---- Worldwide city autocomplete (Photon / OpenStreetMap, no API key) ----
let selectedRegion = "";
let acTimer = null;
const cityInput = $("cityInput"), cityResults = $("cityResults");

cityInput.addEventListener("input", () => {
  selectedRegion = "";            // reset until a suggestion is chosen
  $("country").value = "";
  const q = cityInput.value.trim();
  if (acTimer) clearTimeout(acTimer);
  if (q.length < 2) { hideResults(); return; }
  acTimer = setTimeout(() => searchCities(q), 300);   // debounce keystrokes
});
document.addEventListener("click", (e) => {
  if (!cityInput.contains(e.target) && !cityResults.contains(e.target)) hideResults();
});
function hideResults() { cityResults.classList.add("hidden"); cityResults.innerHTML = ""; }

// Settlement / administrative place types we accept (some big cities like Tokyo
// are tagged place=province, so we can't restrict to city/town/village only).
const PLACE_OK = {
  city: 1, town: 1, village: 1, hamlet: 1, municipality: 1, borough: 1,
  suburb: 1, province: 1, state: 1, region: 1, county: 1, district: 1, locality: 1
};

function searchCities(q) {
  const url = "https://photon.komoot.io/api/?limit=15&lang=en&q=" + encodeURIComponent(q);
  fetch(url).then((r) => r.json()).then((data) => {
    let all = (data && data.features) || [];
    // Keep real places (drop stations, stadiums, airports, etc.).
    let feats = all.filter((f) => { const p = f.properties || {}; return p.osm_key === "place" && PLACE_OK[p.osm_value]; });
    if (!feats.length) feats = all.filter((f) => (f.properties || {}).osm_key === "place");
    feats = feats.slice(0, 6);
    if (!feats.length) {
      cityResults.innerHTML = '<div class="ac-empty">No matches — you can still type the name and drop a pin on the map.</div>';
      cityResults.classList.remove("hidden");
      return;
    }
    cityResults.innerHTML = feats.map((f, i) => {
      const p = f.properties || {};
      const name = p.name || p.city || "";
      const sub = [p.state, p.country].filter(Boolean).join(", ");
      return `<div class="ac-item" data-i="${i}"><div>${esc(name)}</div><div class="ac-sub">${esc(sub)}</div></div>`;
    }).join("");
    cityResults.classList.remove("hidden");
    cityResults.querySelectorAll(".ac-item").forEach((el) => {
      el.addEventListener("click", () => chooseCity(feats[+el.getAttribute("data-i")]));
    });
  }).catch(() => hideResults());   // API down → field still works as free text + map pin
}

function chooseCity(f) {
  const p = f.properties || {}, c = (f.geometry && f.geometry.coordinates) || [];
  cityInput.value = p.name || p.city || cityInput.value;
  $("country").value = p.country || "";
  selectedRegion = p.state || "";
  if (c.length === 2) {
    picked = { lat: c[1], lng: c[0] };
    if (!pickMap) initPickMap();
    setTimeout(() => {
      if (pickMarker) pickMarker.setLatLng([picked.lat, picked.lng]);
      else pickMarker = L.marker([picked.lat, picked.lng]).addTo(pickMap);
      pickMap.setView([picked.lat, picked.lng], 11);
      $("coordLabel").textContent = `Pinned ${cityInput.value} (${picked.lat.toFixed(3)}, ${picked.lng.toFixed(3)}). Click the map to fine-tune.`;
    }, 60);
  }
  hideResults();
}

// Step 1: verify
$("verifyBtn").addEventListener("click", async () => {
  const name = $("name").value.trim();
  const el = $("verifyMsg");
  if (!name) { msg(el, "error", "Please enter your full name."); return; }
  $("verifyBtn").disabled = true;
  msg(el, "info", "Checking the registry…");
  try {
    const data = await API.verify(name);
    if (data.ok) {
      verifiedName = name;
      msg(el, "ok", "Verified. Please fill in your position and workplace below.");
      $("submitCard").classList.remove("hidden");
      $("verifyBtn").textContent = "Verified ✓";
      initPickMap();
    } else {
      msg(el, "error", data.error || "Verification failed.");
      $("verifyBtn").disabled = false;
    }
  } catch (e) { msg(el, "error", "Network error: " + e.message); $("verifyBtn").disabled = false; }
});
$("name").addEventListener("keydown", (e) => { if (e.key === "Enter") $("verifyBtn").click(); });

// Location picker
function initPickMap() {
  if (pickMap) { setTimeout(() => pickMap.invalidateSize(), 100); return; }
  pickMap = L.map("pickMap").setView([15.5, 100.8], 5);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors", maxZoom: 18,
  }).addTo(pickMap);
  setTimeout(() => pickMap.invalidateSize(), 150);
  pickMap.on("click", (e) => {
    picked = { lat: e.latlng.lat, lng: e.latlng.lng };
    if (pickMarker) pickMarker.setLatLng(e.latlng);
    else pickMarker = L.marker(e.latlng).addTo(pickMap);
    $("coordLabel").textContent = `Pin set at ${picked.lat.toFixed(4)}, ${picked.lng.toFixed(4)}. Click again to move it.`;
  });
}

// Step 2: submit
$("submitBtn").addEventListener("click", async () => {
  const el = $("submitMsg");
  let position = $("position").value;
  if (position === "__other__") position = $("positionOther").value.trim();
  const companyName = $("companyName").value.trim();
  const city = $("cityInput").value.trim();

  if (!position) { msg(el, "error", "Please select or specify your position."); return; }
  if (!companyName) { msg(el, "error", "Company / organization is required."); return; }
  if (!city) { msg(el, "error", "Please enter the city where you work."); return; }
  if (!picked) { msg(el, "error", "Please pick your workplace location — choose a city or click the map."); return; }

  const payload = {
    name: verifiedName, position, companyName,
    sector: $("sector").value,
    province: selectedRegion, city,
    country: $("country").value.trim(),
    gradYearBucket: $("gradYearBucket").value,
    note: $("note").value.trim(),
    lat: picked.lat, lng: picked.lng,
  };
  $("submitBtn").disabled = true;
  msg(el, "info", "Publishing…");
  try {
    const data = await API.submit(payload);
    if (data.ok) {
      msg(el, "ok", (data.updated
        ? "Your existing entry has been updated — anonymously. "
        : "Thank you! Your workplace is now on the map — anonymously. ") + "Redirecting to the dashboard…");
      setTimeout(() => (window.location.href = "index.html"), 1600);
    } else { msg(el, "error", data.error || "Submission failed."); $("submitBtn").disabled = false; }
  } catch (e) { msg(el, "error", "Network error: " + e.message); $("submitBtn").disabled = false; }
});
