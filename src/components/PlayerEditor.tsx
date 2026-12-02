import { useState } from 'react'
import type { Format, Mon, Player } from '../types'
import { ITEMS, POKEMON, getPokemon, sprites } from '../data/dex'
import { CUSTOM_FORMAT, TERA_TYPES, typeName } from '../data/options'
import { useDisplay } from '../lib/display'
import { importTeam } from '../lib/pokepaste'
import { resizePhoto } from '../lib/photo'
import { photoFrame, photoStyle } from '../templates/shared/parts'
import { Combobox, type Option } from './Combobox'
import { Button, Input, Select, Textarea } from './ui'
import { useDialog } from './Dialog'
import { t } from '../i18n'
import { ScreenshotImport } from './ScreenshotImport'
import { TeamSheetImport } from './TeamSheetImport'

const POKEMON_OPTIONS: Option[] = POKEMON.map((p) => ({ id: p.id, label: p.name, icon: sprites.icon(p.id) }))
const ITEM_OPTIONS: Option[] = ITEMS.map((i) => ({ id: i.id, label: i.name, icon: sprites.item(i.id) || undefined }))

export function PlayerEditor({
  player,
  label,
  format,
  onChange,
  onMove,
  onRemove,
  isFirst,
  isLast,
  defaultOpen = true,
}: {
  player: Player
  label: string // badge text, e.g. "1st" or "P1"
  format: Format
  onChange: (p: Player) => void
  onMove?: (dir: -1 | 1) => void // omit to hide the reorder buttons
  onRemove?: () => void // omit to hide the delete button
  isFirst?: boolean
  isLast?: boolean
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const dialog = useDialog()
  const [showImport, setShowImport] = useState<'' | 'paste' | 'screenshot' | 'sheet'>('')
  const set = <K extends keyof Player>(key: K, v: Player[K]) => onChange({ ...player, [key]: v })
  const setMon = (i: number, mon: Partial<Mon>) => set('team', player.team.map((m, j) => (j === i ? { ...m, ...mon } : m)))
  // Tera pickers: always in formats with Terastal; in Custom Format only once "Show Tera types" is ticked in the preview.
  const { showTera } = useDisplay()
  const teraShown = format.tera && (format.name !== CUSTOM_FORMAT || showTera)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 p-3">
        <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-sm font-black italic text-white">{label}</span>
        <button type="button" className="flex min-w-0 flex-1 items-center gap-1 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="truncate font-semibold text-slate-900">{player.name || t('ui.player.new')}</span>
          <span className="hidden shrink-0 sm:flex">
            {player.team.filter((m) => m.pokemon).map((m, i) => (
              <img key={i} src={sprites.icon(m.pokemon)} alt={getPokemon(m.pokemon)?.name} className="h-8 w-8" />
            ))}
          </span>
        </button>
        {onMove && (
          <>
            <Button variant="ghost" aria-label={t('ui.player.moveUp')} disabled={isFirst} onClick={() => onMove(-1)}>↑</Button>
            <Button variant="ghost" aria-label={t('ui.player.moveDown')} disabled={isLast} onClick={() => onMove(1)}>↓</Button>
          </>
        )}
        {onRemove && (
          <Button
            variant="danger"
            aria-label={player.name ? t('ui.player.removeLabel', { name: player.name }) : t('ui.player.removeTitle')}
            title={t('ui.player.removeTitle')}
            onClick={async () => {
              if (await dialog.confirm(player.name ? t('ui.player.removeConfirm', { name: player.name }) : t('ui.player.removeConfirmUnnamed'), t('ui.common.remove'))) onRemove()
            }}
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
              <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clipRule="evenodd" />
            </svg>
          </Button>
        )}
        <Button variant="ghost" aria-label={open ? t('ui.player.collapse') : t('ui.player.expand')} onClick={() => setOpen(!open)}>{open ? '▾' : '▸'}</Button>
      </div>

      {open && (
        <div className="space-y-3 border-t border-slate-100 p-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <Input placeholder={t('ui.player.namePlaceholder')} value={player.name} onChange={(e) => set('name', e.target.value)} />
            <Input placeholder={t('ui.player.recordPlaceholder')} value={player.record} onChange={(e) => set('record', e.target.value)} />
            <Input placeholder={t('ui.player.socialPlaceholder')} value={player.social} onChange={(e) => set('social', e.target.value)} />
          </div>

          <PhotoField player={player} onChange={onChange} />

          {showImport === 'paste' && (
            <TeamImport onDone={(team) => { set('team', team); setShowImport('') }} onCancel={() => setShowImport('')} />
          )}
          {showImport === 'screenshot' && (
            <ScreenshotImport format={format.name} onDone={(team) => { set('team', team); setShowImport('') }} onCancel={() => setShowImport('')} />
          )}
          {showImport === 'sheet' && (
            <TeamSheetImport
              format={format.name}
              onDone={(team, name) => { onChange({ ...player, team, name: player.name || name }); setShowImport('') }}
              onCancel={() => setShowImport('')}
            />
          )}
          {!showImport && (
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setShowImport('paste')}>{t('ui.player.importPokepaste')}</Button>
              <Button onClick={() => setShowImport('screenshot')}>{t('ui.player.importScreenshot')}</Button>
              <Button onClick={() => setShowImport('sheet')}>{t('ui.player.importTeamList')}</Button>
            </div>
          )}

          <div className="grid gap-2 sm:grid-cols-2">
            {player.team.map((mon, i) => (
              <div key={i} className="space-y-1.5 rounded-xl bg-slate-50 p-2">
                <Combobox options={POKEMON_OPTIONS} value={mon.pokemon} placeholder={t('ui.player.monPlaceholder', { n: i + 1 })} onChange={(id) => setMon(i, { pokemon: id })} pixelated />
                {/* Item and Tera share a line when there's room; in a narrow card the Tera picker wraps under the item
                    (each full width), so the item box never gets too small for its icon, name and clear button. */}
                <div className="flex flex-wrap gap-1.5">
                  {format.items && (
                    <div className="min-w-[9rem] flex-[2_1_9rem]">
                      <Combobox options={ITEM_OPTIONS} value={mon.item} placeholder={t('ui.common.item')} onChange={(id) => setMon(i, { item: id })} />
                    </div>
                  )}
                  {teraShown && (
                    <div className="flex min-w-[7rem] flex-[1_1_7rem] items-center gap-1">
                      {mon.tera && <img src={sprites.tera(mon.tera)} alt="" className="h-6 w-6 flex-none object-contain" />}
                      <Select className="w-full min-w-0 py-1.5" value={mon.tera} onChange={(e) => setMon(i, { tera: e.target.value })} aria-label={t('ui.player.teraLabel')}>
                        <option value="">{t('ui.player.teraNone')}</option>
                        {TERA_TYPES.map((tera) => (
                          <option key={tera.id} value={tera.id}>{typeName(tera.id)}</option>
                        ))}
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  )
}

/** Upload a player photo (for photo templates) and adjust how it's framed. */
export function PhotoField({ player, onChange }: { player: Player; onChange: (p: Player) => void }) {
  const [busy, setBusy] = useState(false)
  const dialog = useDialog()
  const y = player.photoY ?? 30

  const upload = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      onChange({ ...player, photo: await resizePhoto(file), photoY: 30, photoX: undefined, photoZoom: undefined })
    } catch (e) {
      dialog.notify(e instanceof Error ? e.message : t('ui.player.readImageError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2">
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-200">
        {player.photo ? (
          <img src={player.photo} alt="" className="h-full w-full object-cover" style={photoStyle(photoFrame(player).x, y, photoFrame(player).zoom)} />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-2xl text-slate-400" aria-hidden>👤</div>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 focus-within:ring-2 focus-within:ring-blue-200">
            {busy ? t('ui.common.loading') : player.photo ? t('ui.player.changePhoto') : t('ui.player.addPhoto')}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          {player.photo && (
            <Button variant="danger" className="py-1.5" onClick={() => onChange({ ...player, photo: undefined, photoY: undefined, photoX: undefined, photoZoom: undefined, photoFit: undefined })}>{t('ui.common.remove')}</Button>
          )}
          {!player.photo && <span className="text-xs text-slate-500">{t('ui.player.photoHint')}</span>}
        </div>
        {player.photo && (
          <label className="flex items-center gap-2 text-xs text-slate-500">
            {t('ui.player.framing')}
            <input type="range" min={0} max={100} value={y} className="w-full accent-[#b3121b]" onChange={(e) => onChange({ ...player, photoY: Number(e.target.value) })} />
          </label>
        )}
      </div>
    </div>
  )
}

function TeamImport({ onDone, onCancel }: { onDone: (team: Mon[]) => void; onCancel: () => void }) {
  const dialog = useDialog()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    setError('')
    try {
      const { team, unmatched } = await importTeam(text)
      if (unmatched.length) dialog.notify(t('ui.import.pokepaste.unmatched', { names: unmatched.join(', ') }))
      onDone(team)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50 p-3">
      <Textarea rows={4} autoFocus placeholder={t('ui.import.pokepaste.placeholder')} value={text} onChange={(e) => setText(e.target.value)} />
      {error && <p className="text-sm text-red-700">{error}</p>}
      <div className="flex gap-2">
        <Button variant="primary" disabled={busy} onClick={run}>{busy ? t('ui.common.importing') : t('ui.import.pokepaste.importTeam')}</Button>
        <Button variant="ghost" onClick={onCancel}>{t('ui.common.cancel')}</Button>
      </div>
    </div>
  )
}
