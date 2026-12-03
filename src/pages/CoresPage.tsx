import type { AppState, CoreEntry} from '../types'
import { CORES_TEMPLATES } from '../templates/registry'
import { eventInfo } from '../lib/event'
import { percent } from '../lib/usage'
import { Preview } from '../components/Preview'
import { Button, Card, Field, Input } from '../components/ui'
import { TournamentForm } from '../components/TournamentForm'
import { t } from '../i18n'

export function CoresPage({ state, setState }: { state: AppState; setState: (fn: (s: AppState) => AppState) => void }) {
	const event = eventInfo(state.tournament)
	const { entries, totalTeams, countTop } = state.cores
	const setCores = (patch: Partial<AppState['cores']>) => setState((s) => ({ ...s, cores: { ...s.cores, ...patch } }))
	const total = Number(totalTeams) || 0
	const coreCountSelections = [{label: 'Three', value: 3}, {label: 'Two', value: 2}]
	const calculate = () => {
		const teams = state.players.slice(0, Number(countTop) || state.players.length).filter((p) => p.team.some((m) => m.pokemon)).map(x => x.team.map(n => n.pokemon))
		const entries = findMostCommonSubCombo(teams, state.cores.coreCountSelection);
		setCores({ entries: entries, totalTeams: teams.length, coreCountSelection: state.cores.coreCountSelection });
		return entries;
	}


	const setCoreCountSelection = (value: number) => {
		setCores({ coreCountSelection: value });
	}

	const sorted = entries.filter((e) => e.pokemon).slice().sort((a, b) => b.count - a.count)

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
					? { pokemon:combo, count: existing.count + 1 }
					: { pokemon:combo, count: 1 };

				counts.set(key, current);
			}
		}

		const countsList = Array.from(counts.values());
		countsList.sort((a, b) => b.count - a.count);
		return countsList.slice(0, sets.length > 6 ? 6 : sets.length);
	}

	return (
		<div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
			<div className="space-y-4">
				<TournamentForm value={state.tournament} onChange={(tournament) => setState((s) => ({ ...s, tournament }))} />

				<Card className="space-y-3">
					<h2 className="text-lg font-bold text-slate-900">{t('ui.usage.calcHeading')}</h2>
					<p className="text-sm text-slate-600">
						{t('ui.usage.calcIntro', { count: state.players.length })}
					</p>
					<div className="flex flex-wrap items-end gap-2">
						<div className="flex overflow-hidden rounded-lg border border-slate-300" role="radiogroup" aria-label="Number of pokemon per core">
							{coreCountSelections.map(({label, value}) => (
								<button
									key={value}
									type="button"
									role="radio"
									aria-checked={state.cores.coreCountSelection === value}
									onClick={() => setCoreCountSelection(value)}
									className={`px-3 py-1 font-semibold ${state.cores.coreCountSelection === value ? 'bg-[#b3121b] text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}
								>
									{label} Pokemon Cores
								</button>
							))}
						</div>

						<Button variant="primary" onClick={calculate}>{t('ui.cores.calcButton')}</Button>
					</div>
				</Card>
			</div>

			<div className="lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:overscroll-contain">
				<Preview
					templates={CORES_TEMPLATES}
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
