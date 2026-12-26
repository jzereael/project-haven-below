import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shelter, forecast, resolveDay, takeBreak, order } from '../src/campaign.js'
import { valid } from '../src/construction.js'
import { checkpoint, readGame } from '../src/saves.js'
test('starter rooms fit, old projects stay sandbox and runs persist independently', () => {
  for (const layout of ['Dormitory', 'Lounge']) {
    const p = shelter('Survival', layout),
      l = p.levels[0]
    for (const o of l.items) assert(valid(l, o, o), o.k)
    assert.equal(forecast(p).beds, layout === 'Dormitory' ? 3 : 2)
    const copy = checkpoint(p, 'test')
    resolveDay(p)
    assert.equal(copy.run.day, 1)
    const db = readGame({ getItem: () => JSON.stringify({ version: 2, projects: [shelter('Sandbox'), p] }) })
    assert.equal(db.projects[0].run, undefined)
    assert.deepEqual(db.projects[1].run, p.run)
  }
})
test('one barter a day, security, powered equipment and trap consumption', () => {
  const p = shelter('Survival'),
    r = p.run
  assert(order(r, 'Rail union'))
  assert(!order(r, 'Orchard co-op'))
  assert(order(r, 'Set trap'))
  assert(!order(r, 'Set trap'))
  const f = forecast(p, { Console: true, Stove: true })
  assert.equal(f.defense, 9)
  assert.equal(f.food, 4)
  resolveDay(p)
  assert(r.trap && order(r, 'Orchard co-op'))
  resolveDay(p)
  resolveDay(p)
  assert(!r.trap)
})
test('both campaigns winnable, final results locked, undefended gate and starvation lose', () => {
  for (const mode of ['Survival', 'Siege']) {
    const p = shelter(mode)
    for (let day = 1; day <= forecast(p).limit; day++) {
      order(p.run, 'Reinforce')
      if (day >= 4) order(p.run, 'Set trap')
      resolveDay(p)
    }
    assert.equal(p.run.result, 'Shelter secured')
    const before = structuredClone(p)
    resolveDay(p)
    assert(!order(p.run, 'Repair'))
    assert.deepEqual(p, before)
  }
  const p = shelter('Siege')
  p.run.jobs.fill('Rest')
  for (let i = 0; i < 3; i++) resolveDay(p)
  assert.equal(p.run.result, 'Gate breached')
  const s = shelter('Survival')
  s.run.jobs.fill('Guard')
  for (let i = 0; i < 5; i++) resolveDay(s)
  assert.equal(s.run.result, 'Crew dispersed')
})

test('a recreation break works once per day across checkpoints', () => {
  const p = shelter('Siege')
  assert.equal(takeBreak(p.run), 6)
  assert.equal(takeBreak(checkpoint(p, 'copy').run), 0)
  resolveDay(p)
  assert.equal(takeBreak(p.run), 6)
})
