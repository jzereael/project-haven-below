import { OrthographicCamera, Vector3 } from 'three'
import { frameBuilder } from '../src/camera.js'
import { test, expect, button, choose, current, start } from './game.js'

async function projector(page) {
  const project = await current(page)
  const { width, height } = page.viewportSize()
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0.05, 120)
  frameBuilder(cam, project.levels[0], {
    ...project.view,
    atTitle: false,
    compact: false,
    pan: new Vector3(...project.view.pan),
    innerWidth: width,
    innerHeight: height,
  })
  return (x, z, y = 0) => {
    const p = new Vector3(x, y, z).project(cam)
    return [(p.x + 1) * width / 2, (1 - p.y) * height / 2]
  }
}

test('Shift-drag erase previews then clears room contents, finishes and spawn in one undoable edit', async ({ page }, info) => {
  await start(page)
  await choose(page, 'Top view', 'Dig entire floor', 'Room')
  const point = await projector(page)
  const a = point(-3.5, -1.5), b = point(-0.5, 1.5)
  await page.mouse.move(...a)
  await page.mouse.down()
  await page.mouse.move(...b, { steps: 6 })
  await page.mouse.up()
  await choose(page, 'Furnish', 'Chair')
  await page.mouse.click(...point(-2, 0))
  await page.mouse.click(...point(3, 0))
  await choose(page, 'Build', 'Spawn')
  await page.mouse.click(...point(-1, 0))
  const before = await current(page)
  const outside = before.levels[0].items.at(-1)
  expect(outside).toMatchObject({ k: 'Chair', x: 3, z: 0 })
  expect(before.levels[0].items.filter(o => o.k === 'Chair')).toHaveLength(2)
  expect(before.levels[0].items.some(o => o.k === 'Door')).toBe(true)
  expect(Object.keys(before.levels[0].paint)).toHaveLength(16)
  expect(before.spawn).toBeTruthy()

  const intact = async () => {
    const p = await current(page)
    expect(p.levels[0].items).toEqual(before.levels[0].items)
    expect(p.levels[0].paint).toEqual(before.levels[0].paint)
    expect(p.spawn).toEqual(before.spawn)
  }
  const drag = async () => {
    await page.keyboard.down('Shift')
    await page.mouse.move(...a)
    await page.mouse.down()
    await page.mouse.move(...b, { steps: 6 })
    // Selection remains active after releasing Shift.
    await page.keyboard.up('Shift')
    await expect(page.locator('#hint')).toContainText('Release to erase')
    await intact()
  }
  await page.keyboard.press('x')
  await expect(button(page, 'Erase')).toHaveClass('active')
  await drag()
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await intact()
  await drag()
  await page.screenshot({ path: info.outputPath('erase-area-preview.png') })
  await page.mouse.up()
  const after = await current(page)
  expect(after.levels[0].items).toEqual([outside])
  expect(after.levels[0].paint).toEqual({})
  expect(after.levels[0].rows).toEqual(before.levels[0].rows)
  expect(after.spawn).toBeNull()
  await page.keyboard.press('Control+z')
  await intact()
  await page.keyboard.press('Control+Shift+z')
  expect((await current(page)).levels[0].items).toEqual([outside])
  // An empty selection does not create a history entry.
  await page.keyboard.down('Shift')
  await page.mouse.move(...a)
  await page.mouse.down()
  await page.mouse.move(...b)
  await page.mouse.up()
  await page.keyboard.up('Shift')
  await choose(page, 'Undo')
  await intact()
  await choose(page, 'Redo')
  expect((await current(page)).levels[0].items).toEqual([outside])
  // The ordinary single-object erase still works and undo is independent.
  await page.mouse.click(...point(outside.x, outside.z, 0.45))
  expect((await current(page)).levels[0].items).toEqual([])
  await choose(page, 'Undo')
  expect((await current(page)).levels[0].items).toEqual([outside])
  await page.reload()
  await choose(page, 'Continue')
  expect((await current(page)).levels[0].items).toEqual([outside])
})

test('builder shortcuts select tools and M picks or moves existing objects without creating copies', async ({ page }) => {
  await start(page)
  await choose(page, 'Top view', 'Dig entire floor', 'Furnish', 'Chair')
  const point = await projector(page)
  await page.mouse.click(...point(-1, 0))
  await page.mouse.click(...point(2, 0))
  const original = (await current(page)).levels[0].items
  expect(original).toHaveLength(2)
  for (const [key, name] of [['g', 'Dig'], ['t', 'Room'], ['w', 'Wall'], ['f', 'Floor'], ['v', 'Select']]) {
    await page.keyboard.press(key)
    await expect(button(page, name)).toHaveClass('active')
  }
  await page.keyboard.press('m')
  await expect(button(page, 'Move tool')).toHaveClass('active')
  await page.mouse.click(...point(-1, 0, 0.45))
  await expect(page.locator('#hint')).toContainText('new position')
  await page.mouse.click(...point(2, 0))
  expect((await current(page)).levels[0].items).toEqual(original)
  await page.mouse.click(...point(-2, 1))
  const moved = (await current(page)).levels[0].items
  expect(moved).toEqual([{ ...original[0], x: -2, z: 1 }, original[1]])
  await page.keyboard.press('Control+z')
  expect((await current(page)).levels[0].items).toEqual(original)
  // M also immediately starts moving an already-selected item.
  await page.keyboard.press('v')
  await page.mouse.click(...point(2, 0, 0.45))
  await expect(page.locator('#edit')).toContainText('Chair')
  await page.keyboard.press('m')
  await expect(page.locator('#hint')).toContainText('new position')
  await page.keyboard.press('Escape')
  expect((await current(page)).levels[0].items).toEqual(original)
  await expect(button(page, 'Select')).toHaveClass('active')
  // The original selected-object Move button remains a one-shot edit.
  await page.mouse.click(...point(2, 0, 0.45))
  await choose(page, 'Move')
  await page.mouse.click(...point(3, 1))
  await page.mouse.click(...point(-1, 0, 0.45))
  await expect(page.locator('#hint')).toContainText('Select an object')
  expect((await current(page)).levels[0].items).toEqual([original[0], { ...original[1], x: 3, z: 1 }])
})
