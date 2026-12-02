import type { EventInfo } from '../types'
import type { TeamGrammar } from '../../types'
import { gt, gtOrdinal } from '../../i18n'

/** The small facts under a title: type, date, format, player count. */
export function eventFacts(e: EventInfo) {
  return [e.typeLabel, e.dateLabel, e.formatLabel, e.playersLabel].filter(Boolean)
}

/** 1st, 2nd, 3rd… in the graphics' language. */
export const ordinal = gtOrdinal

/** Card color for a 2-column grid: 1st is gold, the rest alternate blue/red in a checkerboard. */
export const cardColor = (i: number) => (i === 0 ? 'first' : (Math.floor(i / 2) + (i % 2)) % 2 ? 'red' : 'blue')

/** Card color for a single column or row: 1st is gold, then red, blue, red, blue... (cardColor's checkerboard
 *  gives red, red, blue, blue in a line). */
export const lineColor = (i: number) => (i === 0 ? 'first' : i % 2 ? 'red' : 'blue')

/**
 * Class for a Top Cut list that should fill the page: `few` for 4 players or fewer (taller rows, bigger names,
 * team as a 3 x 2 grid), `mid nN` for 5-7 (rows share the height 8 rows would use; shared/brand.css sets --n so a
 * style can write `calc(<height of 8 rows + gaps> - (var(--n) - 1) * gap) / var(--n)`), nothing for 8.
 */
export const fillClass = (players: number) => (players <= 4 ? 'few' : players < 8 ? `mid n${players}` : '')
export const isMid = (players: number) => players > 4 && players < 8

/** Places (and other one-thing names) that end in s but are singular: "Texas wins", "Las Vegas wins". Checked
 *  against the end of the name, so "North Texas", "St. Louis" and "Team Philippines" are covered too. */
const SINGULAR_S = [
  // US states and regions
  'texas', 'kansas', 'arkansas', 'illinois', 'massachusetts',
  // cities
  'dallas', 'las vegas', 'los angeles', 'st louis', 'saint louis', 'memphis', 'columbus', 'indianapolis', 'minneapolis',
  'annapolis', 'new orleans', 'des moines', 'kansas city', 'paris', 'athens', 'buenos aires',
  // countries and regions named in the plural but meaning one place
  'united states', 'philippines', 'netherlands', 'bahamas', 'wales', 'honduras', 'barbados', 'cyprus', 'mauritius',
]

/**
 * Does a team name read as plural, so it takes "win" / "fall" ("DMV Falinks win", "the Carolinas win", "Lakers win")?
 * Singular ("wins" / "falls"): any name not ending in s, short all-caps abbreviations even if they do ("DMV", "TCS"),
 * and the places above. Symbols are ignored ("Alaska+"), and for "A/B" teams the last part counts ("Kansas/Missouri").
 * Can't tell from the name: plural nicknames without an s, like "Heat" or "Jazz" (they get "wins").
 */
export const pluralTeam = (team: string) => {
  const part = team.split('/').pop() ?? ''
  const words = part.replace(/[^\p{L}\p{N}\s.'-]/gu, ' ').replace(/\./g, '').trim().split(/\s+/).filter(Boolean)
  const last = words[words.length - 1] ?? ''
  if (!/s$/i.test(last)) return false
  if (/^[A-Z0-9]{2,5}$/.test(last)) return false // an abbreviation like "DMV" or "TCS"
  const tail = words.join(' ').toLowerCase()
  return !SINGULAR_S.some((place) => tail === place || tail.endsWith(` ${place}`))
}

/**
 * A team's result line: "Wisconsin wins 7–0" / "Texas falls 3–4" for one team, but "DMV Falinks win" /
 * "Carolinas fall" for a name that reads as plural. With `score`, the score follows the verb. `grammar` is the team's own
 * setting on the Team Battle tab: 'auto' uses the rule above, 'singular' / 'plural' override it.
 */
export function teamResult(kind: 'win' | 'fall', team: string, score?: [number | string, number | string], grammar: TeamGrammar = 'auto') {
  const plural = grammar === 'auto' ? pluralTeam(team) : grammar === 'plural'
  if (score) {
    const vars = { team, score1: score[0], score2: score[1] }
    if (kind === 'win') return gt(plural ? 'gfx.teamBattle.winScore' : 'gfx.teamBattle.winsScore', vars)
    return gt(plural ? 'gfx.teamBattle.fallScore' : 'gfx.teamBattle.fallsScore', vars)
  }
  if (kind === 'win') return gt(plural ? 'gfx.teamBattle.winLine' : 'gfx.teamBattle.winsLine', { team })
  return gt(plural ? 'gfx.teamBattle.fallLine' : 'gfx.teamBattle.fallsLine', { team })
}
