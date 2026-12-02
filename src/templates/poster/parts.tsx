// Johto Poster: the pieces every layout and tab is built from (see index.tsx for the style's story). A black frame;
// the coloured side bar with the title stacked one letter per line (his ジョウト地方); the art window; along the bottom
// the square icon box (our logo, his Ho-Oh feather) and the title bar with its second line between two rules
// ("—— JOHTO ——"). Data sits in see-through panels over the lower part of the art so the art keeps showing.
import { useMemo, type ReactNode } from 'react'
import type { Player } from '../../types'
import { FitText, Logo } from '../shared/parts'
import { MapWall } from '../places'
import { useBrand } from '../../brand'
import tinTower from './poster-tin-tower.jpg'
import whirlIslands from './poster-whirl-islands.jpg'
import './poster.css'

export interface Poster {
  id: string
  cls: string
  src: string
  w: number // art size (build.py output)
  h: number
  focus: number // 0-1: the part of the art a short window centres on (the Top Cut's band); tall windows show more around it
  bottom: number // 0-1: the lowest point a tall window may reach
}

export const TIN_TOWER_POSTER: Poster = { id: 'tintower', cls: 'jp-tin', src: tinTower, w: 1400, h: 2150, focus: 0.33, bottom: 0.93 }
export const WHIRL_POSTER: Poster = { id: 'whirl', cls: 'jp-whirl', src: whirlIslands, w: 1400, h: 2042, focus: 0.36, bottom: 1 }
export const POSTERS = [TIN_TOWER_POSTER, WHIRL_POSTER]

/** "Top Cut (Johto Poster)" / "Top Cut (Johto Poster Whirl Islands)". */
export const posterName = (layout: string, poster: Poster) => `${layout} (Johto Poster${poster.id === 'whirl' ? ' Whirl Islands' : ''})`
/** Template id: johto-poster-tintower-<x> keeps the first two ids as they were (johto-poster-tintower, -champion). */
export const posterId = (poster: Poster, layout: string) => `johto-poster-${poster.id}${layout ? `-${layout}` : ''}`

// Every Johto Poster template carries the credit (the user's request: the artist is credited on the style).
export const CREDIT = 'Poster art by Sean Manges (@seanmangesart on Instagram), used with his permission. Pick the Tin Tower or Whirl Islands poster with the Version switch.'

export const M = 40 // outer black margin
export const BAR = 130 // side bar width = icon box size
export const GAP = 18
export const MAIN_X = M + BAR + GAP
export const INSET = 14 // panels' distance from the art window's edges
export const HEAD_H = 56 // the event line on the black above (Champion layouts)

/** The art window: the poster scaled to fill `w` x `h`, centred on its focus and never past its bottom; `low` (Champion)
 *  shows the bottom of the art, so the team stands on the poster's dark trees / below the waves. `band` (Top Cut): the
 *  art's top sits where a `band`-tall window centred on the focus would put it (Ho-Oh / Lugia near the top, as when the
 *  rows sat on black below the art), and it carries on down behind the rows, zoomed in just enough to reach the bottom. */
export function Art({ poster, w, h, low, band }: { poster: Poster; w: number; h: number; low?: boolean; band?: number }) {
  const crop = useMemo(() => {
    const sh = (poster.w * h) / w
    const base = { src: poster.src, sx: 0, sw: poster.w, smooth: true }
    if (sh > poster.h) {
      // A window wider than the poster (landscape): the whole height, cut from the middle.
      const sw = (poster.h * w) / h
      return { ...base, sx: Math.round((poster.w - sw) / 2), sy: 0, sw: Math.round(sw) }
    }
    if (band) {
      const bandH = (poster.w * band) / w
      const sy = Math.max(0, Math.min(poster.focus * poster.h - bandH / 2, poster.bottom * poster.h - bandH))
      if (sy + sh <= poster.h) return { ...base, sy: Math.round(sy) }
      const sw = ((poster.h - sy) * w) / h // zoom in so the art's bottom meets the panel's
      return { ...base, sx: Math.round((poster.w - sw) / 2), sy: Math.round(sy), sw: Math.round(sw) }
    }
    const lowest = poster.bottom * poster.h - sh
    const top = Math.max(0, low ? lowest : Math.min(poster.focus * poster.h - sh / 2, lowest))
    return { ...base, sy: Math.round(top) }
  }, [poster, w, h, low, band])
  return (
    <div className="jp-art" style={{ width: w, height: h }}>
      <MapWall crop={crop} width={w} height={h} />
    </div>
  )
}

