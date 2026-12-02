// Builds public/data/usage.json, the team list reader's "how popular is this Pokémon / item" prior,
// from real teams in Showdown's packed format.
//
//   node scripts/build-usage.mjs <teams.json> "<about the teams>"
//
// <teams.json> = [{ team: "<packed team>" }, ...], e.g. vgc-bot's `npm run harvest -- 300`
// (vgc-bot/data/teams.json; set FORMAT in vgc-bot/src/harvest-teams.ts to the current regulation
// set's Bo3 ladder first, e.g. gen9championsvgc2026regmdbo3).
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const [file, about] = process.argv.slice(2)
if (!file) {
  console.error('Usage: node scripts/build-usage.mjs <teams.json> "<about the teams>"')
  process.exit(1)
}
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const id = (s) => (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
const teams = JSON.parse(await readFile(file, 'utf8'))
const species = {}, items = {}, held = {}
for (const { team } of teams) {
  for (const set of team.split(']')) {
    const [nickname, speciesName, item] = set.split('|')
    const sp = id(speciesName || nickname)
    if (!sp) continue
    const it = id(item)
    species[sp] = (species[sp] ?? 0) + 1
    items[it] = (items[it] ?? 0) + 1
    held[sp] ??= {}
    held[sp][it] = (held[sp][it] ?? 0) + 1
  }
}
const byCount = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]))
const out = {
  _about: about ?? `How many of ${teams.length} Pokémon Champions teams use each Pokémon / item, and which items each Pokémon held, by Showdown id. A soft prior for the team list reader: a rough read that fits a popular Pokémon or item about as well as a rare one goes to the popular one. Refresh when the metagame changes.`,
  teams: teams.length,
  species: byCount(species),
  items: byCount(items),
  held: Object.fromEntries(Object.entries(held).map(([k, v]) => [k, byCount(v)])),
}
await writeFile(path.join(ROOT, 'public/data/usage.json'), JSON.stringify(out))
console.log(`usage.json: ${teams.length} teams, ${Object.keys(species).length} Pokémon, ${Object.keys(items).length} items.`)
