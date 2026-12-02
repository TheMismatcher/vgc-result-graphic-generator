import { WideColumns, WideColumnsLoud, WideColumnsPlain, WideColumnsPlainLoud, WideColumnsPlainWhite, WideColumnsWhite, WideRows, WideRowsLoud, WideRowsWhite, WideSpotlight, WideSpotlightLoud, WideSpotlightWhite } from './wide'
import { withPixelSprites, withClassicFlip } from './shared/parts'
import { withLoudFlip } from './shared/LoudBackground'
// Every template the generator can output. Add new designs here.

import type { CoresTemplate, Day2Template, MatchTemplate, StandingsTemplate, TeamBattleTemplate, UsageTemplate } from './types'
import { TopCutBannerWhite, TopCutClean, TopCutLoud } from './top-cut'
import Champion, { ChampionLoud, ChampionLoudPhoto, ChampionPhoto } from './champion'
import Usage, { UsageLoud } from './usage'
import Bracket, { BracketLoud } from './bracket'
import { ArenaGrid, ArenaSpotlight, ArenaSunset } from './arena'
import VsResult, { VsResultLoud } from './vs-result'
import { TeamBattlePoster, TeamBattlePosterLoss, TeamBattlePosterWin, VsResultPoster, withPosterFlip } from './comic-ref'
import { makeEditorialResult } from './team-battle/designs/editorial'
import { makeArenaResult } from './team-battle/designs/arena'
import { makeGhostResult } from './team-battle/designs/ghost'
import { makeBookResult } from './team-battle/designs/book'
import { makeMegaResult } from './team-battle/designs/mega'
import Day2Clean from './day2/clean'
import { Day2ArenaGrid, Day2ArenaSpotlight, Day2ArenaSunset, Day2CardClassic, Day2CardModern, Day2ComicBook, Day2Classic } from './day2/styles'
import { Day2CustomGlass, Day2CustomLight, makeDay2Place } from './day2/glass'
import { RegionalMosaic, RegionalMosaicContrast } from './day2/mosaic'
import { EventEditorialNight, EventEditorialPaper } from './day2/editorial'
import TeamBattle, { TeamBattleLoss, TeamBattleLossLoud, TeamBattleLoud, TeamBattleLoudWin, TeamBattleWin } from './team-battle'
import Top8Photos, { Top8PhotosLoud, Top8PhotosWhite } from './top8-photos'
import Top4Photos, { Top4PhotosLoud } from './top4-photos'
import Top8Mixed, { Top8MixedLoud, Top8MixedWhite } from './top8-mixed'
import SportsPage from './sports-page'
import { SportsChampion, SportsChampionPhoto } from './sports-page/champion'
import { SportsBracket } from './sports-page/bracket'
import { SIDE_THEMES, type SideTheme } from './themes/side'
import { makeUsage } from './usage'
import { makeVsResult } from './vs-result'
import { makeTeamBattle } from './team-battle'
import { ArenaGridLayouts, ArenaSpotlightLayouts, ArenaSunsetLayouts } from './themes/arena'
import { MosaicLayouts } from './themes/mosaic'
import { GhostPixelLayouts } from './themes/ghostpixel'
import { EditorialNightLayouts, EditorialPaperLayouts } from './themes/editorial'
import { BattleTower, Ghost, Hoenn, Pokedex, PokedexChampion } from './eras/more'
import { JohtoPosterTopCut, JohtoPosterChampion, JohtoPosterWhirlTopCut, JohtoPosterWhirlChampion } from './poster'
import { GhostPixel, GhostPixelDense, GhostPixelGlass, GhostPixelGlassTeam, GhostPixelGlassLine } from './eras/ghostpixel'
import { Glimwood, KantoGameBoy, Route201, Unova } from './eras'
import { GlimwoodOfficial, SnowpointFull, SnowpointFullGlass, Route217, Route217Glass, AcuityLakefront, AcuityLakefrontGlass, EcruteakBellchime, EcruteakBellchimeGlass, EcruteakTown, EcruteakTownGlass, TinTowerSummit, TinTowerSummitGlass, ScarletBook, VioletBook, Route201Tiles, Route201TilesGlass, Route119, Route119Bridge, Route119BridgeGlass, Route119Glass, Route120, Route120Glass, SpearPillarArt, SpearPillarHall, SpearPillarHallChampion, SpearPillarHallChampionGlass, SpearPillarCutscene, SpearPillarCutsceneGlass, CustomGlass, CustomLight } from './places'
import { PLACE_LAYOUTS, PLACES, placeSideThemeInWeather, spearPillarResultTheme } from './themes/places'
import { DynamaxCloud, DynamaxCloudLayouts, FX_SIDE_THEMES, sideFx, TeraRaidDen, TeraRaidDenLayouts, TeraRaidDenPrism, TeraRaidDenPrismLayouts } from './power/recreated'
import { MosaicGradient, MosaicSquaresGradient, MosaicTintGlass, MosaicTintGlassShadow, MosaicTintSemiShadow, MosaicTintSolid, MosaicTintSolidShadow } from './mosaic'
import { DynamaxTopCut, MegaTopCut, TerastalTopCut } from './power'
import { DynamaxLayouts, MegaLayouts, POWER_SIDE_THEMES, TerastalLayouts } from './power/themes'
import { TradingCardClassic, TradingCardClassicPhoto, TradingCardModern, TradingCardModernPhoto } from './cards'
import { EditorialChampionNight, EditorialChampionPaper, EditorialTopCutNight, EditorialTopCutPaper } from './editorial'

