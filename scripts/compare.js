/* global document,window,requestAnimationFrame */
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import config from '../playwright.config.js'
import { base } from './settings.js'

const original = resolve(process.argv[2] || '../original/dist')
const hashes = {
  'game.js': '44b572f0acef0d78d700239fa0c77bd6f0462f9643082662d32c0bbbbdb9e9b8',
  'index.html': 'c6aa4d7445ccd1a01cae6c867a5e5d8aedc22806853c49c28182691d7afba73a',
  'mobile.css': '89fa04912027e7bf009905e85211e205e219d4f370625c0d1c2d040655f4c7cc',
  'licenses.txt': '9387d651984b1c91ff7ba04eb2800ba407e1182ffdc318b867409c52f6373566',
}
function hash(content) {
  return createHash('sha256').update(content).digest('hex')
}
for (const [path, sha] of Object.entries(hashes))
  assert.equal(hash(readFileSync(resolve(original, path))), sha, path)
const db = JSON.parse(readFileSync('e2e/fixtures/site-v8.json'))
const browser = await chromium.launch(config.use.launchOptions)
let server
// Pin the simulation clock, including fan rotation, on both sides. Compare rendered
// pixels within a single browser process instead of keeping driver-specific snapshots.
async function render(url, viewport, hasTouch) {
  const page = await browser.newPage({ viewport, hasTouch, isMobile: hasTouch })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript((value) => {
    localStorage.setItem('haven', JSON.stringify(value))
    // Keep native browser frame boundaries so the compositor cannot clear
    // the drawing buffer between the game's render and the comparison read.
    const next = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) => next(() => callback(32))
  }, db)
  await page.goto(url)
  const click = async (name) => page.getByRole('button', { name, exact: true }).evaluate((el) => el.click())
  const result = {}
  async function frame(name) {
    const png = await page.evaluate(
      () =>
        new Promise((resolve) => {
          window.dispatchEvent(new Event('resize'))
          requestAnimationFrame(() => resolve(document.querySelector('canvas').toDataURL('image/png')))
        }),
    )
    assert(png.length > 25000, 'Empty render in ' + name)
    const layout = await page.evaluate(() =>
      Array.from(document.querySelectorAll('button,canvas,dialog[open],#hint'))
        .filter((el) => el.getClientRects().length)
        .map((el) => {
          const b = el.getBoundingClientRect()
          return [
            el.getAttribute('aria-label') || el.id || el.tagName,
            ...[b.x, b.y, b.width, b.height].map(Math.round),
          ]
        }),
    )
    result[name] = {
      canvas: hash(Buffer.from(png.split(',')[1], 'base64')),
      layout: hash(JSON.stringify(layout)),
      elements: layout.length,
    }
  }
  await frame('title')
  await click('Continue')
  await click('Furnish')
  await frame('builder')
  if (!hasTouch) {
    await click('Up a floor')
    await frame('surface')
    await click('Down a floor')
  }
  await click('Explore')
  await frame('explore')
  assert.equal(
    new Set(Object.values(result).map((row) => row.canvas)).size,
    Object.keys(result).length,
    'A repeated capture would hide a missing render',
  )
  assert.deepEqual(errors, [])
  await page.close()
  return result
}
try {
  server = await preview({ preview: { host: '127.0.0.1', port: 4199, strictPort: true }, logLevel: 'error' })
  const ref = pathToFileURL(resolve(original, 'index.html')).href
  const candidate = 'http://127.0.0.1:4199' + base
  for (const [width, height, hasTouch] of [
    [1440, 900, false],
    [390, 844, true],
    [844, 390, true],
  ]) {
    const viewport = { width, height }
    const first = await render(ref, viewport, hasTouch)
    const second = await render(candidate, viewport, hasTouch)
    for (const [name, value] of Object.entries(first)) {
      const match = JSON.stringify(value) === JSON.stringify(second[name])
      console.log(JSON.stringify({ viewport, name, match, original: value, migration: second[name] }))
      if (!match) process.exitCode = 1
    }
  }
} finally {
  await browser.close()
  if (server) await server.close()
}
