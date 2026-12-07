// Photo layouts (Top 4 Photos, Top 8 Photos, Top 8 Mixed, Champion + Photo) are made for player photos: without one, a
// card shows the player's initials. When some are missing, this sits above the preview with an Add photo button for
// each of them and a way out to the style's layout without photos.

import { useState } from 'react'
import type { Player } from '../types'
import type { StandingsLayout, StandingsTemplate } from '../templates/types'
import { resizePhoto } from '../lib/photo'
import { useDialog } from './Dialog'
import { Button } from './ui'
import { t } from '../i18n'

/** How many of the graphic's players each photo layout shows a photo for (Top 8 Mixed: the top 4). */
const PHOTO_SLOTS: Partial<Record<StandingsLayout, number>> = { top4photos: 4, top8photos: 8, top8mixed: 4, championphoto: 1 }
/** The layout without photos to offer instead. */
const WITHOUT_PHOTOS: Partial<Record<StandingsLayout, StandingsLayout>> = { top4photos: 'topcut', top8photos: 'topcut', top8mixed: 'topcut', championphoto: 'champion' }
const LAYOUT_KEYS = { topcut: 'ui.picker.layout.topcut', champion: 'ui.picker.layout.champion' } as const

/** The same style and version in another layout (falls back to the style's first version with it). */
function sameStyle(templates: StandingsTemplate[], current: StandingsTemplate, layout: StandingsLayout) {
  const style = current.variantOf ?? current.style
  const kin = templates.filter((x) => (x.variantOf ?? x.style) === style && x.layout === layout)
  const look = Object.entries(current.look ?? {})
  return kin.find((x) => look.every(([g, v]) => x.look?.[g as keyof typeof x.look] === v)) ?? kin[0]
}

export function PhotoNudge({
  template,
  templates,
  players,
  onSelect,
  onPhoto,
}: {
  template: StandingsTemplate
  templates: StandingsTemplate[]
  players: Player[] // every player, in placing order
  onSelect: (id: string) => void
  onPhoto: (uid: string, patch: Partial<Player>) => void
}) {
  const dialog = useDialog()
  const [busy, setBusy] = useState('')
  const slots = template.layout && PHOTO_SLOTS[template.layout]
  if (!slots) return null
  const shown = players.slice(0, Math.min(slots, template.maxPlayers))
  const missing = shown.filter((p) => !p.photo)
  if (!shown.length || !missing.length) return null

  const target = WITHOUT_PHOTOS[template.layout!]
  const instead = target && sameStyle(templates, template, target)
  const champion = template.layout === 'championphoto'
  const upload = async (p: Player, file?: File) => {
    if (!file) return
    setBusy(p.uid)
    try {
      onPhoto(p.uid, { photo: await resizePhoto(file), photoY: 30, photoX: undefined, photoZoom: undefined, photoFit: undefined })
    } catch (e) {
      dialog.notify(t('ui.preview.photoError', { message: e instanceof Error ? e.message : String(e) }))
    } finally {
      setBusy('')
    }
  }

  return (
    <div role="status" className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
      <p>
        {champion
          ? t('ui.preview.photosMissingChampion')
          : missing.length === shown.length
            ? t('ui.preview.photosMissingAll')
            : t('ui.preview.photosMissingSome', { count: missing.length })}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {missing.map((p) => (
          <label
            key={p.uid}
            className="inline-flex cursor-pointer items-center rounded-lg border border-amber-400 bg-white px-3 py-1.5 font-semibold text-slate-800 shadow-sm hover:bg-amber-100 focus-within:ring-2 focus-within:ring-amber-300"
          >
            {busy === p.uid ? t('ui.common.loading') : t('ui.preview.addPhotoFor', { name: p.name || t('ui.player.new') })}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { upload(p, e.target.files?.[0]); e.target.value = '' }} />
          </label>
        ))}
        {instead && (
          <Button variant="ghost" className="px-1 py-1.5 text-amber-950 underline" onClick={() => onSelect(instead.id)}>
            {t('ui.preview.useLayoutInstead', { layout: t(LAYOUT_KEYS[target as keyof typeof LAYOUT_KEYS]) })}
          </Button>
        )}
      </div>
    </div>
  )
}