import type { Looks, StandingsLayout, Template } from './types'
import Cores, { CoresLoud, makeCores } from './cores'

/** Layouts in picker order, with their labels. */
export const STANDINGS_LAYOUTS: { id: StandingsLayout; label: string }[] = [
  { id: 'topcut', label: 'Top Cut' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.topcut)
  { id: 'top8photos', label: 'Top 8 Photos' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.top8photos)
  { id: 'top8mixed', label: 'Top 8 + Top 4 Photos' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.top8mixed)
  { id: 'top4photos', label: 'Top 4 Photos' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.top4photos)
  { id: 'champion', label: 'Champion' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.champion)
  { id: 'championphoto', label: 'Champion + Photo' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.championphoto)
  { id: 'bracket', label: 'Bracket' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.bracket)
  // Landscape trials (1920x1080).
  { id: 'widerows', label: 'Wide Rows' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.widerows)
  { id: 'widespot', label: 'Wide Spotlight' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.widespot)
  { id: 'widecols', label: 'Wide Top 4 Columns' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.widecols)
  { id: 'widecolsplain', label: 'Wide Columns (No Photos)' }, // i18n-ignore (English for the sheet; shown via ui.picker.layout.widecolsplain)
]

// Every standings template, grouped by style (the picker shows styles in this order, then the
// layouts each style has). Styles missing a layout get it as they're converted to themes.
const tag = (style: string, entries: [StandingsTemplate, StandingsLayout][]) => entries.map(([t, layout]) => ({ ...t, style, layout }))
// Retired: kept so saved selections still open, hidden from the picker unless 'Show retired styles' is ticked.
const retire = (style: string, entries: [StandingsTemplate, StandingsLayout][]) => tag(style, entries).map((t) => ({ ...t, retired: true }))
// Styles that come several ways (Solid / Glass panels, Classic / Modern card, ...): one picker card (`style`);
// the other versions (`variantOf` it) are reached with the Preview's switches. The first entry is named `style`.
type Version = [name: string, look: Partial<Looks>, entries: [StandingsTemplate, StandingsLayout][]]
const versions = (style: string, list: Version[]) =>
  list.flatMap(([name, look, entries], i) => tag(name, entries).map((t) => ({ ...t, look, ...(i ? { variantOf: style } : {}) })))
const retireAll = <T extends StandingsTemplate>(list: T[]) => list.map((t) => ({ ...t, retired: true }))
const glassPair = (style: string, solid: StandingsTemplate, glass: StandingsTemplate) =>
  versions(style, [
    [style, { panels: 'solid' }, [[solid, 'topcut'], ...PLACE_LAYOUTS[style]]],
    [`${style} Glass`, { panels: 'glass' }, [[glass, 'topcut'], ...PLACE_LAYOUTS[`${style} Glass`]]],
  ])

// Which Branding colours each style takes (one dot per colour on its picker card); unlisted styles keep their own
// palette. Found by swapping the colours on every layout and tab. Not counted: Trading Card's empty photo
// placeholder, which uses the second colour until a photo is added.
export type BrandColour = 'main' | 'second' | 'highlight'
const ALL: BrandColour[] = ['main', 'second', 'highlight']
export const BRAND_COLOURS: Record<string, BrandColour[]> = {
  Classic: ALL,
  'Comic Book': ALL,
  'Comic Book Poster': ALL,
  'Classic (White team background)': ALL,
  'Custom Glass': ALL,
  Mosaic: ALL,
  'Editorial Paper': ['main', 'highlight'],
  'Editorial Night': ALL,
  'Sports Page': ['main'],
  'Arena Spotlight': ALL,
  'Arena Grid': ALL,
  'Arena Sunset': ALL,
  'Mega Evolution': ['highlight'], // the winner's gold trim
  Dynamax: ['highlight'],
  'Classic · Win': ALL,
  'Classic · Loss': ['second'],
  // "Condense similar styles" cards (see CONDENSED_STYLES): the first style's colours, as that's what the card shows.
  Editorial: ALL, // Editorial Night
  Arena: ALL,
}

