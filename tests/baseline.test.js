import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, dig } from '../src/excavation.js'
import { moveHall, side, defaults } from '../src/access.js'
import { open, count, covered, migrate, unlock, expand } from '../src/excavation.js'
import { region, canWalk, valid, fitOpening, edgeAt, entrancePlan, size } from '../src/construction.js'
import { readGame, checkpoint, addGame, removeSave } from '../src/saves.js'
test('soil, room thresholds, collision, traversable doors and furniture rotation', () => {
  const L = fresh(),
    project = { levels: [L] }
  assert(!canWalk(L, 0, 0, { project }))
  assert(!valid(L, { k: 'Bed', x: 0, z: 0 }))
  dig(L, -6, -5, 6, 5)
  L.items = region(L, 'Room', { x: -2.6, z: -2.6 }, { x: 2.4, z: 2.4 }).arr
  let door = L.items.find((o) => o.k === 'Door')
  assert.equal(door.x, -0.5)
  assert.equal(canWalk(L, -0.5, -3, { project }), false)
  door.on = true
  assert.equal(canWalk(L, -0.5, -3, { project }), true)
  assert.equal(canWalk(L, 0.5, -3, { project }), false)
  assert.equal(canWalk(L, -0.5, -4.5, { project }), true)
  assert.equal(canWalk(L, 6, 0, { project }), false)
  L.items.push({ x: 0, z: 0, k: 'Bed', r: 0 })
  assert.equal(canWalk(L, 0, 0, { project }), false)
  assert.equal(canWalk(L, 1.1, 0, { project }), true)
  assert.equal(valid(L, { x: 0, z: 0, k: 'Chair' }), false)
  assert.equal(valid(L, { x: 2, z: 0, k: 'Chair' }), true)
  assert.equal(canWalk(L, 0, 1.2, { project }), false)
  L.items.at(-1).r = 1
  assert.equal(canWalk(L, 0, 1.2, { project }), true)
})

test('walk all 99 stairs in both directions with continuous elevation and divider limits', () => {
  const legacy = { levels: [{ items: [{ k: 'Bed' }] }] }
  assert.equal(defaults(legacy).entry.door, 'Reinforced')
  assert.equal(legacy.levels[0].items[0].k, 'Bed')
  let state = { floor: 0, flight: null, y: 0 },
    x = 0,
    z = -5.8
  function go(X, Z) {
    let a = x,
      b = z
    for (let i = 1; i <= 120; i++) {
      x = a + ((X - a) * i) / 120
      z = b + ((Z - b) * i) / 120
      let next = moveHall(x, z, state.floor, state.flight, 100)
      assert(next, 'blocked ' + [x, z, state.floor])
      assert(Math.abs(state.y - next.y) < 0.1)
      state = next
    }
  }
  for (let i = 0; i < 99; i++) {
    go(0, -5.8)
    go(side(i) * 5.4, -5.8)
    go(side(i) * 5.4, -7.4)
    go(0, -7.4)
    assert.equal(state.floor, i + 1)
    assert.equal(state.y, -3 * (i + 1))
  }
  for (let i = 98; i >= 0; i--) {
    go(0, -7.4)
    go(side(i) * 5.4, -7.4)
    go(side(i) * 5.4, -5.8)
    go(0, -5.8)
    assert.equal(state.floor, i)
  }
  assert(!moveHall(3, -6.6, 0, 0, 2))
  assert(!moveHall(3, -5.8, 0, null, 1))
  assert(!moveHall(3, -7.4, 0, null, 2))
})

test('migrate legacy full plots without shifting old coordinates', () => {
  const legacy = migrate({ levels: [{ items: [{ k: 'Bed' }], paint: {} }] })
  assert.equal(count(legacy.levels[0]), 120)
  assert(expand(legacy.levels[0]))
  assert.equal(count(legacy.levels[0]), 120)
  assert.equal(legacy.levels[0].items[0].k, 'Bed')
  assert(!open(legacy.levels[0], 7, 6))
})

test('preserve 96,000 cells through bounds, unlock limits, expansion and serialization', () => {
  const p = { levels: [fresh()] }
  for (let i = 0; i < 100; i++) {
    const l = p.levels[i]
    assert.equal(count(l), 0)
    assert.equal(dig(l, -1, -5, 1, 0), 10)
    assert(!unlock(p))
    assert.equal(dig(l, -1, -5, 1, 1), 2)
    assert.equal(unlock(p), i < 99)
    for (let j = 0; j < 5; j++) assert(expand(l))
    assert(!expand(l))
    assert.equal(dig(l, -16, -5, 16, 25), 948)
    assert.equal(count(l), 960)
    assert(covered(l, -16, -5, 16, 25))
  }
  assert(!unlock(p))
  assert.equal(p.levels.length, 100)
  assert.equal(count(JSON.parse(JSON.stringify(p)).levels[99]), 960)
})

