// Compares our Champions data with what Showdown's Champions formats allow now (Showdown keeps the
// current regulation set in data/mods/champions). Run after Showdown adds a new set. See CLAUDE.md.
//
//   node scripts/check-legal.mjs
//
// 1. Pokémon: public/data/champions-legal.json (base + every `added` set) vs formats-data.ts (species
//    without isNonstandard).
// 2. Items: the same file vs main items.ts + the Champions changes (items without isNonstandard).
// 3. Moves: every move a Champions Pokémon can learn (learnsets.ts), and every move legal in Champions,
//    must be in public/data/team-scan.json's move list, or neither reader can read it. Fix with
//    `npm run data -- --scan` (after changing which moves scripts/build-data.mjs keeps, if needed).
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SHOWDOWN_RAW, showdownFile, tsEntries, withMod } from './showdown.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const id = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const text = async (file) => (await fetch(`${SHOWDOWN_RAW}/${file}`)).text()
const list = (xs) => xs.join(', ') || 'none'
let problems = 0

const ours = JSON.parse(await readFile(path.join(ROOT, 'public/data/champions-legal.json'), 'utf8'))
const species = new Set(ours.species)
const items = new Set(ours.items)
for (const set of Object.values(ours.added ?? {})) {
  set.species.forEach((s) => species.add(s))
  set.items.forEach((i) => items.add(i))
}
console.log(`Ours: sets base, ${Object.keys(ours.added ?? {}).join(', ') || 'none'}.\n`)

// 1. Pokémon
const formats = await showdownFile('data/mods/champions/formats-data.ts')
const sdSpecies = Object.entries(formats).filter(([, v]) => !v.isNonstandard).map(([k]) => k)
const missingSpecies = sdSpecies.filter((s) => !species.has(s))
problems += missingSpecies.length
console.log(`Pokémon: Showdown ${sdSpecies.length}, ours ${species.size}.`)
console.log(`  Legal on Showdown, missing from ours (add to the new set's \`added\`): ${list(missingSpecies)}`)
console.log(`  Only in ours (cosmetic forms are fine; anything else may not be out yet on Showdown): ${list([...species].filter((s) => !(s in formats) || formats[s].isNonstandard))}\n`)

// 2. Items
const sdItemData = withMod(tsEntries(await text('data/items.ts')), tsEntries(await text('data/mods/champions/items.ts')))
const sdItems = Object.entries(sdItemData).filter(([, e]) => e.name && !e.isNonstandard).map(([k]) => k)
const missingItems = sdItems.filter((i) => !items.has(i))
const extraItems = [...items].filter((i) => !sdItems.includes(i))
problems += missingItems.length + extraItems.length
console.log(`Items: Showdown ${sdItems.length}, ours ${items.size}.`)
console.log(`  Legal on Showdown, missing from ours: ${list(missingItems)}`)
console.log(`  Only in ours (check: banned, or misspelled id?): ${list(extraItems)}\n`)

// 3. Moves
const scan = JSON.parse(await readFile(path.join(ROOT, 'public/data/team-scan.json'), 'utf8'))
const readable = new Set(scan.moves.map(id))
const learnsets = await showdownFile('data/mods/champions/learnsets.ts')
const inPools = [...new Set(Object.values(learnsets).flatMap((e) => Object.keys(e.learnset ?? {})))]
const sdMoveData = withMod(tsEntries(await text('data/moves.ts')), tsEntries(await text('data/mods/champions/moves.ts')))
const sdMoves = Object.entries(sdMoveData).filter(([, e]) => e.name && !e.isNonstandard).map(([k]) => k)
const unreadable = [...new Set([...inPools, ...sdMoves])].filter((m) => !readable.has(m))
problems += unreadable.length
console.log(`Moves: ${sdMoves.length} legal in Champions, ${inPools.length} in Champions move pools (${Object.keys(learnsets).length} Pokémon); team-scan.json knows ${readable.size}.`)
console.log(`  Legal or learnable in Champions but missing from team-scan.json: ${list(unreadable)}`)
const newMoves = Object.entries(tsEntries(await text('data/mods/champions/moves.ts'))).filter(([, e]) => e.inherit !== 'true').map(([k]) => k)
console.log(`  Champions-only moves (not in the main games): ${list(newMoves)}\n`)

console.log(problems ? `${problems} thing(s) to fix.` : 'All in step with Showdown.')
