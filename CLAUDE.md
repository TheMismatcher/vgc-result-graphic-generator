# Notes for Claude

## Visible text goes through the string catalog

Any text a visitor sees, on the website or printed on a graphic, goes in `src/i18n/en.json` and is
shown with `t()` (website) or `gt()` (graphics), never typed straight into the code. Rules and the
review-sheet workflow: `src/i18n/README.md`.

* New or changed text: add/edit the key in en.json (with a notes.json entry when it has placeholders
  or is a short label), run `npm run i18n:check` and `npm run i18n:sync`, then add the new rows to the
  review sheet with Status `New` (or mark changed ones `Changed`). Nicholas reviews every string.
* The mismatched.gg home page (`home/index.html`) uses the same catalog (`ui.home.*`): after changing its
  text in en.json run `npm run i18n:home`; new visible text there gets a key and a `data-i18n` attribute.
* New style, renamed style, or changed Standings description: `npm run i18n:sync` (picks it up from
  the registry), then update the sheet.
* New templates get **no description** (leave it `''`) unless they have a unique feature worth
  pointing out, like shuffling the tiles on Mosaic, several versions to pick from, or the Trading
  Card colour options. Don't write one that just describes the look or the layout.
* Don't rewrite reviewed wording in en.json by hand; changes go through the sheet and `npm run i18n:apply`.
  If a feature really needs different English for an existing key, change it in en.json and mark that
  row `Changed` in the sheet so Nicholas sees it.
* Changed a template or anything that ends up on a graphic? Run `npm run render-diff`: it lists every
  template whose text or markup changed against the last commit (expect only the ones you meant to
  change) and any graphics string the test data never draws. It can't see English left in the code,
  so also search `src/templates` for quoted English after template work.
* The review sheet: "DMV graphics maker: text review",
  https://docs.google.com/spreadsheets/d/1gT9-9oXm7WYcHyodz0Ezk-k_qzvuONRdSIA_3WdFMRM/edit
  (Strings tab; how to write rows: "Updating the sheet" in src/i18n/README.md). Updating it is part of
  the same task as the code change, not a later step. Mention the new rows to Nicholas when you finish.

## A new regulation set (Pokémon Champions M-A, M-B, …)

Everything that depends on the regulation set, in order. Done for M-D on 2026-12-01 (steps 1-4) and 2026-12-02
(steps 5-6, the day Showdown added it; Showdown also had Porygon-Z, Mega Latias/Latios + their stones, which
Serebii's list didn't). Step 7 waits until the new ladder has a few hundred games.

1. **What it adds.** Serebii's page for the set (`serebii.net/pokemonchampions/rankedbattle/regulationm-<x>.shtml`:
   "Newly Useable Pokémon", "Newly Added Items") is the most complete. The official page
   (champions-news.pokemon-home.com) names only the headline Pokémon; Mega Stone names: MetaVGC
   (`metavgc.com/regulations/regulationm-<x>`). So far every set only adds; if one removes something, the
   legal list in step 3 needs a "removed" list too.
2. **Format option.** `src/data/options.ts`: add `'VGC 20xx - Regulation M-<X>'` at the top of `FORMATS` (the newest
   is the default for new events) and to `FORMAT_KEYS`; name it like Showdown does ("VGC 2026 Reg M-C" = season
   2026 for every M set so far). Add `term.format.reg20xxM<X>` to `src/i18n/en.json` + `notes.json`, run
   `npm run i18n:sync`, add the sheet row (Status `New`; see src/i18n/README.md). The Limitless import (matches the
   "Regulation M-<X>" ending) and the Trading Card Modern regulation mark ("M-D") follow the name by themselves.
3. **Legal list for both readers.** `public/data/champions-legal.json` → `added["M-<X>"]`: `species` =
   Showdown ids (lower case, no punctuation: `tatsugiridroopy`, `greninjabond`, `heatranmega`), forms and Megas
   too; `items` = item names the same way (`choicespecs`, `heatranite`). Check each id: species (not Megas) = a name in
   `public/data/team-scan.json` → `species[i][0]` with punctuation dropped; items = a name in `src/data/items.json`.
   Both readers (team list: src/lib/teamSheet.ts; Champions screenshot: src/lib/teamScan.ts) get base + every added
   set up to the event's set from `loadLegalIds(format)` in src/lib/legal.ts; a missing entry is read as something
   similar ("Choice Specs" -> Choice Scarf), so this step matters most. Only Champions sets ("Regulation M-<X>",
   `isChampionsFormat`) are limited: for Custom and Scarlet/Violet formats the team list reader uses no legal list
   and no popularity data (everything allowed equally); the screenshot reader always uses the newest Champions list
   (a Champions screenshot only shows Champions Pokémon).