test('independent manual saves, duplicate names, empty slot migration and deletion', () => {
  const read = (value) => readGame({ getItem: () => JSON.stringify(value) })
  assert.deepEqual(read(null).projects, [])
  const legacy = read({
    slot: 2,
    projects: [
      { levels: [fresh()] },
      { levels: [fresh()], spawn: {} },
      { levels: [fresh()], entry: { style: 'Hillside' } },
    ],
  })
  assert.equal(legacy.projects[legacy.slot].name, 'Plot 3')
  const original = legacy.projects[legacy.slot]
  legacy.saves.push(checkpoint(original, 'Plot 3', 42))
  original.entry.style = 'Hatch'
  const loaded = addGame(legacy, legacy.saves[0], 'Plot 3')
  assert.equal(loaded.name, 'Plot 3 (2)')
  assert.equal(loaded.entry.style, 'Hillside')
  loaded.entry.style = 'Other'
  assert.equal(read(legacy).saves[0].entry.style, 'Hillside')
  removeSave(legacy, legacy.projects, 0)
  assert.equal(legacy.projects[legacy.slot], loaded)
  removeSave(legacy, legacy.saves, 0)
  assert.equal(legacy.projects[legacy.slot], loaded)
  removeSave(legacy, legacy.projects, legacy.slot)
  assert.equal(legacy.projects[legacy.slot], original)
})

test('B1 landing keeps soil, double doors, windows, corners and rotated spans consistent', () => {
  const L = fresh(),
    project = { levels: [L] }
  assert(!canWalk(L, 0, -5, { project }))
  assert(!entrancePlan(L).some((o) => valid(L, o)))
  dig(L, -5, -5, 5, 5)
  assert(entrancePlan(L).every((o) => valid(L, o)))
  assert.equal(
    region(L, 'Room', { x: -1.8, z: -4.9 }, { x: 1.7, z: -2.3 }).arr.filter(
      (o) => o.z === -5 && Math.abs(o.x) < 1,
    ).length,
    2,
  )
  assert(canWalk(L, 0.5, -5, { project }))
  assert(!canWalk(L, 0.8, -5, { project }))
  L.items = entrancePlan(L)
  L.items[0].k = 'Window'
  assert(!canWalk(L, -0.5, -5, { project }))
  assert(!canWalk(L, 0.5, -5.26, { project }))
  const opts = { wide: true, frame: 'Steel' }
  fitOpening(L, L.items[1], 'Door', opts, { x: 0, z: -5 })
  assert.equal(L.items.length, 2)
  L.items[0].k = 'Wall'
  fitOpening(L, L.items[1], 'Door', opts, { x: 0, z: -5 })
  assert.equal(L.items.length, 1)
  assert.equal(entrancePlan(L).length, 0)
  const double = L.items[0]
  assert.deepEqual(size(double), [2, 0.14])
  for (const x of [-0.6, 0, 0.6]) assert(!canWalk(L, x, -5, { project }))
  double.on = true
  for (const x of [-0.6, 0, 0.6]) for (let z = -5.6; z < -4; z += 0.02) assert(canWalk(L, x, z, { project }))
  fitOpening(L, double, 'Window', { ...opts, laminated: true }, double)
  assert(!canWalk(L, -0.5, -5, { project }))
  assert(!canWalk(L, 0.5, -5, { project }))
  assert(JSON.parse(JSON.stringify(L)).items[0].laminated)
  fitOpening(L, L.items[0], 'Window', { wide: false, frame: 'Wood' }, L.items[0])
  assert.equal(L.items.length, 2)
  assert.equal(L.items[1].k, 'Wall')
  L.items = [
    { x: 1, z: 0.5, r: 1, k: 'Wall' },
    { x: 1, z: 1.5, r: 1, k: 'Wall' },
  ]
  fitOpening(L, L.items[0], 'Window', opts, L.items[0])
  assert.deepEqual(size(L.items[0]), [0.14, 2])
  assert.equal(edgeAt(L, 1, 1.5, 1), L.items[0])
})

test('v2 checkpoint retains first-person position, floor, camera, color and materials independently', () => {
  const level = fresh()
  dig(level, -3, -4, 2, 3)
  level.items.push({
    k: 'Window',
    x: -0.5,
    z: -4,
    r: 0,
    c: '#008080',
    frame: 'Steel',
    laminated: true,
    build: 'Reinforced',
  })
  const view = {
    walking: true,
    pos: [0, -1.38, 2],
    yaw: 0.5,
    pitch: -0.4,
    ground: -3,
    flight: null,
    level: 1,
    buildLevel: 0,
    zoom: 1.75,
  }
  const p = { name: 'Bunker', levels: [fresh(), level], view }
  const data = { version: 2, slot: 0, projects: [p], saves: [checkpoint(p, 'Saved walk', 23)] }
  const db = readGame({
    getItem(key) {
      assert.equal(key, 'haven')
      return JSON.stringify(data)
    },
  })
  const copy = addGame(db, db.saves[0], 'Bunker')
  assert.deepEqual(copy.view, view)
  // The on-disk format uses null for gaps in a sparse array. Compare the
  // serialized state and prove that both representations expose the same cells.
  const serialized = JSON.parse(JSON.stringify(level))
  assert.deepEqual(copy.levels[1], serialized)
  for (let x = -6; x < 6; x++)
    for (let z = -5; z < 5; z++) {
      assert.equal(open(copy.levels[1], x, z), open(level, x, z))
    }
  copy.levels[1].items[0].c = '#112233'
  copy.view.pos[2] = 3
  assert.deepEqual(db.saves[0].view, view)
  assert.deepEqual(db.projects[0].levels[1], serialized)
})
