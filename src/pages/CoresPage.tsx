import { useState } from 'react'
import type { AppState, CoreEntry, UsageEntry } from '../types'
import { importLimitlessUsage, limitlessId } from '../lib/limitless'
import { USAGE_TEMPLATES } from '../templates/registry'
import { POKEMON, sprites } from '../data/dex'
import { eventInfo } from '../lib/event'
import { percent } from '../lib/usage'
import { Combobox, type Option } from '../components/Combobox'
import { Preview } from '../components/Preview'
import { Button, Card, Field, Input } from '../components/ui'
import { TournamentForm } from '../components/TournamentForm'
import { t } from '../i18n'

const POKEMON_OPTIONS: Option[] = POKEMON.map((p) => ({ id: p.id, label: p.name, icon: sprites.icon(p.id) }))

export function CoresPage({ state, setState }: { state: AppState; setState: (fn: (s: AppState) => AppState) => void }) {
	const event = eventInfo(state.tournament)
	const { entries, totalTeams, countTop } = state.usage
	const setCores = (patch: Partial<AppState['cores']>) => setState((s) => ({ ...s, cores: { ...s.cores, ...patch } }))
	const setEntries = (fn: (e: UsageEntry[]) => UsageEntry[]) => setState((s) => ({ ...s, usage: { ...s.usage, entries: fn(s.usage.entries) } }))
	const total = Number(totalTeams) || 0

	const calculate = () => {
		const teams = state.players.slice(0, Number(countTop) || state.players.length).filter((p) => p.team.some((m) => m.pokemon)).map(x => x.team.map(n => n.pokemon))
		setCores({ entries: findMostCommonSubCombo(teams, 2), totalTeams: teams.length })
	}

	const sorted = entries.filter((e) => e.pokemon).slice().sort((a, b) => b.count - a.count)


	const [link, setLink] = useState('')
	const [limitlessTop, setLimitlessTop] = useState<number | ''>('')
	const [busy, setBusy] = useState(false)
	const [message, setMessage] = useState('')
	const fromLimitless = async () => {
		const id = limitlessId(link)
		if (!id) return setMessage(t('ui.import.limitless.pasteLink'))
		setBusy(true)
		setMessage('')
		try {
			const result = await importLimitlessUsage(id, limitlessTop || null)
			// The event details go to the shared tournament (the same one the Standings tab shows).
			setState((s) => ({
				...s,
				tournament: result.tournament ? { ...s.tournament, ...result.tournament } : s.tournament,
				usage: { ...s.usage, entries: result.entries, totalTeams: result.totalTeams },
			}))
			calculate();
			setMessage(t('ui.usage.counted', { count: result.totalTeams }))
		} catch (e) {
			setMessage(e instanceof Error ? e.message : String(e))
		} finally {
			setBusy(false)
		}
	}

	function findMostCommonSubCombo(sets: string[][], size: number): CoreEntry[]{
		const counts = new Map<string, CoreEntry>();
		
		// Helper to generate combinations of length `size`
		function getCombinations(arr: string[], k: number): string[][] {
			if (k === 0) return [[]];
			if (arr.length === 0) return [];
			const [first, ...rest] = arr;
			const withFirst = getCombinations(rest, k - 1).map((c) => [first, ...c]);
			const withoutFirst = getCombinations(rest, k);
			return [...withFirst, ...withoutFirst];
		}

		for (const set of sets) {
			const normalized = Array.from(new Set(set)).sort();
			const subCombos = getCombinations(normalized, size);

			for (const combo of subCombos) {
				const key = JSON.stringify(combo);
				const existing = counts.get(key);
				const current = existing
					? { pokemon:combo, percent: existing.percent + 1 }
					: { pokemon:combo, percent: 1 };

				counts.set(key, current);
			}
		}

		const countsList = Array.from(counts.values());
		countsList.sort((a, b) => b.percent - a.percent);
		countsList.forEach((entry) => {
			entry.percent = (entry.percent / sets.length) * 100;
		});
		console.log(countsList.slice(0, sets.length > 10 ? 10 : sets.length))
		return countsList.slice(0, sets.length > 10 ? 10 : sets.length);
	}

	return (
		<div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
			<div className="space-y-4">
				<Card className="space-y-3">
					<h2 className="text-lg font-bold text-slate-900">{t('ui.usage.fromLimitless')}</h2>
					<p className="text-sm text-slate-600">{t('ui.usage.limitlessIntro')}</p>
					<div className="flex flex-wrap items-end gap-2">
						<Field label={t('ui.import.limitless.link')} className="min-w-0 flex-1">
							<Input placeholder={t('ui.import.limitless.linkPlaceholder')} value={link} onChange={(e) => setLink(e.target.value)} />
						</Field>
						<Field label={t('ui.usage.countTop')} className="w-24">
							<Input type="number" min={1} placeholder={t('ui.usage.countTopPlaceholder')} value={limitlessTop} onChange={(e) => setLimitlessTop(e.target.value === '' ? '' : Number(e.target.value))} />
						</Field>
						<Button variant="primary" disabled={busy} onClick={fromLimitless}>{busy ? t('ui.usage.counting') : t('ui.usage.importUsage')}</Button>
					</div>
					{message && <p className="text-sm text-slate-700">{message}</p>}
				</Card>

				{/* The Usage graphic prints the event's name, type, date, players and format: enterable here too. */}
				<TournamentForm value={state.tournament} onChange={(tournament) => setState((s) => ({ ...s, tournament }))} />

				<Card className="space-y-3">
					<h2 className="text-lg font-bold text-slate-900">{t('ui.usage.calcHeading')}</h2>
					<p className="text-sm text-slate-600">
						{t('ui.usage.calcIntro', { count: state.players.length })}
					</p>
					<div className="flex flex-wrap items-end gap-2">
						<Field label={t('ui.usage.countTop')} className="w-32">
							<Input type="number" min={1} placeholder={t('ui.usage.countTopPlaceholder')} value={countTop} onChange={(e) => setCores({ countTop: e.target.value === '' ? '' : Number(e.target.value) })} />
						</Field>
						<Button variant="primary" onClick={calculate}>{t('ui.usage.calcButton')}</Button>
					</div>
				</Card>
			</div>

			<div className="lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:overscroll-contain">
				<Preview
					templates={USAGE_TEMPLATES}
					selectedId={state.templates.usage}
					onSelect={(id) => setState((s) => ({ ...s, templates: { ...s.templates, usage: id } }))}
					filenameBase={`${state.tournament.name} usage`}
					render={(t) => (
						<t.Component
							data={{
								...event,
								totalTeams: total,
								entries: sorted.slice(0, t.maxEntries).map((e) => ({ ...e, percent: percent(e.count, total) })),
							}}
						/>
					)}
				/>
			</div>
		</div>
	)
}
