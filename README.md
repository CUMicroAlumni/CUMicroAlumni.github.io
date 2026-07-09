# CU Microbiology Alumni Map

A confidential dashboard where **former students** of the Department of
Microbiology record *where they work* and *what role they hold*, and **current
students** browse an anonymous overview — a summary dashboard, a map, and
per-employer detail — without any alumnus's identity ever being revealed.

Hosted free on **GitHub Pages**, with the private alumni registry kept in a
**private Google Sheet** that no visitor can access.

```
┌─────────────────────┐        JSONP (read)         ┌──────────────────────────┐
│  GitHub Pages        │  ───────────────────────▶  │  Google Apps Script       │
│  (static frontend)   │  ◀───────────────────────  │  Web App  (runs as you)   │
│  Dashboard · Map     │        POST (verify/submit) │                           │
│  Add my workplace    │                             │   ├─ Registry  (PRIVATE)  │
└─────────────────────┘                              │   └─ Workplaces (public)  │
        public                                       └──────────────────────────┘
                                                          private Google Sheet
```

## What's on the site

- **Dashboard** (`index.html`) — KPI tiles (alumni, employers, provinces, top
  role) plus **% of alumni by position** (bar chart) and **% by province**
  (donut).
- **Map** (`map.html`) — every employer as a marker; click for sector, roles,
  location, and notes.
- **Add my workplace** (`submit.html`) — name verification, then a form asking
  **position** (dropdown + "Other, specify") and **address** (province / city /
  country) and the map pin.

## Preview / demo mode

Until you paste a backend URL into `docs/js/config.js`, the site runs on the
**sample data** in `docs/js/sample-data.js` (12 alumni across Bangkok & Chiang
Mai). Everything is viewable and the form is interactive (try the name
*Somchai Jaidee*). A yellow "Preview mode" banner shows while it's not live.

## Why the GitHub Pages + Google split?

GitHub Pages is **static** — it can't run code and every file it serves is
public, so it can neither keep a name list secret nor accept submissions. The
Apps Script Web App is the private, server-side piece:

- The **registry of eligible names** lives in a private Google Sheet — never in
  the repo, never sent to the browser.
- **Verification runs server-side**; the browser only learns yes/no.
- Submissions are written to a `Workplaces` tab **with no name attached**.
- The dashboard and map read only **aggregated, identity-free** data.

## Deploy — one time, ~15 minutes

### 1. Create the private registry
Follow [`apps-script/REGISTRY_SETUP.md`](apps-script/REGISTRY_SETUP.md): a Google
Sheet with a `Registry` tab and eligible names in column A. Keep it private.

### 2. Add the backend script
1. In that Sheet: **Extensions → Apps Script**.
2. Paste all of [`apps-script/Code.gs`](apps-script/Code.gs), **Save**.
3. **Deploy → New deployment → Web app** — *Execute as:* **Me**, *Who has
   access:* **Anyone** → **Deploy**, authorize.
4. Copy the **Web app URL** (ends in `/exec`).
   Re-deploy a new version whenever you edit `Code.gs`.

### 3. Connect the frontend
Paste the URL into [`docs/js/config.js`](docs/js/config.js):
```js
window.APP_CONFIG = { API_URL: "https://script.google.com/macros/s/AKfy...../exec" };
```

### 4. Publish on GitHub Pages
Push this folder to a repo (it can be **public** — it holds no alumni names),
then **Settings → Pages → Deploy from a branch → `main` / `/docs`**. Live at
`https://<username>.github.io/<repo>/` within a minute.

## Local preview
```bash
cd docs && python3 -m http.server 8000   # open http://localhost:8000
```

## Privacy summary

| Requirement | How it's met |
|---|---|
| Show *where* + *what role*, never *who* | `Workplaces` rows have no name/email/exact date. |
| Must match the database to submit | Server-side check against the private `Registry` sheet. |
| Registry private / inaccessible | Private Google Sheet; no endpoint returns it; never in the repo. |
| Can't re-identify individuals | Dashboard shows only aggregates; map groups entries by company. |
| Summary dashboard | % by position and % by province, computed from the data. |
| No duplicate/inflated counts | One entry per alumnus: a repeat submission **updates** their existing row, matched via a salted one-way hash of the name kept in a hidden column of the private Sheet (the plaintext name is never stored and the hash is never returned by the API). |

## Branding
The header uses [`docs/assets/logo.svg`](docs/assets/logo.svg), a minimal mark in
the 50th-anniversary logo colors (pink / yellow / green / navy). To use the
official artwork, drop it in as `docs/assets/logo.svg` (or `.png` and update the
`<img src>` in the three HTML files).

## Files
```
docs/                     ← GitHub Pages serves this folder
  index.html              Dashboard (KPIs + charts)
  map.html                Map
  submit.html             Verify + position/address form
  assets/logo.svg         logo mark (swap for official artwork)
  js/config.js            ⚙️  paste your Apps Script URL here
  js/sample-data.js       demo data (Bangkok + Chiang Mai)
  js/compute.js           demo-mode aggregation (mirrors backend)
  js/api.js               API client (+ demo fallback)
  js/dashboard.js         KPI tiles, position bars, province donut
  js/map.js               aggregated markers
  js/submit.js            verify → position/address → pin → submit
  css/style.css           modern minimal theme (logo palette)
apps-script/
  Code.gs                 backend — paste into Apps Script
  REGISTRY_SETUP.md       building the private registry sheet
```

## Hardening for real-world use
- Verification proves *knowledge of a registered name*; for stronger assurance
  put the submit page behind **university SSO**.
- Add **k-anonymity suppression** (hide employers/roles with fewer than *k*
  alumni) if the graduate pool is small.
- Moderate via the `Workplaces` tab — delete a row to remove it from the site.
```