/** The side bar's title, one letter per line like the poster's ジョウト地方; the letters shrink to fit. */
export function StackedTitle({ text, height }: { text: string; height: number }) {
  const letters = [...text.toUpperCase()]
  const size = Math.min(82, Math.floor((height * 0.8) / Math.max(letters.length, 1) / 1.12))
  return (
    <div className="jp-stack" style={{ fontSize: size }}>
      {letters.map((ch, i) => (ch.trim() ? <span key={i}>{ch}</span> : <span key={i} className="jp-space" />))}
    </div>
  )
}

/** The bottom row: the icon box (the logo, or `icon` in its place; left out when there's neither, the title bar
 *  then runs the full width) and the title bar, its second line between two rules. */
export function TitleBar({ width, title, sub, cp, icon, top, height, titleMax = 66 }: { width: number; title: string; sub: ReactNode; cp?: ReactNode; icon?: string; top: number; height: number; titleMax?: number }) {
  const brand = useBrand()
  const box = !!(icon || brand.logo)
  const left = box ? MAIN_X : M
  return (
    <>
      {box && (
        <div className="jp-icon" style={{ left: M, top, width: BAR, height }}>
          {icon ? <img className="jp-icon-img" src={icon} alt="" style={{ width: Math.min(BAR, height) - 24, height: Math.min(BAR, height) - 24 }} /> : <Logo size={Math.min(BAR, height) - 24} />}
        </div>
      )}
      <div className="jp-title" style={{ left, top, width: width - M - left, height }}>
        <FitText className="jp-title-main" text={title} max={titleMax} width={width - M - left - 60} min={24} weight={900} italic={false} />
        {sub && (
          <div className="jp-ruled">
            <span className="jp-rule" />
            <div className="jp-ruled-text">{sub}</div>
            <span className="jp-rule" />
          </div>
        )}
        {cp}
      </div>
    </>
  )
}

/** The whole poster: optional event line on the black up top, the side bar beside the main window (`children`
 *  draws in it, given its size), the icon box and title bar along the bottom. */
export function Frame({
  poster,
  width,
  height,
  stack,
  title,
  sub,
  cp,
  icon,
  header,
  footH = 130,
  titleMax,
  className = '',
  children,
}: {
  poster: Poster
  width: number
  height: number
  stack: string
  title: string
  sub: ReactNode
  cp?: ReactNode
  icon?: string
  header?: ReactNode
  footH?: number
  titleMax?: number
  className?: string
  children: (box: { w: number; h: number }) => ReactNode
}) {
  const top = header ? M + HEAD_H + 14 : M
  const w = width - MAIN_X - M
  const h = height - top - M - footH - GAP
  return (
    <div className={`dmv jp ${poster.cls} ${className}`} style={{ width, height }}>
      {header && (
        <header className="jp-event" style={{ left: M, top: M, width: width - 2 * M, height: HEAD_H }}>
          {header}
        </header>
      )}
      <div className="jp-bar" style={{ left: M, top, width: BAR, height: h }}>
        <StackedTitle text={stack} height={h} />
      </div>
      <div className="jp-main" style={{ left: MAIN_X, top, width: w, height: h }}>
        {children({ w, h })}
      </div>
      <TitleBar width={width} top={height - M - footH} height={footH} title={title} sub={sub} cp={cp} icon={icon} titleMax={titleMax} />
    </div>
  )
}

/** The square place box (gold bar colour; 1st in the icon box's colour). */
export function Place({ text, first, size = 66, font }: { text: string; first?: boolean; size?: number; font?: number }) {
  return (
    <div className={`jp-place ${first ? 'first' : ''}`} style={{ width: size, height: size, fontSize: font ?? Math.round(size * 0.36) }}>
      {text}
    </div>
  )
}

/** Record and handle, joined. */
export const subOf = (p?: Player) => [p?.record, p?.social].filter(Boolean).join('  ·  ')
