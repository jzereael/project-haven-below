/* global window */
import { OrthographicCamera, Vector3 } from 'three'
import { frameBuilder } from '../src/camera.js'
import {
  test,
  expect,
  button,
  choose,
  current,
  readDB,
  start,
  checkScene,
  capture,
  hitTargets,
  saved,
} from './game.js'

test('a new game can dig, fit an entrance, construct, furnish, recolor, undo and unlock B2', async ({
  page,
}, info) => {
  await start(page)
  await hitTargets(page, ['Explore', 'Game menu', 'Levels', 'Furnish', 'Dig entire floor'])
  await checkScene(page, info, 'undug')
  await choose(page, 'Dig entire floor', 'Wall', 'Fit entrance')
  let data = await current(page)
  expect(data.levels[0].items.map((o) => o.k)).toEqual(['Wall', 'Door'])
  await choose(page, 'Room')
  const { width, height } = page.viewportSize()
  const center = [width / 2, height / 2]
  await page.mouse.click(...center)
  data = await current(page)
  expect(data.levels[0].items.filter((o) => o.k === 'Door')).toHaveLength(2)
  expect(Object.keys(data.levels[0].paint)).toHaveLength(12)
  await choose(page, 'Furnish', 'Chair')
  await page.mouse.click(...center)
  const chair = (await current(page)).levels[0].items.at(-1)
  expect(chair.k).toBe('Chair')
  await page.mouse.click(...center)
  await expect(page.locator('#toast')).toContainText('clear, excavated')
  expect((await current(page)).levels[0].items.filter((o) => o.k === 'Chair')).toHaveLength(1)
  await choose(page, 'Select')
  await page.mouse.click(center[0], center[1] - 14)
  await expect(page.locator('#edit')).toContainText('Chair')
  const color = page.locator('input[type=color]')
  await color.fill('#887766')
  await choose(page, 'Rotate')
  expect((await current(page)).levels[0].items.at(-1)).toMatchObject({ r: 1, c: '#887766' })
  await choose(page, 'Undo')
  expect((await current(page)).levels[0].items.at(-1)).toMatchObject({ r: 0, c: '#887766' })
  await choose(page, 'Redo', 'Unlock B2')
  await expect(button(page, 'Levels')).toContainText('Level B2')
  await choose(page, 'Up a floor', 'Customize entrance', 'Hillside', 'Vault', 'Build B1')
  expect((await current(page)).entry).toMatchObject({ style: 'Hillside', door: 'Vault' })
  await page.reload()
  await choose(page, 'Continue')
  const restored = await current(page)
  expect(restored.levels).toHaveLength(2)
  expect(restored.levels[0].items.at(-1)).toMatchObject({ r: 1, c: '#887766' })
})

