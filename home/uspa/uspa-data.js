// Reads the "USPA site data" sheet (kept in sync with the USPA master sheet by its Apps Script,
// see apps-script/). Every tab is plain text with a header row, so Google's CSV query returns it as-is.

export const SITE_SHEET = '1zZoVnSkDJ41REfdfNWmtEKMLRxH3vA5717wrdwKAHdU'

export function parseCsv(text) {
  const rows = []
  let row = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++ } else q = false }
      else cell += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = '' }
    else if (ch !== '\r') cell += ch
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows
}

async function tab(name, query) {
  const url = `https://docs.google.com/spreadsheets/d/${SITE_SHEET}/gviz/tq?tqx=out:csv&headers=1`
    + `&sheet=${encodeURIComponent(name)}` + (query ? `&tq=${encodeURIComponent(query)}` : '') + `&t=${Date.now()}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${name}: ${res.status}`)
  const [head = [], ...rows] = parseCsv(await res.text())
  return rows.map(r => Object.fromEntries(head.filter(Boolean).map((h, i) => [h, r[i] ?? ''])))
}

const q = s => `'${String(s).replace(/'/g, "\\'")}'`

/** Everything the USPA page needs for one team. */
export async function loadTeam(team) {
  const [sets, matches, standings, roster, info] = await Promise.all([
    tab('Sets', `select * where E = ${q(team)} or J = ${q(team)}`),
    tab('Matches', `select * where E = ${q(team)} or H = ${q(team)}`),
    tab('Standings'),
    tab('Rosters', `select * where B = ${q(team)}`),
    tab('Info'),
  ])
  const division = (standings.find(s => s.Team === team) || {}).Division
  return {
    sets, matches, roster,
    info: Object.fromEntries(info.map(r => [r.Setting, r.Value])),
    standings: standings.filter(s => s.Division === division),
    division,
  }
}
