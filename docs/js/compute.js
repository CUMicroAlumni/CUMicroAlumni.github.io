// Aggregation used in DEMO mode (mirrors the Apps Script backend logic so the
// dashboard and map look identical whether data comes from sample-data or the Sheet).
window.COMPUTE = (function () {
  function r4(n) { return Math.round(Number(n) * 1e4) / 1e4; }

  function computeWorkplaces(entries) {
    var locs = {};
    entries.forEach(function (e) {
      var lat = Number(e.lat), lng = Number(e.lng);
      var lkey = r4(lat) + "|" + r4(lng);
      var loc = locs[lkey];
      if (!loc) {
        loc = locs[lkey] = {
          lat: lat, lng: lng, city: e.city, province: e.province, country: e.country || "Thailand",
          alumniCount: 0, companies: {}
        };
      }
      loc.alumniCount++;
      var c = loc.companies[e.companyName];
      if (!c) { c = loc.companies[e.companyName] = { companyName: e.companyName, sector: e.sector, alumniCount: 0, positions: {}, yearBuckets: {}, notes: [] }; }
      c.alumniCount++;
      var p = e.position || "Other";
      c.positions[p] = (c.positions[p] || 0) + 1;
      if (e.gradYearBucket) c.yearBuckets[e.gradYearBucket] = true;
      if (e.note) c.notes.push(e.note);
    });
    return Object.keys(locs).map(function (k) {
      var loc = locs[k], companies = [];
      Object.keys(loc.companies).forEach(function (cn) {
        var c = loc.companies[cn];
        c.yearBuckets = Object.keys(c.yearBuckets).sort();
        companies.push(c);
      });
      companies.sort(function (a, b) { return b.alumniCount - a.alumniCount || (a.companyName.toLowerCase() < b.companyName.toLowerCase() ? -1 : 1); });
      loc.companies = companies;
      loc.companyCount = companies.length;
      return loc;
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