test('original save loads into real 3D, plays in first person and restores independent checkpoints', async ({
  page,
}, info) => {
  await start(page, true)
  const original = saved.projects[0]
  expect((await current(page)).levels[0].items).toEqual(original.levels[0].items)
  await choose(page, 'Furnish')
  await checkScene(page, info, 'furnished')
  await capture(page, info, 'haven-builder')
  const viewport = page.viewportSize()
  await page.mouse.move(viewport.width / 2, viewport.height / 2)
  await button(page, 'Explore').press('Enter')
  await expect(page.locator('#back')).toBeVisible()
  expect((await current(page)).view.walking).toBe(true)
  // Pointer lock can deliver a late synthetic movement delta in headless Chromium.
  // Aim using the public input handler and wait for the actual interaction prompt,
  // rather than assuming one frame is sufficient after acquiring pointer lock.
  const aimAtTable = async () => {
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
    const facing = (await current(page)).view
    const radiansPerPixel = (await readDB(page)).sense * 0.0012
    await page.locator('canvas').dispatchEvent('pointermove', {
      pointerType: 'mouse',
      buttons: 1,
      movementX: Math.round((facing.yaw - (Math.PI + 0.92)) / radiansPerPixel),
      movementY: Math.round((facing.pitch + 0.27) / radiansPerPixel),
    })
    await expect(page.locator('#prompt')).toContainText('Inspect Table', { timeout: 1200 })
  }
  await expect(aimAtTable).toPass({ timeout: 12000 })
  await checkScene(page, info, 'first-person')
  await capture(page, info, 'haven-explore')
  await expect(aimAtTable).toPass({ timeout: 12000 })
  await page.keyboard.press('e')
  await expect(page.locator('#toast')).toContainText('Dining table for four')
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  const initial = (await current(page)).view
  expect(initial.yaw).toBeCloseTo(Math.PI + 0.92, 2)
  expect(initial.pitch).toBeCloseTo(-0.27, 2)
  await page.keyboard.down('w')
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0
        function count() {
          if (++frames >= 6) resolve()
          else window.requestAnimationFrame(count)
        }
        window.requestAnimationFrame(count)
      }),
  )
  await page.keyboard.up('w')
  await page.keyboard.press('Control+s')
  await choose(page, 'New Save', 'Save')
  expect((await readDB(page)).saves).toHaveLength(saved.saves.length + 1)
  const moved = (await current(page)).view.pos
  const dx = moved[0] - initial.pos[0],
    dz = moved[2] - initial.pos[2]
  expect(-dx * Math.sin(initial.yaw) - dz * Math.cos(initial.yaw)).toBeGreaterThan(0.02)
  await page.keyboard.press('b')
  await expect(button(page, 'Explore')).toBeVisible()
  await choose(page, 'Game menu', 'Load Game', 'Before migration')
  const db = await readDB(page)
  expect(db.projects).toHaveLength(2)
  expect(db.saves.at(-1)).toEqual(saved.saves[0])
  expect(db.projects[db.slot].levels[0].items).toEqual(original.levels[0].items)
  await choose(page, 'Up a floor')
  await checkScene(page, info, 'surface')
  await capture(page, info, 'haven-surface')
})

test('a malformed save is reported and left untouched', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('haven', '{broken'))
  await page.goto('./')
  await expect(page.getByRole('alert')).toContainText('Saving is disabled')
  await choose(page, 'New Game', 'Start Game')
  await expect(page.getByRole('alert')).toContainText('Could not save')
  expect(await page.evaluate(() => localStorage.getItem('haven'))).toBe('{broken')
})

test('new furniture thumbnails, placement and saved items work in production', async ({ page }, info) => {
  await start(page)
  await choose(page, 'Dig entire floor', 'Furnish', 'Next furniture page', 'Next furniture page')
  const { width, height } = page.viewportSize()
  const names = ['Gaming Rig', 'Curved Gaming Rig', '65-inch TV', 'Steel Bunks', 'Kitchen Cupboard',
    'Corner Cupboard', 'Tall Cupboard', 'Bar Counter', 'Corner Bar', 'Bar Stool', 'Back Bar']
  for (const name of names) {
    // Find the catalogue page containing this asset, starting from page one.
    await choose(page, 'Furnish')
    for (let i = 0; i < 4 && !(await button(page, name).count()); i++)
      await choose(page, 'Next furniture page')
    await choose(page, name)
    const img = button(page, name).locator('img')
    expect(await img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true)
    await page.mouse.click(width / 2, height / 2)
    expect((await current(page)).levels[0].items.at(-1).k).toBe(name)
    if (name === 'Curved Gaming Rig' || name === 'Back Bar') await checkScene(page, info, name)
    if (name !== 'Back Bar') await choose(page, 'Undo')
  }
  await page.reload()
  await choose(page, 'Continue')
  expect((await current(page)).levels[0].items.at(-1).k).toBe('Back Bar')
})

