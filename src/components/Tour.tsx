// First-visit feature tour: a short walk past the parts of the page people miss (the sample data, the
// layout and style pickers, the imports, the preview options, Branding). Shows once per browser on its
// own and again from "Take the tour" in the header. Each stop highlights the elements marked
// data-tour="<target>" (several elements = one box around all of them).
//
// Nothing blocks the page while it's open: the dimming ignores the pointer and the page scrolls as usual.
// On phones the caption sits at the bottom of the screen and the page scrolls the stop into the space above it.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { t, type UiKey } from '../i18n'
import { Button } from './ui'

const SEEN_KEY = 'dmv-generator:tour-seen'

export function tourSeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false // storage blocked: show it; markTourSeen can't stick either, so it shows each visit
  }
}
export function markTourSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* private window / storage blocked */
  }
}

/** Sent when the tour starts, so the page can show what the tour points at (Standings, Templates panel). */
export const TOUR_START_EVENT = 'dmv-tour-start'

interface Stop {
  target?: string // data-tour value; none = a card in the middle of the screen
  title: UiKey
  body: UiKey
}

const STOPS: Stop[] = [
  { title: 'ui.tour.welcome.title', body: 'ui.tour.welcome.body' },
  { target: 'file', title: 'ui.tour.sample.title', body: 'ui.tour.sample.body' },
  { target: 'tabs', title: 'ui.tour.tabs.title', body: 'ui.tour.tabs.body' },
  { target: 'layout', title: 'ui.tour.layout.title', body: 'ui.tour.layout.body' },
  { target: 'styles', title: 'ui.tour.styles.title', body: 'ui.tour.styles.body' },
  { target: 'tab-data', title: 'ui.tour.data.title', body: 'ui.tour.data.body' },
  { target: 'options', title: 'ui.tour.options.title', body: 'ui.tour.options.body' },
  { target: 'preview', title: 'ui.tour.preview.title', body: 'ui.tour.preview.body' },
  { target: 'tab-branding', title: 'ui.tour.branding.title', body: 'ui.tour.branding.body' },
]

const PHONE = 640 // below this width the caption is a sheet at the bottom of the screen (= Tailwind's sm)
const GAP = 12 // space between the highlight and the caption, and from the screen edges
const PAD = 6 // highlight box around the elements
const CARD_W = 340
const MOVE_MS = 260 // highlight move between stops; longer (up to MAX_MOVE_MS) when the page scrolls too
const MAX_MOVE_MS = 600

interface Box { top: number; left: number; width: number; height: number }

/** One box around every visible element marked with this target, in screen coordinates.
 *  data-tour-sm: only counts from Tailwind's sm width up (e.g. the 4th style card, which is in the first row there). */
function measure(target: string): Box | null {
  const els = [...document.querySelectorAll<HTMLElement>(`[data-tour~="${target}"]`)].filter(
    (el) => !el.hasAttribute('data-tour-sm') || window.innerWidth >= PHONE,
  )
  const rects = els.map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0)
  if (!rects.length) return null
  const top = Math.min(...rects.map((r) => r.top))
  const left = Math.min(...rects.map((r) => r.left))
  const bottom = Math.max(...rects.map((r) => r.bottom))
  const right = Math.max(...rects.map((r) => r.right))
  return { top, left, width: right - left, height: bottom - top }
}

const same = (a: Box | null, b: Box | null) =>
  a === b || (!!a && !!b && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5)

