// Checks the Champions screenshot reader's species guess without screenshots: for every Pokémon on
// real teams, scores all species from ability + item + four moves the way candidates() in
// src/lib/teamScan.ts does (keep the two in step), and counts how often the best one is right.
// The real reader also compares the sprite and the gender icon, so it does better than this.
//
//   node scripts/check-screenshot-species.mjs <teams.json> [team-scan.json ...] [--format "VGC 2026 - Regulation M-C"]
//
// <teams.json> = [{ team: "<packed team>" }], e.g. vgc-bot/data/teams.json. Several team-scan files
// (e.g. a copy of the old one and public/data/team-scan.json) are compared side by side.
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const fi = args.indexOf('--format')
const format = fi >= 0 ? args.splice(fi, 2)[1] : undefined
const [teamsFile, ...scanFiles] = args
if (!teamsFile) {
  console.error('Usage: node scripts/check-screenshot-species.mjs <teams.json> [team-scan.json ...] [--format "<format>"]')
  process.exit(1)
}
if (!scanFiles.length) scanFiles.push(path.join(ROOT, 'public/data/team-scan.json'))
const json = async (f) => JSON.parse(await readFile(f, 'utf8'))
const id = (s) => (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')

// Same rule as src/lib/legal.ts.
const legalFile = await json(path.join(ROOT, 'public/data/champions-legal.json'))
const set = /Regulation (M-[A-Z])$/.exec(format ?? '')?.[1]
const legal = new Set(legalFile.species)
for (const r of Object.keys(legalFile.added ?? {}).filter((r) => !set || r <= set)) legalFile.added[r].species.forEach((s) => legal.add(s))

const megaFor = new Map((await json(path.join(ROOT, 'src/data/items.json'))).map((i) => [id(i.name), new Set((i.mega ?? []).map(([from]) => id(from)))]))
const teams = await json(teamsFile)

for (const file of scanFiles) {
  const data = await json(file)
  const moveIdx = new Map(data.moves.map((m, i) => [id(m), i]))
  const abilityIdx = new Map(data.abilities.map((a, i) => [id(a), i]))
  const species = data.species.map(([name, abilities, , learn, fullyEvolved, bst]) => ({ sid: id(name), abilities: new Set(abilities), learn: new Set(learn), tie: fullyEvolved * 0.8 + bst / 1000 }))
  let right = 0, total = 0
  const misses = new Map()
  for (const { team } of teams) {
    for (const packed of team.split(']')) {
      const [nickname, speciesName, item, ability, moves = ''] = packed.split('|')
      const truth = id(speciesName || nickname)
      const a = abilityIdx.get(id(ability)) ?? -1
      const ms = moves.split(',').map((m) => moveIdx.get(id(m))).filter((i) => i !== undefined)
      const stone = megaFor.get(id(item)) ?? new Set()
      let best = null
      for (const s of species) {
        let score = 0
        if (a >= 0) score += s.abilities.has(a) ? 4 : -8
        for (const m of ms) score += s.learn.has(m) ? 1.5 : -3
        if (stone.size) score += stone.has(s.sid) ? 12 : -12
        if (legal.size && !legal.has(s.sid)) score -= 3
        score += s.tie
        if (!best || score > best.score) best = { score, sid: s.sid }
      }
      total++
      if (best.sid === truth) right++
      else misses.set(`${truth} -> ${best.sid}`, (misses.get(`${truth} -> ${best.sid}`) ?? 0) + 1)
    }
  }
  const top = [...misses].sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, n]) => `${k} (${n})`).join(', ')
  console.log(`${path.relative(process.cwd(), file)}: ${right}/${total} right. Most missed: ${top}`)
}
