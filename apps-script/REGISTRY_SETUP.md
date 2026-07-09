# Setting up the private registry (Google Sheet)

The alumni registry is the list of people allowed to submit. It must stay
**private** — it lives in a Google Sheet that only you (and anyone you
explicitly share it with) can open. It is **never** committed to GitHub and
**never** sent to the browser.

## 1. Create the Sheet

1. Go to <https://sheets.google.com> and create a new spreadsheet.
   Name it e.g. *Microbiology Alumni — Registry (PRIVATE)*.
2. Rename the first tab to exactly `Registry` (bottom-left tab).
3. In column **A**, put one eligible full name per row. Row 1 may be a header
   (`Name`) — the script skips a header called `Name` or `Eligible Names`.

Example:

| A (Name)          |
|-------------------|
| Somchai Jaidee    |
| Nutcha Wongsawat  |
| Anan Prasert      |
| Maria Santos      |

Matching is case- and spacing-insensitive (`  somchai   JAIDEE ` matches
`Somchai Jaidee`) but otherwise exact.

## 2. Keep it private

- Do **not** click Share → "Anyone with the link".
- The Apps Script (bound to this sheet) runs *as you*, so it can read the
  registry even though the public can't. Visitors only ever receive aggregated
  workplace data.

## 3. The `Workplaces` tab is created automatically

The first time someone submits (or the map is first loaded), the script adds a
`Workplaces` tab and writes rows there. Those rows contain **no names** — only
company, sector, role, location, coarse graduation range, and a note. You can
open this tab any time to moderate entries (delete a row to remove it from the
map).

## Updating the registry later

Just add or remove names in column A. No re-deploy needed — the script reads the
sheet live on every request.