// "Condense similar styles" (a picker checkbox): these styles share one card, picked with the Preview's Style switch
// (`merged` look), each keeping its own switches (Map, Panels, ...). The first style present on a tab is the card.
export const CONDENSED_STYLES: { card: string; members: [style: string, option: string][] }[] = [
  { card: 'Classic', members: [['Classic', 'classicStyle'], ['Comic Book', 'comicBook']] },
  { card: 'Editorial', members: [['Editorial Night', 'night'], ['Editorial Paper', 'paper']] }, // Night first: the card's default
  { card: 'Arena', members: [['Arena Spotlight', 'spotlight'], ['Arena Grid', 'grid'], ['Arena Sunset', 'sunset']] },
  { card: 'Game Scenes', members: [['Sinnoh Snow', 'sinnoh'], ['Ecruteak City', 'ecruteakCity'], ['Route 119', 'route119'], ['Glimwood Tangle', 'glimwood']] },
]
const CONDENSED_BY_STYLE = new Map(CONDENSED_STYLES.flatMap((g) => g.members.map(([style, option]) => [style, { group: g, option }] as const)))
/** One tab's templates with similar styles folded into one card each (ids unchanged, so saved picks still open). */
export function condenseTemplates<T extends Template>(list: T[]): T[] {
  // The card goes to the first member style on this tab (Event Results, say, has no Game Scenes).
  const present = new Set(list.map((t) => t.variantOf ?? t.style))
  const lead = new Map(CONDENSED_STYLES.map((g) => [g.card, g.members.find(([s]) => present.has(s))?.[0]]))
  return list.map((t) => {
    const family = t.variantOf ?? t.style ?? ''
    const hit = CONDENSED_BY_STYLE.get(family)
    if (!hit || t.retired) return t
    const { group, option } = hit
    // Style switch first, then the style's own switches.
    const look = { merged: option, ...t.look }
    return !t.variantOf && family === lead.get(group.card) ? { ...t, style: group.card, look } : { ...t, variantOf: group.card, look }
  })
}

const flipEntry = ([t, l]: [StandingsTemplate, StandingsLayout]) => [withLoudFlip(t), l] as [StandingsTemplate, StandingsLayout]
const COMIC_BOOK: [StandingsTemplate, StandingsLayout][] = [[TopCutLoud, 'topcut'], [Top8PhotosLoud, 'top8photos'], [Top8MixedLoud, 'top8mixed'], [Top4PhotosLoud, 'top4photos'], [ChampionLoud, 'champion'], [ChampionLoudPhoto, 'championphoto'], [BracketLoud, 'bracket'], [WideRowsLoud, 'widerows'], [WideSpotlightLoud, 'widespot'], [WideColumnsLoud, 'widecols'], [WideColumnsPlainLoud, 'widecolsplain']]

const COMIC_BOOK_PIXEL = COMIC_BOOK.map(([t, l]) => [withPixelSprites(t), l] as [StandingsTemplate, StandingsLayout])

const CLASSIC: [StandingsTemplate, StandingsLayout][] = [[TopCutClean, 'topcut'], [Top8Photos, 'top8photos'], [Top8Mixed, 'top8mixed'], [Top4Photos, 'top4photos'], [Champion, 'champion'], [ChampionPhoto, 'championphoto'], [Bracket, 'bracket'], [WideRows, 'widerows'], [WideSpotlight, 'widespot'], [WideColumns, 'widecols'], [WideColumnsPlain, 'widecolsplain']]
const CLASSIC_PIXEL = CLASSIC.map(([t, l]) => [withPixelSprites(t), l] as [StandingsTemplate, StandingsLayout])
const classicFlipEntry = ([t, l]: [StandingsTemplate, StandingsLayout]) => [withClassicFlip(t), l] as [StandingsTemplate, StandingsLayout]

