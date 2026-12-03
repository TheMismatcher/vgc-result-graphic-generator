# mismatched.gg home page

The front page of mismatched.gg, in the generator's Mosaic style: the Mismatched logo and a card for
each tool.

- **Graphics Generator** → `/graphics/` (this repo). `generator-preview.jpg` is the Comic Book Top Cut
  drawn with the sample tournament.
- **DMV Invitational standings** → `/dmv-invitational` (repo `dmv-invitational-standings`; no trailing
  slash, its file paths are written as `dmv-invitational/…`). The card
  shows the live top 5, read from the same Google Sheet as the standings page.
- **Calendar**: coming soon, not a link yet.
- **Ko-fi** panel: set `LINKS.kofi` at the top of the script in `index.html`.
- **Credits** (`credits/index.html`, at `/credits/`, linked from the footer): the people, data and art
  sources, libraries and fonts, and how to reach Nicholas and Tovah on Discord. Its paths are absolute (`/fonts`,
  `/brand`…) because DigitalOcean serves it at `/credits` without the trailing slash.
- **Page not found** (`404.html`): DigitalOcean's static sites serve `404.html` (the default error document)
  for any address the component doesn't have, so it needs no spec change. It shows at the address that was
  asked for, so its paths are absolute. A Gen 1 battle with MISSINGNO. (menu: Home, Graphics, Standings, Run =
  go back) on a Mosaic wall where every tile is a MissingNo. form: Red/Blue and Yellow glitch blocks, Ghost,
  Kabutops and Aerodactyl Fossils (also their Japanese Red/Green versions). The sprites are pixel for pixel
  from the games (`scripts/home-missingno.json`: pret/pokered for the Ghost and fossils, Bulbagarden Archives
  for the glitch blocks); `npm run home:missingno` writes them to `missingno.svg`, one path per Game Boy shade,
  coloured by the page. Drawn only at 1x/2x/3x so pixels stay square. Font: Press Start 2P (`fonts/`).
  The way in from the home page: on each visit one random wall tile there is a MissingNo. form linking to
  `/missingno` (no such page, so the 404 shows). Any tile with even a sliver not under a card: the rest shows
  through the card like the other tiles, and the link covers only the free part. `placeEgg()` in `index.html`.
- **`site.js`**, shared by all three pages: the text helpers (`t()`, language, `?ids`) and the tile wall (`MONS`, `SEED`,
  `drawWall()`).

Plain static files, no build step. It lives in this repo so it shares the generator's string catalog.

- **Text:** every string is a `ui.home.*` key (or another catalog key, like the tab names on the
  Graphics card) in `src/i18n/en.json`, with notes in `notes.json`, reviewed in the same sheet. Change
  the English in en.json, then `npm run i18n:home` writes it into the page. `npm run lint` fails if the
  page is out of date or has text with no key. `?ids` shows each string's key. See
  `scripts/i18n/home.mjs`.
- **Tile wall:** a fixed list of Pokémon (`MONS`, HOME renders in `sprites/`, copied from
  `public/sprites/home`) and a fixed seed, so it looks the same on every visit. The page draws vector
  outlines from `wall.svg`, not the PNGs: after adding or changing a sprite, run `npm run home:wall`.
  (CSS masks with the PNGs cost Safari / iPhone about 50 MB; the outlines about 9 MB.) The wall is
  built once and only rebuilt when its number of rows (in blocks of 8) or columns changes.
- `brand/` holds copies of the placeholder logo from `public/brand/`; replace both when the real logo
  is ready.
- Settings at the top of the script: `LINKS`, `SHOW` (players in the preview), `CUT`, `SHEET`; the wall's `MONS` and `SEED` are in `site.js`.

## Hosting (DigitalOcean App Platform)

Everything is one app. Each part is its own component, and the app sends each path to the right one:

| Path                | Component                                                 |
| ------------------- | --------------------------------------------------------- |
| `/api`              | proxy function (already live)                             |
| `/dmv-invitational` | standings static site (already live)                      |
| `/graphics`         | generator static site, this repo (**currently `/`**)      |
| `/`                 | this home page: this repo, `home/` folder (**new**)       |

DigitalOcean strips the prefix before handing the request to the component, and doesn't add a trailing
slash. The generator adds the slash itself (script at the top of its `index.html`), so its relative
file paths work at `/graphics`. The standings page instead writes its paths as `dmv-invitational/…`,
which work at `/dmv-invitational` without the slash, so link to it without one.

### Steps

1. Push this repo (generator at /graphics: trailing-slash script; header logo links home).
2. In the app: Settings → App Spec → Edit. Add the home page as a second static site from this repo
   (source folder `home`, no build) and change the generator's route from `/` to `/graphics`. Component
   names below are examples; keep the names the spec already uses.

```yaml
static_sites:
  - name: home
    github:
      repo: TheMismatcher/vgc-result-graphic-generator
      branch: main
      deploy_on_push: true
    source_dir: home
    output_dir: /
  # …the generator and standings sites stay as they are

ingress:
  rules:
    - component: { name: proxy }
      match: { path: { prefix: /api } }
    - component: { name: dmv-invitational-standings }
      match: { path: { prefix: /dmv-invitational } }
    - component: { name: vgc-result-graphic-generator }
      match: { path: { prefix: /graphics } }   # was prefix: /
    - component: { name: home }
      match: { path: { prefix: / } }
```

3. After it deploys, check: `mismatched.gg` shows the cards with the live top 5;
   `mismatched.gg/graphics` opens the generator with its logo; `mismatched.gg/dmv-invitational` still shows
   the logo and Montserrat; the generator's Event Results tab still loads an
   RK9 link (proxy at `/api`).

Saved work in the generator survives the move: browsers keep it per site (mismatched.gg), not per path.

## Credits

Pokémon and all related names © Nintendo / Creatures Inc. / GAME FREAK inc. / The Pokémon Company.
Non-commercial fan site, not affiliated with or endorsed by them. Font: Montserrat (SIL Open Font License).
