/* global window, document, requestAnimationFrame, innerWidth, innerHeight */
import { test as base, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { version } from '../scripts/settings.js'
const json = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)))
export const saved = json('./fixtures/site-v8.json')
export { expect }
// Observe normal requests throughout startup, interaction and reload. Fail even on a late error.
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.stack || e.message))
    page.on('console', (m) => {
      if (m.type() === 'error' || /context lost|shader error/i.test(m.text())) errors.push(m.text())
    })
    page.on('requestfailed', (r) => errors.push(r.url() + ' ' + r.failure()?.errorText))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
    })
    page.on('request', (r) => {
      if (/^https?:/.test(r.url()) && !r.url().startsWith(baseURL)) errors.push('Off-base asset ' + r.url())
    })
    await use(page)
    expect(errors, 'JS exceptions, console errors, failed or off-base requests').toEqual([])
  },
})
export const button = (page, name) => page.getByRole('button', { name, exact: true })
export const choose = async (page, ...names) => {
  for (const n of names) await button(page, n).click()
}
export const readDB = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('haven')))
export const current = async (page) => {
  const d = await readDB(page)
  return d.projects[d.slot]
}
export async function start(page, fromSave = false) {
  if (fromSave)
    await page.addInitScript((value) => {
      if (!localStorage.getItem('haven')) localStorage.setItem('haven', JSON.stringify(value))
    }, saved)
  const response = await page.goto('./')
  expect(response.status()).toBe(200)
  await expect(page.locator('meta[name=haven-version]')).toHaveAttribute('content', version)
  await expect(page.locator('dialog.splash')).toBeVisible()
  if (fromSave) await choose(page, 'Continue')
  else await choose(page, 'New Game', 'Start Game')
  await expect(button(page, 'Explore')).toBeVisible()
  await expect(button(page, 'Levels')).toContainText('Level B1')
  await expect(page.locator('#info')).toContainText('Autosaved')
  await expect(page.locator('footer img')).toHaveCount(7)
  expect(
    await page.locator('footer img').evaluateAll((els) => els.every((i) => i.complete && i.naturalWidth > 0)),
  ).toBe(true)
}
// Ask the game for a normal resize frame. Read the framebuffer in the same frame,
// before Chromium discards the non-preserved drawing buffer. No game internals are exposed.
export async function checkScene(page, info, label) {
  const sample = await page.evaluate(async () => {
    const el = document.querySelector('canvas')
    const gl = el.getContext('webgl2')
    if (!gl || gl.isContextLost()) throw Error('Missing WebGL 2 context')
    window.dispatchEvent(new Event('resize'))
    return new Promise((resolve) =>
      requestAnimationFrame(() => {
        const w = gl.drawingBufferWidth,
          h = gl.drawingBufferHeight
        const pixels = new Uint8Array(w * h * 4)
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
        let opaque = 0
        const colors = new Set()
        for (let i = 0; i < pixels.length; i += 4 * 13) {
          if (pixels[i + 3] < 128) continue
          opaque++
          colors.add((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2])
        }
        resolve({
          webgl: gl.getParameter(gl.VERSION),
          w,
          h,
          canvasFits: el.clientWidth === innerWidth && el.clientHeight === innerHeight,
          coverage: opaque / Math.ceil((w * h) / 13),
          colors: colors.size,
          error: gl.getError(),
        })
      }),
    )
  })
  expect(sample.canvasFits).toBe(true)
  expect(sample.webgl).toMatch(/WebGL 2/)
  expect(sample.error).toBe(0)
  expect(sample.coverage).toBeGreaterThan(0.025)
  expect(sample.colors).toBeGreaterThan(80)
  console.log(label, JSON.stringify(sample))
  await info.attach(label + '-webgl', { body: JSON.stringify(sample), contentType: 'application/json' })
  return sample
}
export async function capture(page, info, label) {
  await expect(page.locator('#toast')).toBeEmpty()
  const path = info.outputPath(label + '.png')
  await page.screenshot({ path, animations: 'disabled' })
  await info.attach(label, { path, contentType: 'image/png' })
}
export async function hitTargets(page, names) {
  for (const name of names) {
    const target = button(page, name)
    await expect(target).toBeInViewport({ ratio: 0.93 })
    const free = await target.evaluate((el) => {
      const b = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
    })
    expect(free, name + ' is obstructed').toBe(true)
  }
}
