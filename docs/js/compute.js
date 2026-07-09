// Aggregation used in DEMO mode (mirrors the Apps Script backend logic so the
// dashboard and map look identical whether data comes from sample-data or the Sheet).
window.COMPUTE = (function () {
  function r4(n) { return Math.round(Number(n) * 1e4) / 1e4; }

  function computeWorkplaces(entries) {
    var groups = {};
    entries.forEach(function (e) {
      var key = e.companyName + "|" + r4(e.lat) + "|" + r4(e.lng);
      var g = groups[key];
      if (!g) {
        g = groups[key] = {
          companyName: e.companyName, sector: e.sector,
          city: e.city, province: e.province, country: e.country || "Thailand",
          lat: Number(e.lat), lng: Number(e.lng),
          alumniCount: 0, positions: {}, yearBuckets: {}, notes: []
        };
      }
      g.alumniCount++;
      var p = e.position || "Other";
      g.positions[p] = (g.positions[p] || 0) + 1;
      if (e.gradYearBucket) g.yearBuckets[e.gradYearBucket] = true;
      if (e.note) g.notes.push(e.note);
    });
    return Object.keys(groups).map(function (k) {
      var g = groups[k];
      g.yearBuckets = Object.keys(g.yearBuckets).sort();
      return g;
    }).sort(function (a, b) {
      return a.companyName.toLowerCase() < b.companyName.toLowerCase() ? -1 : 1;
    });
  }

  function tally(entries, field) {
    var m = {}, total = entries.length;
    entries.forEach(function (e) {
      var v = e[field] || "Unknown";
      m[v] = (m[v] || 0) + 1;
    });
    return Object.keys(m).map(function (k) {
      return { label: k, count: m[k], pct: total ? (m[k] / total) * 100 : 0 };
    }).sort(function (a, b) { return b.count - a.count; });
  }

  function computeStats(entries) {
    var companies = {}, provinces = {}, cities = {};
    entries.forEach(function (e) {
      companies[e.companyName] = 1;
      provinces[e.province || "Unknown"] = 1;
      if (e.city) cities[e.city] = 1;
    });
    return {
      total: entries.length,
      companies: Object.keys(companies).length,
      provinces: Object.keys(provinces).length,
      cities: Object.keys(cities).length,
      byPosition: tally(entries, "position"),
      byProvince: tally(entries, "province"),
      byCity: tally(entries, "city")
    };
  }

  return { computeWorkplaces: computeWorkplaces, computeStats: computeStats };
})();
