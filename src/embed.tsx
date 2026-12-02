// /graphics/embed.html#<data>: one graphic, drawn from replay links passed in the URL hash, with Download / Copy.
// Other mismatched.gg pages (the USPA page) open it in a pop-up. Nothing is saved: it never touches the
// generator's stored state.
//
// The hash is base64url JSON, one of:
//   { kind: 'teamBattle', style?, league, week, teams: [{ name, record? }, { name, record? }],
//     sets: [{ link?, names?: [a, b], score?: [a, b] }] }   -- a set with no replay is drawn from names + score   -- logo: a picture URL on this site (e.g. 'brand/logo.png') or a data URL          -- team A is "your team" (left); Win / Loss follows the score
//   { kind: 'match', style?, links: string[], round?, event?, score?: [a, b] }   -- one set (Replay tab); score
//     (left player's wins first) puts that player on the left
// style: the style name in the picker, default 'Comic Book'.

import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import type { Player, TeamBattle, TeamGrammar, TeamSet } from './types'
import type { MatchTemplate, TeamBattleTemplate } from './templates/types'
import { MATCH_TEMPLATES, TEAM_BATTLE_TEMPLATES } from './templates/registry'
import { BrandContext, DMV_BRAND, brandVars } from './brand'
import { eventInfo } from './lib/event'
import { initialState, newPlayer, newTeamSet } from './lib/state'
import { fetchReplay, findSetGames, replayId, summarize, type ReplayGame } from './lib/replay'
import { loadSet, teamBattleData, teamScore } from './lib/teamBattle'
import { copyPng, downloadPng, slugify } from './lib/exportImage'
import { t } from './i18n'
import { FORMATS } from './data/options'

type TeamBattleIn = { kind: 'teamBattle'; style?: string; league?: string; week?: string; teams: { name: string; record?: string; logo?: string; grammar?: TeamGrammar }[]; sets: { link?: string; names?: [string, string]; score?: [number, number] }[] }
type MatchIn = { kind: 'match'; style?: string; links: string[]; round?: string; event?: string; score?: [number, number] }
type Input = TeamBattleIn | MatchIn

/** The picture URL if it loads, else ''. */
function loadsOk(src: string): Promise<string> {
  if (!src) return Promise.resolve('')
  return new Promise((done) => {
    const img = new Image()
    img.onload = () => done(src)
    img.onerror = () => done('')
    img.src = src
  })
}