export const STANDINGS_TEMPLATES: StandingsTemplate[] = [
  // Classic: HOME 3D renders or pixel sprites (Sprites switch), original or red/blue reversed (Colors switch).
  ...versions('Classic', [
    ['Classic', { sprites: 'render', colors: 'standard' }, CLASSIC],
    ['Classic Pixel', { sprites: 'pixel', colors: 'standard' }, CLASSIC_PIXEL],
    ['Classic Flipped', { sprites: 'render', colors: 'flipped' }, CLASSIC.map(classicFlipEntry)],
    ['Classic Pixel Flipped', { sprites: 'pixel', colors: 'flipped' }, CLASSIC_PIXEL.map(classicFlipEntry)],
  ]),
  // Comic Book: HOME 3D renders or pixel sprites (Sprites switch), original or flipped red/blue background (Colors switch).
  ...versions('Comic Book', [
    ['Comic Book', { sprites: 'render', colors: 'standard' }, COMIC_BOOK],
    ['Comic Book Pixel', { sprites: 'pixel', colors: 'standard' }, COMIC_BOOK_PIXEL],
    ['Comic Book Flipped', { sprites: 'render', colors: 'flipped' }, COMIC_BOOK.map(flipEntry)],
    ['Comic Book Pixel Flipped', { sprites: 'pixel', colors: 'flipped' }, COMIC_BOOK_PIXEL.map(flipEntry)],
  ]),
  // Classic (White team background), formerly "White" = Classic with white cards; retired Nov 11. Top 4 Photos, Champion,
  // Champion + Photo and Bracket are already white cards on the Classic background, so it has its own copy of each (own
  // id, so the picker can tell the two styles apart). Ids unchanged, so saved selections still open.
  ...retire('Classic (White team background)', [
    [TopCutBannerWhite, 'topcut'], [Top8PhotosWhite, 'top8photos'], [Top8MixedWhite, 'top8mixed'],
    [{ ...Top4Photos, id: 'dmv-top4-photos-white', name: 'Top 4 Photos (White)' }, 'top4photos'],
    [{ ...Champion, id: 'dmv-champion-white', name: 'Champion (White)' }, 'champion'],
    [{ ...ChampionPhoto, id: 'dmv-champion-photo-white', name: 'Champion + Photo (White)' }, 'championphoto'],
    [{ ...Bracket, id: 'dmv-bracket-white', name: 'Bracket (White)' }, 'bracket'],
    [WideRowsWhite, 'widerows'], [WideSpotlightWhite, 'widespot'], [WideColumnsWhite, 'widecols'], [WideColumnsPlainWhite, 'widecolsplain'],
  ]),
  ...versions('Custom Glass', [
    ['Custom Glass', { panels: 'glass' }, [[CustomGlass, 'topcut'], ...PLACE_LAYOUTS['Custom Glass']]],
    ['Custom Glass Light', { panels: 'solid' }, [[CustomLight, 'topcut'], ...PLACE_LAYOUTS['Custom Glass Light']]],
  ]),
  ...tag('Mosaic', [[MosaicTintSemiShadow, 'topcut'], ...MosaicLayouts]),
  // Mosaic's earlier versions: one retired card, picked with the Version switch.
  ...retireAll(versions('Mosaic Drafts', [
    ['Mosaic Drafts', { version: 'mosaicGradient' }, [[MosaicGradient, 'topcut']]],
    ['Mosaic (Squares Gradient)', { version: 'mosaicSquares' }, [[MosaicSquaresGradient, 'topcut']]],
    ['Mosaic (Tinted Glass)', { version: 'mosaicTintGlass' }, [[MosaicTintGlass, 'topcut']]],
    ['Mosaic (Tinted Solid)', { version: 'mosaicTintSolid' }, [[MosaicTintSolid, 'topcut']]],
    ['Mosaic (Tinted Glass + Shadow)', { version: 'mosaicTintGlassShadow' }, [[MosaicTintGlassShadow, 'topcut']]],
    ['Mosaic (Tinted Solid + Shadow)', { version: 'mosaicTintSolidShadow' }, [[MosaicTintSolidShadow, 'topcut']]],
  ])),
  ...tag('Editorial Paper', [[EditorialTopCutPaper, 'topcut'], [EditorialChampionPaper, 'champion'], ...EditorialPaperLayouts]),
  ...tag('Editorial Night', [[EditorialTopCutNight, 'topcut'], [EditorialChampionNight, 'champion'], ...EditorialNightLayouts]),
  ...tag('Sports Page', [[SportsPage, 'topcut'], [SportsChampion, 'champion'], [SportsChampionPhoto, 'championphoto'], [SportsBracket, 'bracket']]),
  ...tag('Arena Spotlight', [[ArenaSpotlight, 'topcut'], ...ArenaSpotlightLayouts]),
  ...tag('Arena Grid', [[ArenaGrid, 'topcut'], ...ArenaGridLayouts]),
  ...tag('Arena Sunset', [[ArenaSunset, 'topcut'], ...ArenaSunsetLayouts]),
  ...retire('Spear Pillar Hall of Origin', [[SpearPillarHall, 'topcut'], ...PLACE_LAYOUTS['Spear Pillar Hall of Origin']]),
  // Spear Pillar: the champion on the Hall of Origin's floor or in the cutscene sky, Solid or Glass panels.
  ...versions('Spear Pillar', [
    ['Spear Pillar', { champion: 'hall', panels: 'solid' }, [[SpearPillarHallChampion, 'topcut'], ...PLACE_LAYOUTS['Spear Pillar Hall Champion']]],
    ['Spear Pillar Hall Champion Glass', { champion: 'hall', panels: 'glass' }, [[SpearPillarHallChampionGlass, 'topcut'], ...PLACE_LAYOUTS['Spear Pillar Hall Champion Glass']]],
    ['Spear Pillar Cutscene Sky', { champion: 'sky', panels: 'solid' }, [[SpearPillarCutscene, 'topcut'], ...PLACE_LAYOUTS['Spear Pillar Cutscene Sky']]],
    ['Spear Pillar Cutscene Sky Glass', { champion: 'sky', panels: 'glass' }, [[SpearPillarCutsceneGlass, 'topcut'], ...PLACE_LAYOUTS['Spear Pillar Cutscene Sky Glass']]],
  ]),
  ...retire('Spear Pillar Concept Art', [[SpearPillarArt, 'topcut'], ...PLACE_LAYOUTS['Spear Pillar Concept Art']]),
  ...retire('Ghost', [[Ghost, 'topcut']]),
  // Ghost Pixels' earlier versions: one retired card, picked with the Version switch.
  ...retireAll(versions('Ghost Pixels (Old)', [
    ['Ghost Pixels (Old)', { version: 'ghostPixel' }, [[GhostPixel, 'topcut']]],
    ['Ghost Pixel Dense', { version: 'ghostPixelDense' }, [[GhostPixelDense, 'topcut']]],
    ['Ghost Pixel Glass', { version: 'ghostPixelGlass' }, [[GhostPixelGlass, 'topcut']]],
    ['Ghost Pixel Glass Team Box', { version: 'ghostPixelTeamBox' }, [[GhostPixelGlassTeam, 'topcut']]],
  ])),
  ...tag('Ghost Pixels', [[GhostPixelGlassLine, 'topcut'], ...GhostPixelLayouts]),
  // Trading Card: the champion's card (Champion), or with their photo as the card art (Champion + Photo).
  ...versions('Trading Card', [
    ['Trading Card', { card: 'classic' }, [[TradingCardClassic, 'champion'], [TradingCardClassicPhoto, 'championphoto']]],
    ['Trading Card Modern', { card: 'modern' }, [[TradingCardModern, 'champion'], [TradingCardModernPhoto, 'championphoto']]],
  ]),
  ...tag('Pokédex', [[Pokedex, 'topcut'], [PokedexChampion, 'champion']]),
  // Sinnoh Snow: Lake Acuity (first, the default), Route 217 or Snowpoint City, Solid or Glass panels.
  ...versions('Sinnoh Snow', [
    ['Sinnoh Snow', { map: 'acuity', panels: 'solid' }, [[AcuityLakefront, 'topcut'], ...PLACE_LAYOUTS['Lake Acuity']]],
    ['Lake Acuity Glass', { map: 'acuity', panels: 'glass' }, [[AcuityLakefrontGlass, 'topcut'], ...PLACE_LAYOUTS['Lake Acuity Glass']]],
    ['Route 217', { map: 'route217', panels: 'solid' }, [[Route217, 'topcut'], ...PLACE_LAYOUTS['Route 217']]],
    ['Route 217 Glass', { map: 'route217', panels: 'glass' }, [[Route217Glass, 'topcut'], ...PLACE_LAYOUTS['Route 217 Glass']]],
    ['Snowpoint Full Map', { map: 'snowpoint', panels: 'solid' }, [[SnowpointFull, 'topcut'], ...PLACE_LAYOUTS['Snowpoint Full Map']]],
    ['Snowpoint Full Map Glass', { map: 'snowpoint', panels: 'glass' }, [[SnowpointFullGlass, 'topcut'], ...PLACE_LAYOUTS['Snowpoint Full Map Glass']]],
  ]),
  // Ecruteak City (HeartGold / SoulSilver): Bellchime Trail's autumn wood (first, the default), the town or
  // Tin Tower's summit, Solid or Glass panels.
  ...versions('Ecruteak City', [
    ['Ecruteak City', { map: 'bellchime', panels: 'solid' }, [[EcruteakBellchime, 'topcut'], ...PLACE_LAYOUTS['Ecruteak City']]],
    ['Ecruteak City Glass', { map: 'bellchime', panels: 'glass' }, [[EcruteakBellchimeGlass, 'topcut'], ...PLACE_LAYOUTS['Ecruteak City Glass']]],
    ['Ecruteak Town', { map: 'ecruteak', panels: 'solid' }, [[EcruteakTown, 'topcut'], ...PLACE_LAYOUTS['Ecruteak Town']]],
    ['Ecruteak Town Glass', { map: 'ecruteak', panels: 'glass' }, [[EcruteakTownGlass, 'topcut'], ...PLACE_LAYOUTS['Ecruteak Town Glass']]],
    ['Tin Tower Summit', { map: 'tintower', panels: 'solid' }, [[TinTowerSummit, 'topcut'], ...PLACE_LAYOUTS['Tin Tower Summit']]],
    ['Tin Tower Summit Glass', { map: 'tintower', panels: 'glass' }, [[TinTowerSummitGlass, 'topcut'], ...PLACE_LAYOUTS['Tin Tower Summit Glass']]],
  ]),
  // Johto Poster (Sean Manges's posters, used with his permission): Tin Tower (first, the default) or Whirl Islands.
  ...versions('Johto Poster', [
    ['Johto Poster', { version: 'tintower' }, [[JohtoPosterTopCut, 'topcut'], [JohtoPosterChampion, 'champion']]],
    ['Johto Poster Whirl Islands', { version: 'whirl' }, [[JohtoPosterWhirlTopCut, 'topcut'], [JohtoPosterWhirlChampion, 'champion']]],
  ]),
  // Route 119: the bridge (first, the default), the waterfall or Route 120, Solid or Glass panels.
  ...versions('Route 119', [
    ['Route 119', { map: 'bridge', panels: 'solid' }, [[Route119Bridge, 'topcut'], ...PLACE_LAYOUTS['Route 119 Bridge']]],
    ['Route 119 Bridge Glass', { map: 'bridge', panels: 'glass' }, [[Route119BridgeGlass, 'topcut'], ...PLACE_LAYOUTS['Route 119 Bridge Glass']]],
    ['Route 119 Waterfall', { map: 'waterfall', panels: 'solid' }, [[Route119, 'topcut'], ...PLACE_LAYOUTS['Route 119']]],
    ['Route 119 Glass', { map: 'waterfall', panels: 'glass' }, [[Route119Glass, 'topcut'], ...PLACE_LAYOUTS['Route 119 Glass']]],
    ['Route 120', { map: 'route120', panels: 'solid' }, [[Route120, 'topcut'], ...PLACE_LAYOUTS['Route 120']]],
    ['Route 120 Glass', { map: 'route120', panels: 'glass' }, [[Route120Glass, 'topcut'], ...PLACE_LAYOUTS['Route 120 Glass']]],
  ]),
  ...retire('Battle Tower', [[BattleTower, 'topcut']]),
  ...retire('Glimwood Tangle (Old)', [[Glimwood, 'topcut']]),
  ...tag('Glimwood Tangle', [[GlimwoodOfficial, 'topcut'], ...PLACE_LAYOUTS['Glimwood Tangle']]),
  ...retire('Route 201', [[Route201, 'topcut']]),
  ...retireAll(glassPair('Route 201 Official', Route201Tiles, Route201TilesGlass)),
  ...retire('Kanto Game Boy', [[KantoGameBoy, 'topcut']]),
  ...retire('Hoenn Gen 3', [[Hoenn, 'topcut']]),
  ...retire('Unova', [[Unova, 'topcut']]),
  // Scarlet/Violet Book: either cover.
  ...versions('Scarlet/Violet Book', [
    ['Scarlet/Violet Book', { book: 'scarlet' }, [[ScarletBook, 'topcut'], ...PLACE_LAYOUTS['Scarlet Book']]],
    ['Violet Book', { book: 'violet' }, [[VioletBook, 'topcut'], ...PLACE_LAYOUTS['Violet Book']]],
  ]),
  ...retire('Terastal', [[TerastalTopCut, 'topcut'], ...TerastalLayouts]),
  // Tera Raid Den: the prism-edged den (first, the default) or the earlier, unlit one (Version switch).
  ...versions('Tera Raid Den', [
    ['Tera Raid Den', { version: 'denLit' }, [[TeraRaidDenPrism, 'topcut'], ...TeraRaidDenPrismLayouts]],
    ['Tera Raid Den Unlit', { version: 'denUnlit' }, [[TeraRaidDen, 'topcut'], ...TeraRaidDenLayouts]],
  ]),
  ...tag('Mega Evolution', [[MegaTopCut, 'topcut'], ...MegaLayouts]),
  ...tag('Dynamax', [[DynamaxTopCut, 'topcut'], ...DynamaxLayouts]),
  ...retire('Dynamax Cloud', [[DynamaxCloud, 'topcut'], ...DynamaxCloudLayouts]),
]
// Usage / Replay / Team Battle use the Standings picker too (style cards and switches, no layouts). Each
// themed version shares its theme id with a Standings style, so it takes that style's card name, switches,
// retirement and place in the order from there (via the style's Bracket, which every themed style has).
const STANDINGS_BY_THEME = new Map(STANDINGS_TEMPLATES.filter((t) => t.layout === 'bracket').map((t) => [t.id.replace(/-bracket$/, ''), t]))
const STYLE_ORDER = [...new Set(STANDINGS_TEMPLATES.map((t) => t.variantOf ?? t.style))]
// Event Results' map styles: the Game Scenes card's styles, Spear Pillar and the Scarlet / Violet Books.
const DAY2_PLACE_STYLES = new Set([...CONDENSED_STYLES.find((g) => g.card === 'Game Scenes')!.members.map(([style]) => style), 'Spear Pillar', 'Scarlet/Violet Book'])
// Event Results: styles in the Standings picker (style cards, no layouts). First = the default.
const day2 = (style: string, t: Day2Template): Day2Template => ({ ...t, style })
export const DAY2_TEMPLATES: Day2Template[] = [
  day2('Stream', Day2Clean),
  day2('Classic', { ...Day2Classic, look: { colors: 'standard' } }),
  { ...withClassicFlip(Day2Classic), style: 'Classic Flipped', variantOf: 'Classic', look: { colors: 'flipped' } },
  day2('Comic Book', { ...Day2ComicBook, look: { colors: 'standard' } }),
  { ...withLoudFlip(Day2ComicBook), style: 'Comic Book Flipped', variantOf: 'Comic Book', look: { colors: 'flipped' } },
  day2('Mosaic', RegionalMosaic),
  day2('Mosaic Contrast', RegionalMosaicContrast),
  day2('Editorial Paper', EventEditorialPaper),
  day2('Editorial Night', EventEditorialNight),
  day2('Arena Spotlight', Day2ArenaSpotlight),
  day2('Arena Grid', Day2ArenaGrid),
  day2('Arena Sunset', Day2ArenaSunset),
  day2('Custom Glass', Day2CustomGlass),
  { ...Day2CustomLight, style: 'Custom Glass Light' },
  Day2CardClassic,
  Day2CardModern,
  // Map styles: each version of Sinnoh Snow, Ecruteak City, Route 119, Glimwood Tangle, Spear Pillar and the
  // Scarlet / Violet Books, with the Standings style's card name, switches (Map, Panels, ...) and order.
  ...PLACES.map((p) => [p, STANDINGS_BY_THEME.get(p.id)] as const)
    .filter(([, s]) => s && DAY2_PLACE_STYLES.has(s.variantOf ?? s.style ?? ''))
    .sort(([, a], [, b]) => STANDINGS_TEMPLATES.indexOf(a!) - STANDINGS_TEMPLATES.indexOf(b!))
    .map(([p, s]): Day2Template => ({ ...makeDay2Place(p), style: s!.style, look: s!.look, variantOf: s!.variantOf, retired: s!.retired })),
]

