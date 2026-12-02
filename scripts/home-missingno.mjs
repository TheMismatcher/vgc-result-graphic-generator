// Turns the MissingNo. pixel sprites (scripts/home-missingno.json) into home/missingno.svg, the symbols the 404
// page's tile wall and battle box draw with <use href="/missingno.svg#<id>">.
//
//   npm run home:missingno
//
// Each symbol is the 56x56 Gen 1 sprite box (smaller sprites centred and bottom-aligned, as in the games) with one
// path per Game Boy shade: 1 light, 2 dark, 3 black (shade 0 = white is left empty, so the tile shows through).
// The page colours them (--s1, --s2, --s3), so the same sprite takes each tile's tint. Pixels are whole units: draw the box at a whole
// multiple of 56 px to keep them square.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const { forms } = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/home-missingno.json'), 'utf8'))
const BOX = 56

const symbols = forms.map(({ id, name, rows }) => {
  const w = rows[0].length, h = rows.length
  const dx = Math.floor((BOX - w) / 2), dy = BOX - h
  const paths = { 1: '', 2: '', 3: '' }
  rows.forEach((row, y) => {
    // One rectangle per run of the same shade along the row.
    for (let x = 0; x < row.length;) {
      const shade = row[x]
      let end = x + 1
      while (end < row.length && row[end] === shade) end++
      if (shade !== '0') paths[shade] += `M${x + dx} ${y + dy}h${end - x}v1h${x - end}z`
      x = end
    }
  })
  // Colours come from --s1/--s2/--s3 on the <svg> that uses the symbol (custom properties reach into <use>, the
  // page's CSS selectors don't).
  const body = [1, 2, 3].filter((s) => paths[s]).map((s) => `<path style="fill:var(--s${s})" d="${paths[s]}"/>`).join('')
  // The name is a comment, not a <title>: a title would pop up as an English tooltip over the page.
  return `<!-- ${name} -->\n<symbol id="${id}" viewBox="0 0 ${BOX} ${BOX}">${body}</symbol>`
})

const out = `<svg xmlns="http://www.w3.org/2000/svg">\n<!-- Written by npm run home:missingno from scripts/home-missingno.json. Don't edit by hand. -->\n${symbols.join('\n')}\n</svg>\n`
fs.writeFileSync(path.join(ROOT, 'home/missingno.svg'), out)
console.log(`home/missingno.svg: ${forms.length} forms, ${(out.length / 1024).toFixed(1)} KB.`)