4. **Pokémon, items, sprites.** New species / Megas / stones must be in `src/data/pokemon.json` and `items.json`
   (with the stone's `mega` mapping, which picks the Mega sprite). If missing: `npm run data` (PokeAPI + Showdown).
5. **Move pools** (screenshot import + team list reader rule species in or out by moves). `public/data/team-scan.json`
   uses Showdown's Champions move pools (`data/mods/champions/learnsets.ts` on GitHub) for Champions Pokémon and
   Scarlet/Violet ones for the rest. Showdown adds a new set some time after launch (M-D: the morning it came out).
   It's there when `config/formats.ts` on GitHub has "[Gen 9 Champions] VGC 20xx Reg M-<X>" and
   `https://pokemonshowdown.com/ladder/gen9championsvgc20xxregm<x>.json` /
   `https://replay.pokemonshowdown.com/search.json?format=gen9championsvgc20xxregm<x>bo3` return games
   (play.pokemonshowdown.com/data/formats.js lags behind; don't go by it). Then do steps 5 and 6 together: copy `public/data/team-scan.json` somewhere
   (scratchpad), run `npm run data -- --scan` (only rebuilds team-scan.json; prints how many Pokémon got Champions
   move pools), and compare old vs new with
   `node scripts/check-screenshot-species.mjs ../vgc-bot/data/teams.json <old copy> public/data/team-scan.json --format "VGC 20xx - Regulation M-<X>"`
   (replays the screenshot reader's species scoring on real teams; the right count must not drop. 12/1, M-C
   pools: 1749 -> 1764 of 1800; 12/2, M-D pools: 1764). Until Showdown has the set, the new Pokémon use their Scarlet/Violet move pools.
6. **Check everything against Showdown** once it has the set: `node scripts/check-legal.mjs`. It compares
   - Pokémon: base + every `added` set vs `data/mods/champions/formats-data.ts` (species without `isNonstandard`).
     Anything Showdown has that we don't goes into `added` for the new set. (Cosmetic forms like Vivillon patterns
     are only in ours; that's fine.)
   - Items: the same vs main `data/items.ts` + the Champions changes. Must match both ways. Showdown's previous-set
     format lists the new set's items as its `banlist` in `config/formats.ts`, a handy cross-check.
   - Moves: every move legal in Champions or in a Champions move pool must be in team-scan.json's move list, or
     neither reader can read it (Champions brings back moves Scarlet/Violet marks 'Unobtainable', e.g. Corrosive
     Gas, Burn Up, Power Shift; build-data.mjs keeps those). It also lists Champions-only moves (none so far);
     a new one would need adding to the move list in buildTeamScan().
   Showdown's files mix data and code, so scripts/showdown.mjs reads them as text (`tsTable` for plain data like
   learnsets/formats-data, `tsEntries` + `withMod` for moves/items); nothing from Showdown is run. Ends with
   "All in step with Showdown." when done. Showdown moves the previous set to `data/mods/championsreg<x>` sometimes.
7. **Popularity prior.** `public/data/usage.json` (which Pokémon / items real teams use) is from 300 M-C teams.
   Only the team list reader uses it, for Champions sets: when a messy read fits two Pokémon or items about
   equally it leans to the one more players use, and to the items each Pokémon usually holds; clear writing
   always wins. Refresh once the new set's Bo3 ladder has a few hundred games: the harvest OVERWRITES the bot's
   `vgc-bot/data/teams.json` (its training data), so copy that file first (e.g. `teams-m-c.json`) and say so to
   Nicholas. In `vgc-bot/src/harvest-teams.ts` set `FORMAT` to the new ladder
   (e.g. `gen9championsvgc2026regmdbo3`), `npm run harvest -- 300` there, then here
   `node scripts/build-usage.mjs ../vgc-bot/data/teams.json "<about: which set, how many teams, when>"`.
8. **Test.** Typecheck + `npm run lint`. Team list reader: `./sheet-test.sh` in `For Claude/Code/test teamsheets`,
   open `http://localhost:5173/__sheet-test/index.html?format=VGC%202026%20-%20Regulation%20M-<X>` and the same
   with the previous set (scores must not drop), then `./sheet-test.sh clean`. Quick check of new entries in the
   dev page console: `(await import('/src/lib/teamSheet.ts')).identifyRows(['Latios','Timid','Levitate','Choice Specs','Draco Meteor'], 'VGC 2026 - Regulation M-D')`
   (rows = Pokémon, nature, ability, item, moves; try typos too; also a re-enabled move like Corrosive Gas). Screenshot
   reader: the check in step 5. Render the Trading Card Modern (Champion) with the new format. Write the new set's
   results into this list (the "Done for" line and the numbers in steps 5 and 8).
