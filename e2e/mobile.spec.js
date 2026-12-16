/* global window, requestAnimationFrame */
import { test, expect, button, choose, current, start, checkScene, capture, hitTargets } from './game.js'
import { OrthographicCamera, Vector3 } from 'three'
import { frameBuilder } from '../src/camera.js'
const portrait = { width: 390, height: 844 }
const landscape = { width: 844, height: 390 }
test.use({ hasTouch: true, isMobile: true, deviceScaleFactor: 1, viewport: portrait })
async function view(page) {
  // Flush through the existing lifecycle save handler, without modifying game state.
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  return (await current(page)).view
}
function touch(session) {
  return async (type, ...points) =>
    session.send('Input.dispatchTouchEvent', {
      type: 'touch' + type,
      touchPoints: points.map(([x, y, id]) => ({ x, y, id })),
    })
}
test('portrait and landscape retain the same shelter, unobstructed tools and mobile walking', async ({
  page,
}, info) => {
  await start(page, true)
  await button(page, 'Furnish').tap()
  const items = (await current(page)).levels[0].items
  for (const [name, viewport] of [
    ['portrait', portrait],
    ['landscape', landscape],
  ]) {
    await page.setViewportSize(viewport)
    await hitTargets(page, [
      'Game menu',
      'Explore',
      'Camera controls',
      'Levels',
      'Build',
      'Furnish',
      'Next furniture page',
    ])
    await checkScene(page, info, name)
    await capture(page, info, 'haven-' + name)
    expect((await current(page)).levels[0].items).toEqual(items)
  }
  await button(page, 'Explore').tap()
  await hitTargets(page, ['Build', 'Jump', 'Interact', 'Pause'])
  await checkScene(page, info, 'mobile-explore')
  await capture(page, info, 'haven-mobile-explore')
  const startView = await view(page)
  const pad = await page.locator('#stick').boundingBox()
  const x = pad.x + pad.width / 2,
    y = pad.y + pad.height / 2
  const dispatch = touch(await page.context().newCDPSession(page))
  await dispatch('Start', [x, y, 1], [510, 170, 2])
  await dispatch('Move', [x, y - 38, 1], [560, 190, 2])
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      ),
  )
  await dispatch('End')
  const endView = await view(page)
  expect(endView.pos[2]).toBeGreaterThan(startView.pos[2])
  expect(Math.abs(endView.yaw - startView.yaw)).toBeGreaterThan(0.01)
  await button(page, 'Build').tap()
  await expect(button(page, 'Explore')).toBeVisible()
})
test('native pinch, pan, twist and cancellation never dig, one tap digs once', async ({ page }) => {
  await start(page)
  const dispatch = touch(await page.context().newCDPSession(page))
  const original = await view(page)
  for (const reverse of [false, true]) {
    const ids = reverse ? [2, 1] : [1, 2]
    await dispatch('Start', [160, 415, ids[0]], [230, 415, ids[1]])
    await dispatch('Move', [140, 420, ids[0]], [262, 455, ids[1]])
    await dispatch(reverse ? 'Cancel' : 'End')
    const now = await view(page)
    expect(now.zoom).toBeGreaterThan(original.zoom)
    expect(Math.abs(now.angle - original.angle)).toBeGreaterThan(0.1)
    expect(now.pan).not.toEqual(original.pan)
    expect((await current(page)).levels[0].rows).toEqual([])
  }
  await choose(page, 'Camera controls', 'Center')
  await expect.poll(async () => Math.abs((await view(page)).zoom - 1)).toBeLessThan(0.005)
  await page.touchscreen.tap(195, 421)
  const l = (await current(page)).levels[0]
  expect(l.rows.reduce((n, row) => n + (row || 0).toString(2).split('1').length - 1, 0)).toBe(1)
  await button(page, 'Up a floor').tap()
  await dispatch('Start', [160, 415, 1], [230, 415, 2])
  await dispatch('Cancel')
  await expect(page.locator('dialog')).not.toBeVisible()
})

