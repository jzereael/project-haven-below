import { test, expect, button, choose, current } from './game.js'
test('campaign, room browser, saved orders and siege victory', async ({ page }) => {
  await page.goto('./')
  await choose(page, 'New Game', 'Siege', 'Start Game', 'Reinforce', 'End day')
  expect((await current(page)).run.day).toBe(2)
  await choose(page, 'Return to builder', 'Furnish', 'Browse by room', 'Bathroom', 'Place Wall Sink')
  await expect(button(page, 'Wall Sink')).toHaveClass(/active/)
  await page.reload()
  await choose(page, 'Continue', 'Crew')
  expect((await current(page)).run.armor).toBe(1)
  for (let i = 2; i <= 5; i++) {
    if (await button(page, 'Reinforce').isEnabled()) await choose(page, 'Reinforce')
    if (i >= 4) await choose(page, 'Set trap')
    await choose(page, 'End day')
  }
  await expect(page.getByText('Shelter secured')).toBeVisible()
})
test('portrait survival jobs, layout and trade', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await choose(
    page,
    'New Game',
    'Survival',
    'Lounge',
    'Start Game',
    'Mira Guard',
    'Rail union',
    'Rail yard',
    'End day',
    'Return to builder',
    'Crew',
  )
  const { run } = await current(page)
  expect(run.jobs[0]).toBe('Guard')
  expect(run.scrap).toBe(12)
})