test('nearby cupboard placement snaps to the existing counter and survives reload', async ({ page }) => {
  await start(page)
  await choose(page, 'Dig entire floor', 'Furnish')
  for (let i = 0; i < 5 && !(await button(page, 'Kitchen Cupboard').count()); i++)
    await choose(page, 'Next furniture page')
  await choose(page, 'Kitchen Cupboard')
  const { width, height } = page.viewportSize()
  await page.mouse.click(width / 2, height / 2)
  const project = await current(page)
  const first = project.levels[0].items.at(-1)
  expect(first.k).toBe('Kitchen Cupboard')
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0.05, 120)
  frameBuilder(cam, project.levels[0], {
    ...project.view,
    atTitle: false,
    compact: false,
    pan: new Vector3(...project.view.pan),
    innerWidth: width,
    innerHeight: height,
  })
  const point = new Vector3(first.x + 1.21, 0, first.z + 0.07).project(cam)
  await page.mouse.click((point.x + 1) * width / 2, (1 - point.y) * height / 2)
  const items = (await current(page)).levels[0].items
  expect(items).toHaveLength(2)
  expect(items[1].x - items[0].x).toBeCloseTo(1, 5)
  expect(items[1].z).toBeCloseTo(items[0].z, 5)
  await page.reload()
  await choose(page, 'Continue')
  expect((await current(page)).levels[0].items).toEqual(items)
})

test('kitchen appliance catalogue renders, places and persists new modular pieces', async ({ page }, info) => {
  await start(page)
  await choose(page, 'Dig entire floor')
  const { width, height } = page.viewportSize()
  for (const name of ['Kitchen Range', 'Built-in Oven', 'Microwave Counter', 'Dishwasher', 'Kitchen Island', 'Breakfast Counter']) {
    await choose(page, 'Furnish')
    for (let i = 0; i < 7 && !(await button(page, name).count()); i++)
      await choose(page, 'Next furniture page')
    await choose(page, name)
    expect(await button(page, name).locator('img').evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true)
    await page.mouse.click(width / 2, height / 2)
    expect((await current(page)).levels[0].items.at(-1).k).toBe(name)
    if (name === 'Kitchen Range' || name === 'Breakfast Counter') await checkScene(page, info, name)
    if (name !== 'Breakfast Counter') await choose(page, 'Undo')
  }
  await page.reload()
  await choose(page, 'Continue')
  expect((await current(page)).levels[0].items.at(-1).k).toBe('Breakfast Counter')
})

test('rotate beside an excavation edge adjusts the footprint and is undoable', async ({ page }) => {
  await start(page)
  await choose(page, 'Dig entire floor', 'Furnish', 'Sofa')
  const { width, height } = page.viewportSize()
  const project = await current(page)
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0.05, 120)
  frameBuilder(cam, project.levels[0], {
    ...project.view,
    atTitle: false,
    compact: false,
    pan: new Vector3(...project.view.pan),
    innerWidth: width,
    innerHeight: height,
  })
  const clickWorld = async (x, y, z) => {
    const p = new Vector3(x, y, z).project(cam)
    await page.mouse.click((p.x + 1) * width / 2, (1 - p.y) * height / 2)
  }
  await clickWorld(0, 0, 4.5)
  const before = (await current(page)).levels[0].items.at(-1)
  expect(before).toMatchObject({ k: 'Sofa', r: 0, x: 0, z: 4.5 })
  await choose(page, 'Select')
  await clickWorld(before.x, 0.5, before.z)
  await expect(page.locator('#edit')).toContainText('Sofa')
  await choose(page, 'Rotate')
  const after = (await current(page)).levels[0].items.at(-1)
  expect(after).toMatchObject({ r: 1, x: 0, z: 4 })
  await choose(page, 'Undo')
  expect((await current(page)).levels[0].items.at(-1)).toEqual(before)
  await choose(page, 'Redo')
  expect((await current(page)).levels[0].items.at(-1)).toEqual(after)
  await page.reload()
  await choose(page, 'Continue')
  expect((await current(page)).levels[0].items.at(-1)).toEqual(after)
})

test('joined wall corners render in first person with a production WebGL canvas', async ({ page }, info) => {
  const fixture = structuredClone(saved)
  const project = fixture.projects[fixture.slot]
  project.levels[0].items = [
    { k: 'Wall', x: -0.5, z: 0, r: 0, build: 'Plaster' },
    { k: 'Wall', x: -1.5, z: 0, r: 0, build: 'Plaster' },
    { k: 'Wall', x: 0, z: 0.5, r: 1, build: 'Plaster' },
    { k: 'Wall', x: 0, z: 1.5, r: 1, build: 'Plaster' },
  ]
  project.spawn = { k: 'Spawn', level: 0, x: -0.6, z: -2 }
  await page.addInitScript((value) => {
    localStorage.setItem('haven', JSON.stringify(value))
  }, fixture)
  await start(page, true)
  await button(page, 'Explore').press('Enter')
  await expect(page.locator('#back')).toBeVisible()
  expect((await current(page)).view.walking).toBe(true)
  await checkScene(page, info, 'joined-wall-first-person')
  await capture(page, info, 'joined-wall-first-person')
})