test('mobile room draft supports hold-drag, corner resizing, cancellation and explicit build', async ({ page }, info) => {
  await start(page)
  await choose(page, 'Dig entire floor', 'Room')
  const dispatch = touch(await page.context().newCDPSession(page))
  const point = async (x, z) => {
    const p = await current(page), v = await view(page)
    const { width, height } = page.viewportSize()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.05, 120)
    frameBuilder(camera, p.levels[0], {
      ...v, compact: true, atTitle: false, pan: new Vector3(...v.pan),
      innerWidth: width, innerHeight: height,
    })
    const projected = new Vector3(x, 0, z).project(camera)
    return [(projected.x + 1) * width / 2, (1 - projected.y) * height / 2]
  }
  const baseline = (await current(page)).levels[0]
  const unchanged = async () => {
    const floor = (await current(page)).levels[0]
    expect(floor.items).toEqual(baseline.items)
    expect(floor.paint).toEqual(baseline.paint)
  }
  const a = await point(-2.5, -1.5), b = await point(1.5, 1.5), c = await point(2.5, 2.5)
  await dispatch('Start', [...a, 1])
  // Hold long enough to exercise native long-press behavior before dragging.
  await page.waitForTimeout(650)
  await dispatch('Move', [...b, 1])
  await dispatch('End')
  await expect(page.locator('#room-dimensions')).toHaveText('5 × 4 m')
  await expect(button(page, 'Confirm room')).toBeEnabled()
  await unchanged()
  await dispatch('Start', [...b, 1])
  await dispatch('Move', [...c, 1])
  await dispatch('End')
  await expect(page.locator('#room-dimensions')).toHaveText('6 × 5 m')
  await unchanged()
  await dispatch('Start', [...c, 1])
  await dispatch('Move', [...b, 1])
  await dispatch('Cancel')
  await expect(page.locator('#room-dimensions')).toHaveText('6 × 5 m')
  await unchanged()
  await button(page, 'Cancel room').tap()
  await expect(button(page, 'Confirm room')).toHaveCount(0)
  await unchanged()
  await page.touchscreen.tap(...a)
  await expect(page.locator('#room-dimensions')).toHaveText('4 × 3 m')
  await unchanged()
  await button(page, 'Wall material').tap()
  await button(page, 'Cancel').tap()
  await expect(page.locator('#room-dimensions')).toHaveText('4 × 3 m')
  await expect(button(page, 'Confirm room')).toBeEnabled()
  await button(page, 'Wall material').tap()
  await button(page, 'Concrete').tap()
  await expect(page.locator('#room-dimensions')).toHaveText('4 × 3 m')
  await expect(button(page, 'Confirm room')).toBeEnabled()
  await unchanged()
  await checkScene(page, info, 'mobile-room-preview')
  await expect(page.locator('#room-dimensions')).toHaveText('4 × 3 m')
  await expect(button(page, 'Confirm room')).toBeEnabled()
  await capture(page, info, 'mobile-room-preview')
  await button(page, 'Confirm room').tap()
  await expect(button(page, 'Confirm room')).toHaveCount(0)
  const built = (await current(page)).levels[0]
  expect(built.items.filter(o => o.k === 'Door')).toHaveLength(1)
  expect(built.items.every(o => o.build === 'Concrete')).toBe(true)
  expect(Object.keys(built.paint)).toHaveLength(12)
  await button(page, 'Undo').tap()
  await unchanged()
  await button(page, 'Redo').tap()
  expect((await current(page)).levels[0].items).toEqual(built.items)
  await page.reload()
  await choose(page, 'Continue')
  expect((await current(page)).levels[0].items).toEqual(built.items)
})
test('touch room preview cannot construct on unexcavated ground or from a two-finger gesture', async ({ page }) => {
  await start(page)
  await choose(page, 'Room')
  await page.touchscreen.tap(195, 421)
  await expect(button(page, 'Confirm room')).toBeDisabled()
  await expect(page.locator('#hint')).toContainText('Dig the entire area first')
  expect((await current(page)).levels[0].items).toEqual([])
  await button(page, 'Cancel room').tap()
  const dispatch = touch(await page.context().newCDPSession(page))
  await dispatch('Start', [160, 415, 1], [230, 415, 2])
  await dispatch('Move', [140, 420, 1], [260, 450, 2])
  await dispatch('End')
  await expect(button(page, 'Confirm room')).toHaveCount(0)
  expect((await current(page)).levels[0].items).toEqual([])
})
