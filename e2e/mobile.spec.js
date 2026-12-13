/* global window, requestAnimationFrame */
import { test, expect, button, choose, current, start, checkScene, capture, hitTargets } from './game.js'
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
