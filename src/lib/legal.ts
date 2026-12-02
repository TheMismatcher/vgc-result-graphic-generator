// What's legal in Pokémon Champions for an event's format, from public/data/champions-legal.json:
// everything up to Regulation M-C, plus what each later set adds (`added`). The team list reader
// prefers these Pokémon and items for Champions sets only (other formats: no limits); the screenshot
// reader always does. New regulation set: see CLAUDE.md.

import { asset } from '../brand'

export interface LegalIds {
  reg: string // the newest set included ('base' = up to M-C; '' = list not available)
  species: Set<string> // Showdown ids; empty = list not available (everything counts as legal)
  items: Set<string> // item names, lower case without spaces or punctuation
}
interface LegalFile { species: string[]; items: string[]; added?: Record<string, { species: string[]; items: string[] }> }

let legalFile: Promise<LegalFile | null> | null = null
const loadFile = () => (legalFile ??= fetch(asset('data/champions-legal.json')).then((r) => r.json() as Promise<LegalFile>).catch(() => null))

/** Is this a Pokémon Champions regulation set ("VGC 2026 - Regulation M-D")? */
export const isChampionsFormat = (format: string) => /Regulation M-[A-Z]$/.test(format)

/**
 * A Champions set ("VGC 2026 - Regulation M-C") gets its own list (M-C: no Latias; M-D: Latias,
 * Choice Specs…); any other format (or none) gets the newest list.
 */
export async function loadLegalIds(format?: string): Promise<LegalIds> {
  const d = await loadFile()
  if (!d) return { reg: '', species: new Set(), items: new Set() }
  const set = /Regulation (M-[A-Z])$/.exec(format ?? '')?.[1]
  const sets = Object.keys(d.added ?? {}).filter((r) => !set || r <= set).sort()
  const species = new Set(d.species)
  const items = new Set(d.items)
  for (const r of sets) {
    for (const s of d.added![r].species) species.add(s)
    for (const i of d.added![r].items) items.add(i)
  }
  return { reg: sets[sets.length - 1] ?? 'base', species, items }
}
