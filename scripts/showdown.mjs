// Reading Pokémon Showdown's own data files (TypeScript source on GitHub; plain data only).
export const SHOWDOWN_RAW = 'https://raw.githubusercontent.com/smogon/pokemon-showdown/master'

/** A Showdown data file (`export const X: Type = { ... };`) as an object. */
export function tsTable(src) {
  const body = src.slice(src.indexOf('= {') + 2, src.lastIndexOf('}') + 1)
  const json = body
    .replace(/(^|[^:"])\/\/[^\n"]*$/gm, '$1') // comments
    .replace(/([{,\s])([A-Za-z0-9_$]+):/g, '$1"$2":') // quote keys
    .replace(/,(\s*[}\]])/g, '$1') // trailing commas
  return JSON.parse(json)
}

/** e.g. showdownFile('data/mods/champions/learnsets.ts') */
export async function showdownFile(file) {
  const res = await fetch(`${SHOWDOWN_RAW}/${file}`)
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`)
  return tsTable(await res.text())
}

/**
 * The plain fields of each entry in a Showdown data file that also has code in it (moves.ts,
 * items.ts…): { id: { name: 'Choice Specs', isNonstandard: 'Past', inherit: 'true', … } }. Reads
 * the text only (Showdown indents with tabs: entries at one tab, their fields at two).
 */
export function tsEntries(src) {
  const out = {}
  let cur = null
  for (const line of src.split('\n')) {
    const entry = /^\t(?:"([^"]+)"|([A-Za-z0-9_$]+)): \{/.exec(line)
    if (entry) { cur = out[entry[1] ?? entry[2]] = {}; continue }
    const field = cur && /^\t\t([A-Za-z0-9_$]+): ("(?:[^"\\]|\\.)*"|-?[\d.]+|true|false|null),?\s*(?:\/\/.*)?$/.exec(line)
    if (field) cur[field[1]] = field[2].startsWith('"') || field[2] === 'null' ? JSON.parse(field[2]) : field[2]
  }
  return out
}

/** Main data merged with a mod's changes (a mod entry without `inherit` replaces the main one). */
export function withMod(main, mod) {
  const out = { ...main }
  for (const [id, e] of Object.entries(mod)) out[id] = e.inherit === 'true' ? { ...main[id], ...e } : e
  return out
}