function sideTemplates<T extends Template>(own: [T, string][], themed: (theme: SideTheme & { fx?: Parameters<typeof sideFx>[1] }) => T): T[] {
  const themes = [...SIDE_THEMES.map((t) => ({ ...t, fx: undefined })), ...POWER_SIDE_THEMES.map((t) => ({ ...t, fx: undefined })), ...FX_SIDE_THEMES]
  const order = (t: T) => STYLE_ORDER.indexOf(t.variantOf ?? t.style)
  const list = themes.map((theme) => {
    const s = STANDINGS_BY_THEME.get(theme.id)
    const t = theme.fx ? sideFx(themed(theme), theme.fx) : themed(theme)
    return s ? { ...t, style: s.style, look: s.look, variantOf: s.variantOf, retired: s.retired } : { ...t, style: theme.style }
  })
  return [...own.map(([t, style]) => ({ ...t, style })), ...list.sort((a, b) => order(a) - order(b))]
}
// Comic Book and Classic on the side tabs: a twin with red and blue swapped, on the Colors switch.
function withFlipped<T extends Template>(t: T): T[] {
  const poster = t.style === 'Comic Book Poster' || t.style?.startsWith('Comic Book Poster · ')
  const family = poster ? 'Comic Book Poster' : [ 'Comic Book', 'Classic' ].find((f) => t.style === f || t.style?.startsWith(`${f} · `))
  if (!family) return [t]
  const flipped = (poster ? withPosterFlip(t as never) : family === 'Classic' ? withClassicFlip(t as never) : withLoudFlip(t as never)) as T
  return [
    { ...t, look: { ...t.look, colors: 'standard' } },
    { ...flipped, style: t.style!.replace(family, `${family} Flipped`), variantOf: family, look: { ...t.look, colors: 'flipped' } },
  ]
}
export const USAGE_TEMPLATES: UsageTemplate[] = sideTemplates([[Usage, 'Classic'], [UsageLoud, 'Comic Book']], (t) => makeUsage(t)).flatMap(withFlipped);
export const CORES_TEMPLATES: CoresTemplate[] = sideTemplates([[Cores, 'Classic'], [CoresLoud, 'Comic Book']], (t) => makeCores(t)).flatMap(withFlipped);
export const MATCH_TEMPLATES: MatchTemplate[] = sideTemplates([[VsResult, 'Classic'], [VsResultLoud, 'Comic Book'], [VsResultPoster, 'Comic Book Poster']], (t) => makeVsResult(t)).flatMap(withFlipped)
// Team Battle Win / Loss (from the posting team's side, on the left) as a Result switch on the style's card.
// Trial styles: Mosaic, Route 119, Sinnoh Snow, Spear Pillar.
const RESULT_THEMES = new Set([
  'mosaic',
  'place-route-119', 'place-route-119-glass', 'place-route-119-bridge', 'place-route-119-bridge-glass', 'place-route-120', 'place-route-120-glass',
  'place-route-217', 'place-route-217-glass', 'place-acuity-lakefront', 'place-acuity-lakefront-glass', 'place-snowpoint-full', 'place-snowpoint-full-glass',
  'place-spear-pillar-hall-floor', 'place-spear-pillar-hall-floor-glass', 'place-spear-pillar-cutscene', 'place-spear-pillar-cutscene-glass',
])
const RESULT_DESIGNS: Record<string, (r: 'win' | 'loss', theme: SideTheme) => TeamBattleTemplate> = {
  'editorial-paper': makeEditorialResult,
  'editorial-night': makeEditorialResult,
  'arena-spotlight': makeArenaResult,
  'arena-grid': makeArenaResult,
  'arena-sunset': makeArenaResult,
  'ghost-pixel': makeGhostResult,
  'art-scarlet-book': makeBookResult,
  'art-violet-book': makeBookResult,
  'power-mega': makeMegaResult,
}
export const TEAM_BATTLE_TEMPLATES: TeamBattleTemplate[] = sideTemplates(
  [[TeamBattle, 'Classic'], [TeamBattleLoud, 'Comic Book'], [TeamBattlePoster, 'Comic Book Poster']],
  (t) => makeTeamBattle('neutral', false, t),
).flatMap((t) => {
  // Classic and Comic Book: Win / Loss on the card's Result switch too.
  if (t.id === TeamBattle.id)
    return [
      { ...t, look: { result: 'neutral' } },
      { ...TeamBattleWin, style: 'Classic · Win', variantOf: 'Classic', look: { result: 'win' } },
      { ...TeamBattleLoss, style: 'Classic · Loss', variantOf: 'Classic', look: { result: 'loss' } },
    ]
  if (t.id === TeamBattlePoster.id)
    return [
      { ...t, look: { result: 'neutral' } },
      { ...TeamBattlePosterWin, style: 'Comic Book Poster · Win', variantOf: 'Comic Book Poster', look: { result: 'win' } },
      { ...TeamBattlePosterLoss, style: 'Comic Book Poster · Loss', variantOf: 'Comic Book Poster', look: { result: 'loss' } },
    ]
  if (t.id === TeamBattleLoud.id)
    return [
      { ...t, look: { result: 'neutral' } },
      { ...TeamBattleLoudWin, style: 'Comic Book · Win', variantOf: 'Comic Book', look: { result: 'win' } },
      { ...TeamBattleLossLoud, style: 'Comic Book · Loss', variantOf: 'Comic Book', look: { result: 'loss' } },
    ]
  // Own Win / Loss designs, built from the style's design language (not the shared layout repainted).
  const designed = [...SIDE_THEMES, ...POWER_SIDE_THEMES].find((x) => RESULT_DESIGNS[x.id] && t.id === `${x.id}-dmv-team-battle`)
  if (designed) {
    const make = RESULT_DESIGNS[designed.id]
    return [
      { ...t, look: { ...t.look, result: 'neutral' } },
      ...(['win', 'loss'] as const).map((r): TeamBattleTemplate => ({
        ...make(r, designed),
        style: `${t.style} · ${r === 'win' ? 'Win' : 'Loss'}`,
        variantOf: t.variantOf ?? t.style,
        retired: t.retired,
        look: { ...t.look, result: r },
      })),
    ]
  }
  const theme = SIDE_THEMES.find((x) => RESULT_THEMES.has(x.id) && t.id === `${x.id}-dmv-team-battle`)
  if (!theme) return [t]
  // The map itself in the game's weather: Hoenn routes under Emerald's harsh sunlight (Win) or rain (Loss); Sinnoh Snow
  // in Platinum's diamond dust (Win) or heavy snow (Loss), as in the game or stronger (Weather switch). Spear Pillar:
  // the Hall of Origin (Win); Loss under the climax sky, or Giratina in the portal / out of it (Loss scene switch).
  type ResultVersion = { suffix: string; look: Partial<Looks>; theme?: SideTheme }
  const versionsOf = (r: 'win' | 'loss'): ResultVersion[] => {
    const cls = theme.className
    if (cls.includes('pl-hoenn')) return [{ suffix: '', look: {}, theme: placeSideThemeInWeather(theme.id, r === 'win' ? 'drought' : 'rain') }]
    if (cls.includes('pl-snow')) {
      const w = r === 'win' ? 'diamond-dust' : 'snow'
      return [
        { suffix: '', look: { snowfall: 'game' }, theme: placeSideThemeInWeather(theme.id, w) },
        { suffix: '-strong', look: { snowfall: 'strong' }, theme: placeSideThemeInWeather(theme.id, `${w}-strong`) },
      ]
    }
    if (cls.includes('pl-spear')) {
      if (r === 'win') return [{ suffix: '', look: {}, theme: spearPillarResultTheme(theme.id, 'win') }]
      return (['climax', 'portal', 'emerged'] as const).map((scene) => ({
        suffix: scene === 'climax' ? '' : `-${scene}`,
        look: { scene },
        theme: spearPillarResultTheme(theme.id, 'loss', scene),
      }))
    }
    return [{ suffix: '', look: {} }]
  }
  const result = (r: 'win' | 'loss') =>
    versionsOf(r).map((v): TeamBattleTemplate => {
      const made = makeTeamBattle(r, false, v.theme ?? theme)
      return {
        ...made,
        id: made.id + v.suffix,
        style: `${t.style} · ${r === 'win' ? 'Win' : 'Loss'}${v.suffix}`,
        variantOf: t.variantOf ?? t.style,
        retired: t.retired,
        look: { ...t.look, result: r, ...v.look },
      }
    })
  return [{ ...t, look: { ...t.look, result: 'neutral' } }, ...result('win'), ...result('loss')]
}).flatMap(withFlipped)
