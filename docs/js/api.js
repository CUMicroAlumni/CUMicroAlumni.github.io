// Shared API client for the Google Apps Script backend.
// If no backend URL is configured, it falls back to DEMO mode using
// window.SAMPLE_DATA so the whole app is viewable and interactive locally.
window.API = (function () {
  const URL = (window.APP_CONFIG && window.APP_CONFIG.API_URL) || "";
  function isConfigured() { return URL && URL.indexOf("PASTE_YOUR") === -1; }
  function isDemo() { return !isConfigured(); }

  // --- Live backend (JSONP for reads, simple POST for writes) ---
  function getJSONP(params) {
    return new Promise(function (resolve, reject) {
      const cb = "cb_" + Math.random().toString(36).slice(2);
      const timer = setTimeout(function () { cleanup(); reject(new Error("Request timed out.")); }, 15000);
      function cleanup() {
        clearTimeout(timer);
        delete window[cb];
        if (script.parentNode) script.parentNode.removeChild(script);
      }
      window[cb] = function (data) { cleanup(); resolve(data); };
      const qs = Object.keys(params).map(function (k) {
        return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]);
      }).join("&");
      const script = document.createElement("script");
      script.src = URL + "?" + qs + "&callback=" + cb;
      script.onerror = function () { cleanup(); reject(new Error("Network error contacting the server.")); };
      document.body.appendChild(script);
    });
  }
  function post(payload) {
    return fetch(URL, { method: "POST", body: JSON.stringify(payload) }).then(function (r) { return r.json(); });
  }

  // --- Demo helpers ---
  function norm(s) { return String(s || "").replace(/\s+/g, " ").trim().toLowerCase(); }
  function demoVerify(name) {
    var ok = (window.DEMO_NAMES || []).some(function (n) { return norm(n) === norm(name); });
    return ok
      ? { ok: true }
      : { ok: false, error: "Demo mode: try one of the sample names (e.g. Somchai Jaidee). With the backend connected, this checks the private registry." };
  }
  function demoSubmit(p) {
    var entry = {
      companyName: p.companyName, position: p.position, sector: p.sector,
      city: p.city, province: p.province, country: p.country || "Thailand",
      lat: Number(p.lat), lng: Number(p.lng), gradYearBucket: p.gradYearBucket, note: p.note
    };
    // Mirror the backend: one entry per name — a repeat submission replaces it.
    window.__demoByName = window.__demoByName || {};
    var key = norm(p.name);
    if (window.__demoByName[key] != null) {
      window.SAMPLE_DATA[window.__demoByName[key]] = entry;
      return { ok: true, updated: true };
    }
    window.SAMPLE_DATA.push(entry);
    window.__demoByName[key] = window.SAMPLE_DATA.length - 1;
    return { ok: true, updated: false };
  }

  return {
    isConfigured: isConfigured,
    isDemo: isDemo,
    workplaces: function () {
      return isDemo()
        ? Promise.resolve({ workplaces: COMPUTE.computeWorkplaces(window.SAMPLE_DATA || []) })
        : getJSONP({ action: "workplaces" });
    },
    stats: function () {
      return isDemo()
        ? Promise.resolve(COMPUTE.computeStats(window.SAMPLE_DATA || []))
        : getJSONP({ action: "stats" });
    },
    verify: function (name) {
      return isDemo() ? Promise.resolve(demoVerify(name)) : post({ action: "verify", name: name });
    },
    submit: function (payload) {
      if (isDemo()) return Promise.resolve(demoSubmit(payload));
      payload.action = "submit";
      return post(payload);
    }
  };
})();