function readHash(): Input | null {
  try {
    const b64 = location.hash.slice(1).replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

const tournament = initialState().tournament
/** ?inline: drawn into another page (no padding, fills the frame); otherwise the pop-up layout. */
const INLINE = new URLSearchParams(location.search).has('inline')
if (INLINE) document.documentElement.style.background = 'transparent'

/** The regulation a replay was played in, from its Showdown format id (in the link: gen9vgc2026regfbo3-123…). */
function tournamentFor(link: string) {
  const m = /reg([a-z]{1,2})(?:bo\d)?-/i.exec(link)
  if (!m) return tournament
  const want = m[1].toLowerCase()
  const f = FORMATS.find((x) => {
    const r = /Regulation ([A-Z])(?:-([A-Z]))?$/.exec(x.name)
    return r && (r[1] + (r[2] ?? '')).toLowerCase() === want
  })
  return f ? { ...tournament, format: f.name } : tournament
}

type Ready =
  | { kind: 'teamBattle'; template: TeamBattleTemplate; battle: TeamBattle; filename: string; tournament: typeof tournament }
  | { kind: 'match'; template: MatchTemplate; data: Parameters<MatchTemplate['Component']>[0]['data']; filename: string }

async function build(input: Input): Promise<Ready> {
  const style = input.style || 'Comic Book'
  if (input.kind === 'teamBattle') {
    // All sets load at once. The caller's score says which side each player is on (team A's wins first),
    // so the replay's own player order doesn't matter; a replay that won't load is left out.
    const loaded = await Promise.all(input.sets.map(async (s) => {
      // No replay: the set still counts, drawn from the names and score the caller gives (no team).
      const fromScore = (): TeamSet | null => {
        if (!s.score) return null
        const blank = newTeamSet()
        const [a, b] = s.score
        return { ...blank, players: [0, 1].map((i) => ({ ...blank.players[i], name: s.names?.[i] ?? '' })) as TeamSet['players'], score: [a, b], winner: a === b ? null : a > b ? 0 : 1 }
      }
      if (!s.link || !replayId(s.link)) return fromScore()
      try {
        let { set } = await loadSet(newTeamSet() as TeamSet, s.link, [], [])
        if (s.score) {
          // Put the players on the caller's sides, then use the caller's score: the link may not be the set's
          // last game, so the replay alone can show an unfinished set.
          const flip = set.score[0] !== s.score[0] && set.score[0] === s.score[1]
          const players = flip ? [set.players[1], set.players[0]] as TeamSet['players'] : set.players
          const [x, y] = s.score
          set = { ...set, players, score: [x, y], winner: x === y ? null : x > y ? 0 : 1 }
        }
        return set
      } catch {
        return fromScore()
      }
    }))
    // Team logos: used only if the picture actually loads, so a team without one keeps its letter circle.
    const logos = await Promise.all([0, 1].map((i) => loadsOk(input.teams[i]?.logo ?? '')))
    const battle: TeamBattle = {
      league: input.league ?? '',
      week: input.week ?? '',
      teams: [0, 1].map((i) => ({ name: input.teams[i]?.name ?? '', logo: logos[i], record: input.teams[i]?.record ?? '', grammar: input.teams[i]?.grammar ?? 'auto' })) as TeamBattle['teams'],
      sets: loaded.filter((s): s is TeamSet => s !== null),
    }
    const [a, b] = teamScore(battle)
    const result = a === b ? 'neutral' : a > b ? 'win' : 'loss'
    const options = TEAM_BATTLE_TEMPLATES.filter((x) => x.style === style || x.variantOf === style)
    const template = options.find((x) => x.look?.result === result) ?? options[0] ?? TEAM_BATTLE_TEMPLATES[0]
    return { kind: 'teamBattle', template, battle, tournament: tournamentFor(input.sets[0]?.link ?? ''), filename: `${slugify(`${battle.league} ${battle.week} ${battle.teams[0].name} vs ${battle.teams[1].name}`)}.png` }
  }
  const ids = [...new Set(input.links.map(replayId).filter((id): id is string => Boolean(id)))]
  let games: ReplayGame[] = await Promise.all(ids.map(fetchReplay))
  if (ids.length === 1 && games[0].setId) games = await findSetGames(games[0])
  games.sort((x, y) => (x.game ?? 0) - (y.game ?? 0))
  const sum = summarize(games)
  // The caller's score says who goes on the left (their player); the replay's own order may be the other way.
  const flip = !!input.score && sum.score[0] !== input.score[0] && sum.score[0] === input.score[1]
  const order = flip ? [1, 0] : [0, 1]
  const players = order.map((i) => ({ ...newPlayer(), name: sum.names[i], team: sum.teams[i] })) as [Player, Player]
  const score: [number, number] = [sum.score[order[0]] || 0, sum.score[order[1]] || 0]
  const winner = sum.winner === null ? null : flip ? (sum.winner === 0 ? 1 : 0) : sum.winner
  const template = MATCH_TEMPLATES.find((x) => x.style === style && !x.variantOf) ?? MATCH_TEMPLATES.find((x) => x.style === style) ?? MATCH_TEMPLATES[0]
  const event = eventInfo({ ...tournamentFor(input.links[0] ?? ''), name: input.event ?? tournament.name })
  return {
    kind: 'match',
    template,
    data: { ...event, players, score, winner, round: input.round ?? '', bestOf: sum.bestOf, gamesPlayed: sum.gamesPlayed },
    filename: `${slugify(`${players[0].name} vs ${players[1].name}`)}.png`,
  }
}

function Embed() {
  const [ready, setReady] = useState<Ready | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const node = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)

  useEffect(() => {
    const input = readHash()
    if (!input) return setError('?')
    build(input).then(setReady, (e) => setError(e instanceof Error ? e.message : String(e)))
  }, [])

  const tpl = ready?.template
  useEffect(() => {
    if (!tpl || !box.current) return
    const el = box.current
    const fit = () => setScale(INLINE ? el.clientWidth / tpl.width : Math.min(el.clientWidth / tpl.width, (window.innerHeight - 76) / tpl.height, 1))
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    fit()
    return () => ro.disconnect()
  }, [tpl])

  if (error) return <p className="p-6 text-center text-sm font-semibold text-red-700">{error}</p>
  if (!ready || !tpl) return <p className={`p-6 text-center text-sm font-semibold ${INLINE ? 'text-white' : 'text-slate-600'}`}>{t('ui.teamBattle.loadingSets')}</p>

  const save = () => node.current && downloadPng(node.current, tpl.width, tpl.height, ready.filename)
  const copy = async () => {
    if (!node.current) return
    try { await copyPng(node.current, tpl.width, tpl.height); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch (e) { setError(e instanceof Error ? e.message : String(e)) }
  }

  // ?inline: the graphic fills the frame edge to edge (the host page sizes the frame to the graphic's shape),
  // with a strip of Download / Copy buttons 44px tall under it (the host page leaves room for it).
  if (INLINE)
    return (
      <div ref={box} className="w-full overflow-hidden">
        <div style={{ width: tpl.width * scale, height: tpl.height * scale }} className="overflow-hidden">
          <div ref={node} style={{ ...brandVars(DMV_BRAND), width: tpl.width, height: tpl.height, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            {ready.kind === 'teamBattle'
              ? <ready.template.Component data={teamBattleData(ready.battle, eventInfo(ready.tournament).format)} />
              : <ready.template.Component data={ready.data} />}
          </div>
        </div>
        <div className="flex h-11 items-center justify-end gap-1.5 px-1">
          <button className="rounded-full border-2 border-black bg-white px-2.5 py-1 text-xs font-extrabold text-black shadow" onClick={save}>{t('ui.preview.downloadPng')}</button>
          <button className="rounded-full border-2 border-black bg-yellow-300 px-2.5 py-1 text-xs font-extrabold text-black shadow" onClick={copy}>{copied ? t('ui.preview.copied') : t('ui.preview.copyImage')}</button>
        </div>
      </div>
    )

  return (
    <div className="flex min-h-screen flex-col items-center gap-3 p-3">
      <div ref={box} className="w-full">
        <div style={{ width: tpl.width * scale, height: tpl.height * scale }} className="mx-auto overflow-hidden rounded-lg shadow-lg">
          <div ref={node} style={{ ...brandVars(DMV_BRAND), width: tpl.width, height: tpl.height, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            {ready.kind === 'teamBattle'
              ? <ready.template.Component data={teamBattleData(ready.battle, eventInfo(ready.tournament).format)} />
              : <ready.template.Component data={ready.data} />}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <button className="rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white" onClick={save}>{t('ui.preview.downloadPng')}</button>
        <button className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900 shadow" onClick={copy}>{copied ? t('ui.preview.copied') : t('ui.preview.copyImage')}</button>
      </div>
    </div>
  )
}

// A new hash is a new graphic (the pop-up reuses one frame).
window.addEventListener('hashchange', () => location.reload())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrandContext.Provider value={DMV_BRAND}>
      <Embed />
    </BrandContext.Provider>
  </StrictMode>,
)