test('bathroom fixtures mount beside a wall and recreation furniture survives reload', async ({ page }, info) => {
  const fixture = structuredClone(saved)
  const project = fixture.projects[fixture.slot]
  project.levels[0].items = [-1.5, -0.5, 0.5, 1.5].map(x => ({ k: 'Wall', x, z: -2, r: 0 }))
  project.view = { ...project.view, level: 0, walking: false, surface: false, angle: 0.67, zoom: 1, pan: [0, 0, 0] }
  await page.addInitScript(value => {
    if (!localStorage.getItem('haven')) localStorage.setItem('haven', JSON.stringify(value))
  }, fixture)
  await start(page, true)
  // The legacy fixture already has a fully excavated B1; do not dig again.
  const currentProject = await current(page)
  const { width, height } = page.viewportSize()
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0.05, 120)
  frameBuilder(cam, currentProject.levels[0], {
    ...currentProject.view, atTitle: false, compact: false,
    pan: new Vector3(...currentProject.view.pan), innerWidth: width, innerHeight: height,
  })
  const placeAt = async (name, x, z) => {
    await choose(page, 'Furnish')
    for (let i = 0; i < 8 && !(await button(page, name).count()); i++) await choose(page, 'Next furniture page')
    await choose(page, name)
    expect(await button(page, name).locator('img').evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true)
    const p = new Vector3(x, 0, z).project(cam)
    await page.mouse.click((p.x + 1) * width / 2, (1 - p.y) * height / 2)
    const item = (await current(page)).levels[0].items.at(-1)
    expect(item.k).toBe(name)
    return item
  }
  const sink = await placeAt('Vanity Sink', -0.5, -1.58)
  expect(sink.z).toBeCloseTo(-1.605)
  const mirror = await placeAt('Wall Mirror', -0.5, -1.80)
  expect(mirror.x).toBeCloseTo(sink.x)
  expect(mirror.z).toBeCloseTo(-1.89)
  await placeAt('Wall Toilet', 0.5, -1.54)
  await placeAt('Dart Board', 1.5, -1.70)
  await placeAt('Billiards Table', 0, 1.5)
  await checkScene(page, info, 'bathroom-and-recreation')
  await capture(page, info, 'bathroom-and-recreation')
  const items = (await current(page)).levels[0].items
  await page.reload()
  await choose(page, 'Continue')
  expect((await current(page)).levels[0].items).toEqual(items)
})

test('living room furniture thumbnails and placements persist across reload', async ({ page }, info) => {
  await start(page)
  await choose(page, 'Dig entire floor')
  const { width, height } = page.viewportSize()
  for (const name of ['Sectional Seat', 'Sectional Corner', 'Sectional Chaise', 'Coffee Table', 'Side Table', 'Gaming Chair', 'Office Chair', 'Home Theatre Tower', 'Console Cabinet']) {
    await choose(page, 'Furnish')
    for (let i = 0; i < 8 && !(await button(page, name).count()); i++)
      await choose(page, 'Next furniture page')
    await choose(page, name)
    expect(await button(page, name).locator('img').evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true)
    await page.mouse.click(width / 2, height / 2)
    expect((await current(page)).levels[0].items.at(-1).k).toBe(name)
    if (name === 'Sectional Chaise' || name === 'Gaming Chair') await checkScene(page, info, name)
    if (name !== 'Console Cabinet') await choose(page, 'Undo')
  }
  await page.reload()
  await choose(page, 'Continue')
  expect((await current(page)).levels[0].items.at(-1).k).toBe('Console Cabinet')
})