export function Tour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0)
  const [box, setBox] = useState<Box | null>(null) // the highlight, on its way to the stop
  const [dest, setDest] = useState<Box | null>(null) // where the stop will be once the page has scrolled to it
  const [view, setView] = useState({ w: window.innerWidth, h: window.innerHeight })
  const [cardH, setCardH] = useState(0)
  const card = useRef<HTMLDivElement>(null)
  const primary = useRef<HTMLButtonElement>(null)
  const shown = useRef<Box | null>(null) // the highlight on screen last frame (where the next move starts)
  const move = useRef<Move | null>(null)
  const stop = STOPS[step]
  const last = step === STOPS.length - 1
  const phone = view.w < PHONE

  useEffect(() => {
    if (!open) return
    setStep(0)
    shown.current = null
    move.current = null
  }, [open])

  // Each frame: move to the stop, then follow it while the page scrolls, resizes or re-renders.
  // The tour does its own scrolling, in step with the highlight, so the highlight goes straight to where
  // the stop ends up and the stop arrives there at the same moment. (With the browser's smooth scrolling
  // the highlight chased the moving stop: it first went toward where the stop was, then came back.)
  useEffect(() => {
    if (!open) return
    let frame = 0
    const tick = () => {
      const now = performance.now()
      if (stop.target && move.current?.step !== step) {
        // A new stop: plan the scroll that brings it into view (above the caption sheet on phones).
        const sheet = window.innerWidth < PHONE ? (card.current?.offsetHeight ?? 0) + GAP : 0
        const plan = scrollPlan(stop.target, sheet)
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const distance = plan ? Math.max(...plan.scrolls.map((s) => Math.abs(s.y1 - s.y0))) : 0
        const ms = reduce || (!shown.current && !plan) ? 0 : Math.min(MAX_MOVE_MS, MOVE_MS + distance / 4)
        move.current = { step, start: now, ms, from: shown.current, plan, done: false }
      }
      const m = move.current?.step === step ? move.current : null
      const p = m && !m.done && m.ms > 0 ? Math.min(1, (now - m.start) / m.ms) : 1
      const e = ease(p)
      const scrolling = !!m?.plan && !m.done
      if (scrolling) for (const s of m!.plan!.scrolls) setScroll(s.scroller, s.y0 + (s.y1 - s.y0) * e)
      // Where the stop will be on screen once the scrolling ends (it may still be on its way there).
      const to = scrolling ? m!.plan!.box : stop.target ? measure(stop.target) : null
      const hl = to && m?.from && p < 1 ? lerp(m.from, to, e) : to
      if (m && p >= 1) m.done = true
      shown.current = hl
      setBox((prev) => (same(prev, hl) ? prev : hl))
      setDest((prev) => (same(prev, to) ? prev : to))
      setView((v) => (v.w === window.innerWidth && v.h === window.innerHeight ? v : { w: window.innerWidth, h: window.innerHeight }))
      const h = card.current?.offsetHeight ?? 0
      setCardH((prev) => (prev === h ? prev : h))
      frame = requestAnimationFrame(tick)
    }
    // Someone scrolling by hand during a move takes over: stop scrolling for them.
    const takeOver = () => {
      if (move.current) move.current.done = true
    }
    window.addEventListener('wheel', takeOver, { passive: true })
    window.addEventListener('touchstart', takeOver, { passive: true })
    tick()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('wheel', takeOver)
      window.removeEventListener('touchstart', takeOver)
    }
  }, [open, step, stop.target])

  // Move focus to the caption.
  useLayoutEffect(() => {
    if (open) primary.current?.focus({ preventScroll: true })
  }, [open, step])

  const next = useCallback(() => (last ? onClose() : setStep((s) => s + 1)), [last, onClose])
  const back = useCallback(() => setStep((s) => Math.max(0, s - 1)), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && !isTyping(e.target)) next()
      else if (e.key === 'ArrowLeft' && !isTyping(e.target)) back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, next, back])

  if (!open) return null

  // The highlight, kept inside the screen so it never widens the page.
  const hl = box && clip(padded(box), view)

  // Where the caption goes: a sheet at the bottom on phones; on wider screens below the highlight,
  // above it, beside it, or (when the highlight fills the screen) in the bottom corner. Placed by where
  // the highlight is going, so it goes straight there instead of moving along with it.
  const goal = dest && clip(padded(dest), view)
  let cardStyle: React.CSSProperties
  if (phone) cardStyle = { left: 8, right: 8, bottom: 8, maxHeight: '60vh' }
  else if (!goal) cardStyle = { width: CARD_W + 60, left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
  else {
    const h = cardH || 200
    const x = Math.min(Math.max(goal.left, GAP), view.w - CARD_W - GAP)
    const y = (top: number) => Math.min(Math.max(top, GAP), view.h - h - GAP)
    const bottom = goal.top + goal.height
    if (view.h - bottom >= h + 2 * GAP) cardStyle = { width: CARD_W, left: x, top: bottom + GAP }
    else if (goal.top >= h + 2 * GAP) cardStyle = { width: CARD_W, left: x, top: goal.top - GAP - h }
    else if (view.w - (goal.left + goal.width) >= CARD_W + 2 * GAP) cardStyle = { width: CARD_W, left: goal.left + goal.width + GAP, top: y(goal.top) }
    else if (goal.left >= CARD_W + 2 * GAP) cardStyle = { width: CARD_W, left: goal.left - GAP - CARD_W, top: y(goal.top) }
    else cardStyle = { width: CARD_W, right: GAP, bottom: GAP }
  }

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[60]" data-tour-overlay>
      {hl ? (
        <div
          className="absolute rounded-xl"
          // A white-and-red edge (shows on the black header and on the white cards), then the dimming.
          style={{ ...hl, boxShadow: '0 0 0 2px #fff, 0 0 0 4px #b3121b, 0 0 0 200vmax rgba(15, 23, 42, 0.55)' }}
        />
      ) : (
        <div className="absolute inset-0 bg-slate-900/55" />
      )}
      <div
        ref={card}
        role="dialog"
        aria-modal="false"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className="pointer-events-auto fixed flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:p-5"
        style={{ ...cardStyle, paddingBottom: phone ? 'max(1rem, env(safe-area-inset-bottom))' : undefined }}
      >
        {/* On a short phone screen only the text scrolls; the buttons stay in view. */}
        <div className="min-h-0 overflow-y-auto">
        {step > 0 && (
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t('ui.tour.stepCount', { n: step, total: STOPS.length - 1 })}
          </div>
        )}
        <h2 id="tour-title" className={step === 0 ? 'text-xl font-black italic uppercase tracking-tight text-slate-900' : 'text-lg font-bold text-slate-900'}>
          {t(stop.title)}
        </h2>
        <p id="tour-body" className="mt-1.5 text-sm leading-relaxed text-slate-700">{t(stop.body)}</p>
        </div>
        <div className="mt-4 flex shrink-0 flex-wrap items-center gap-2">
          {step === 0 ? (
            <>
              <Button variant="ghost" className="mr-auto" onClick={onClose}>{t('ui.tour.skip')}</Button>
              <Button ref={primary} variant="primary" onClick={next}>{t('ui.tour.start')}</Button>
            </>
          ) : (
            <>
              {!last && <Button variant="ghost" className="-ml-2" onClick={onClose}>{t('ui.tour.skipTour')}</Button>}
              <div className="ml-auto flex gap-2">
                <Button onClick={back}>{t('ui.tour.back')}</Button>
                <Button ref={primary} variant="primary" onClick={next}>{last ? t('ui.tour.done') : t('ui.tour.next')}</Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

function clip(b: Box, view: { w: number; h: number }): Box | null {
  const left = Math.max(b.left, 2)
  const top = Math.max(b.top, 2)
  const right = Math.min(b.left + b.width, view.w - 2)
  const bottom = Math.min(b.top + b.height, view.h - 2)
  if (right <= left || bottom <= top) return { top: Math.min(Math.max(b.top, 2), view.h - 4), left, width: Math.max(right - left, 2), height: 2 } // off screen: a sliver at the edge while it scrolls in
  return { top, left, width: right - left, height: bottom - top }
}

const padded = (b: Box): Box => ({ top: b.top - PAD, left: b.left - PAD, width: b.width + 2 * PAD, height: b.height + 2 * PAD })
const lerp = (a: Box, b: Box, e: number): Box => ({
  top: a.top + (b.top - a.top) * e,
  left: a.left + (b.left - a.left) * e,
  width: a.width + (b.width - a.width) * e,
  height: a.height + (b.height - a.height) * e,
})
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2) // ease in-out (cubic)

interface Scroll {
  scroller: HTMLElement | null // null = the page
  y0: number
  y1: number
}
interface ScrollPlan {
  scrolls: Scroll[]
  box: Box // where the stop will be once they're done
}
interface Move {
  step: number
  start: number
  ms: number
  from: Box | null // the highlight on screen when the stop changed (none = it appears at the stop)
  plan: ScrollPlan | null // null = the stop is already in view
  done: boolean
}

const getScroll = (el: HTMLElement | null) => (el ? el.scrollTop : window.scrollY)
const setScroll = (el: HTMLElement | null, top: number) => (el ?? window).scrollTo({ top, behavior: 'instant' })

/** The scrolling that brings a stop into view: centred in the free space, or its top lined up with the top
 *  of the free space when it's taller. The Preview scrolls inside its own (sticky) column on wide screens:
 *  a stop in there first scrolls the page to bring the column into view, then the column. Both are tried out
 *  right away (nothing is drawn in between) to see where the stop ends up, then put back for the tour to
 *  scroll there in step with the highlight. Null when the stop is already in view. */
function scrollPlan(target: string, sheet: number): ScrollPlan | null {
  const r = measure(target)
  if (!r) return null
  const first = [...document.querySelectorAll<HTMLElement>(`[data-tour~="${target}"]`)].find((el) => el.getClientRects().length)
  const column = !sheet && first ? scrollParent(first) : null
  const screenBottom = window.innerHeight - sheet
  const inside = (b: Box, top: number, bottom: number) => b.top - PAD >= top + GAP && b.top + b.height + PAD <= bottom - GAP
  const frame = column?.getBoundingClientRect()
  if (inside(r, Math.max(frame?.top ?? 0, 0), Math.min(frame?.bottom ?? Infinity, screenBottom))) return null

  const scrolls: Scroll[] = []
  const bring = (scroller: HTMLElement | null, b: Box, areaTop: number, areaBottom: number) => {
    const space = areaBottom - areaTop - 2 * GAP
    const top = b.top - PAD
    const height = b.height + 2 * PAD
    const delta = height <= space ? top - areaTop - GAP - (space - height) / 2 : top - areaTop - GAP
    const y0 = getScroll(scroller)
    const max = scroller ? scroller.scrollHeight - scroller.clientHeight : document.documentElement.scrollHeight - window.innerHeight
    const y1 = Math.round(Math.min(Math.max(y0 + delta, 0), Math.max(max, 0)))
    if (y1 === y0) return
    setScroll(scroller, y1)
    scrolls.push({ scroller, y0, y1: getScroll(scroller) })
  }
  if (column) {
    const f = column.getBoundingClientRect()
    if (!inside({ top: f.top + PAD, left: f.left, width: f.width, height: f.height - 2 * PAD }, 0, screenBottom)) bring(null, f, 0, screenBottom)
    const g = column.getBoundingClientRect()
    bring(column, measure(target) ?? r, Math.max(g.top, 0), Math.min(g.bottom, screenBottom))
  } else bring(null, r, 0, screenBottom)
  const box = measure(target) ?? r
  for (const s of [...scrolls].reverse()) setScroll(s.scroller, s.y0)
  return scrolls.length ? { scrolls, box } : null
}

/** The nearest scrolling box (other than the page) around an element. */
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p)
    if ((overflowY === 'auto' || overflowY === 'scroll') && p.scrollHeight > p.clientHeight) return p
  }
  return null
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
