// Johto Poster: Sean Manges's Johto travel posters (instagram.com/seanmangesart), used with his permission.
// The layout is his black Tin Tower poster's: a coloured side bar with the title stacked one letter at a time (his
// ジョウト地方), the art window beside it, and along the bottom a square icon box (our logo, his Ho-Oh feather) next to
// the title bar (his "THE TIN TOWER" with "—— JOHTO ——" between two rules). Two versions (Version switch): the Tin
// Tower poster in its gold, or the Whirl Islands poster in the ice blue of its card frame.
// Art: scripts/johto-poster/build.py cuts it out of his largest posted files (Whirl Islands from Reddit, Tin Tower from DeviantArt), 1400px wide.
// The pieces: parts.tsx. Layouts: here (Top Cut, Champion), photos.tsx, bracket.tsx, wide.tsx; other tabs: side.tsx.
import type { StandingsData, StandingsTemplate } from '../types'
import { Facts } from '../shared/Facts'
import { CpBadge, FitText, MonSprite } from '../shared/parts'
import { ordinal } from '../shared/format'
import { gt } from '../../i18n'
import { Art, CREDIT, Frame, INSET, TIN_TOWER_POSTER, WHIRL_POSTER, posterId, posterName, subOf, type Poster } from './parts'

export { TIN_TOWER_POSTER, WHIRL_POSTER }

/** The facts under the tournament name in the title bar. */
export const TitleFacts = ({ data, width = 560 }: { data: StandingsData; width?: number }) => <Facts data={data} className="jp-facts" sep="  ·  " split fit={{ max: 20, min: 11, width }} />

/** The Champion layouts' event line on the black up top: the tournament name left, the facts right. */
export function EventLine({ data }: { data: StandingsData }) {
  return (
    <>
      <FitText className="jp-event-name" text={data.tournament.name || gt('gfx.common.tournament')} max={34} width={520} min={14} weight={900} italic={false} />
      <div className="jp-event-side">
        <Facts data={data} className="jp-event-facts" sep="  ·  " split fit={{ max: 17, min: 10, width: 440 }} />
      </div>
    </>
  )
}

/** The Champion layouts' title bar: the winner's name, record · handle between the rules, CP in the corner. */
export function championFoot(data: StandingsData) {
  const w = data.players[0]
  const sub = subOf(w)
  return {
    title: w?.name || gt('gfx.common.player'),
    sub: sub ? <FitText className="jp-facts" text={sub} max={24} width={520} min={12} weight={800} italic={false} /> : null,
    cp: data.cp ? <CpBadge points={data.cp(1)} className="jp-cp jp-title-cp" /> : undefined,
  }
}

const makeTopCut = (poster: Poster): StandingsTemplate => ({
  id: posterId(poster, ''),
  name: posterName('Top Cut', poster),
  description: CREDIT,
  kind: 'standings',
  width: 1080,
  height: 1350,
  maxPlayers: 8,
  Component: ({ data }) => {
    const n = data.players.length
    const few = n <= 4
    // The art fills the whole panel; the rows are see-through strips over its lower part, with gaps so the art
    // shows between them too. Each row: place, team, then the name and record on the right. Four players or fewer:
    // taller rows, a bigger team with the name above it.
    const rowH = few ? 164 : n <= 6 ? 100 : 86
    const size = few ? 90 : n <= 6 ? 78 : 74 // sprite size
    return (
      <Frame poster={poster} width={1080} height={1350} stack={gt('gfx.common.topCut')} title={data.tournament.name || gt('gfx.common.tournament')} sub={<TitleFacts data={data} />} className={few ? 'few' : ''}>
        {({ w, h }) => {
          const nameW = few ? 460 : w - 2 * INSET - 24 - 66 - 32 - 6 * size - 8
          return (
            <>
              <Art poster={poster} w={w} h={h} band={h - n * (few ? 158 : n <= 6 ? 104 : 90) - 14} />
              <main className="jp-rows">
                {data.players.map((p, i) => (
                  <div key={p.uid} className={`jp-row ${i === 0 ? 'first' : ''}`} style={{ height: rowH }}>
                    <div className="jp-place">{ordinal(i + 1)}</div>
                    <div className="jp-team">
                      {p.team.map((m, j) => (
                        <MonSprite key={j} mon={m} size={size} showTera={data.format.tera} />
                      ))}
                    </div>
                    <div className="jp-player">
                      <FitText className="jp-name" text={p.name || gt('gfx.common.player')} max={few ? 38 : 30} width={nameW} min={15} weight={900} italic={false} />
                      {(p.record || p.social || data.cp) && (
                        <div className="jp-sub">
                          <span className="jp-subtext">{subOf(p)}</span>
                          {data.cp && <CpBadge points={data.cp(i + 1)} className="jp-cp" />}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </main>
            </>
          )
        }}
      </Frame>
    )
  },
})

const makeChampion = (poster: Poster): StandingsTemplate => ({
  id: posterId(poster, 'champion'),
  name: posterName('Champion', poster),
  description: CREDIT,
  kind: 'standings',
  width: 1080,
  height: 1350,
  maxPlayers: 1,
  Component: ({ data }) => (
    <Frame poster={poster} width={1080} height={1350} stack={gt('gfx.common.champion')} header={<EventLine data={data} />} footH={150} className="jp-champ" {...championFoot(data)}>
      {({ w, h }) => (
        <>
          <Art poster={poster} w={w} h={h} low />
          <div className="jp-ground" />
          <div className="jp-champ-team">
            {(data.players[0]?.team ?? []).map((m, i) => (
              <MonSprite key={i} mon={m} size={140} showTera={data.format.tera} />
            ))}
          </div>
        </>
      )}
    </Frame>
  ),
})

export const JohtoPosterTopCut = makeTopCut(TIN_TOWER_POSTER)
export const JohtoPosterChampion = makeChampion(TIN_TOWER_POSTER)
export const JohtoPosterWhirlTopCut = makeTopCut(WHIRL_POSTER)
export const JohtoPosterWhirlChampion = makeChampion(WHIRL_POSTER)
