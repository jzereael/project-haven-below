import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, dig } from '../src/excavation.js'
import { simulate, cycle, network, logEvent, connectFloors } from '../src/systems.js'
const device = (k) => ({ k })
test('supply loss, recovery, overload, renewable power, events and serialized devices', () => {
  const source = device('Nuclear'),
    pump = device('Pump'),
    rack = device('Hydroponics'),
    lamp = device('Lamp')
  const hub = {
    levels: [{ items: [source, pump] }, { items: [lamp, rack, device('Pantry'), device('Console')] }],
  }
  const net = network(hub),
    [utility, home] = hub.levels
  const report = () => simulate(hub)
  assert.equal(report().power, 16)
  assert.equal(report().draw, 0)
  assert.equal(report().status.get(lamp), 'Install power conduit')
  assert.equal(report().yieldFood, 0)
  home.conduit = true
  assert.equal(report().status.get(lamp), 'Online')
  assert.equal(report().status.get(rack), 'Install water pipe')
  home.pipe = true
  assert.equal(report().status.get(rack), 'Needs powered pump')
  utility.conduit = true
  assert.equal(report().draw, 7)
  assert.equal(report().used, 2)
  assert.equal(report().water, 6)
  assert.equal(report().yieldFood, 4)
  cycle(hub)
  assert.equal(net.food, 4)
  home.pipe = false
  cycle(hub)
  assert.equal(net.food, 4)
  assert.equal(report().status.get(lamp), 'Online')
  home.pipe = true
  source.on = false
  assert.equal(report().draw, 0)
  assert.equal(report().yieldFood, 0)
  assert.equal(report().a.Console, 0)
  source.on = true
  pump.on = false
  assert.equal(report().status.get(lamp), 'Online')
  assert.equal(report().yieldFood, 0)
  pump.on = true
  utility.items.push(
    device('Battery'),
    device('Ventilator'),
    device('Scrubber'),
    device('Cistern'),
    device('Purifier'),
  )
  home.rows = []
  home.duct = true
  dig(home, -6, -5, 6, 5)
  assert.equal(report().filtered, 120)
  assert.equal(report().water, 6)
  cycle(hub)
  assert.equal(net.charge, 6)
  source.on = false
  assert.equal(report().draw, 6)
  cycle(hub)
  assert.equal(net.charge, 0)
  net.solar = true
  net.wind = true
  assert.equal(report().power, 12)
  net.weather = 'Night'
  assert.equal(report().power, 4)
  source.on = true
  for (let i = 0; i < 9; i++) logEvent(hub, 'Visit ' + i)
  assert.equal(net.events.length, 5)
  home.conduit = false
  assert.equal(report().yieldFood, 0)
  assert.equal(report().status.get(lamp), 'Install power conduit')
  home.conduit = true
  lamp.on = false
  assert.equal(report().status.get(lamp), 'Off')
  assert.equal(simulate(JSON.parse(JSON.stringify(hub))).yieldFood, 4)
})

test('a second pump shifts the hydroponics bottleneck to power', () => {
  const crowded = {
    levels: [
      {
        conduit: true,
        pipe: true,
        items: [device('Nuclear'), device('Pump'), ...Array.from({ length: 5 }, () => device('Hydroponics'))],
      },
    ],
  }
  assert.equal(simulate(crowded).yieldFood, 12)
  crowded.levels[0].items.push(device('Pump'))
  assert.equal(simulate(crowded).yieldFood, 16)
})

test('service to B100 from B1', () => {
  const deep = { levels: Array.from({ length: 100 }, () => ({ items: [] })) }
  deep.levels[0].items.push(device('Nuclear'), device('Pump'))
  deep.levels[0].conduit = true
  Object.assign(deep.levels[99], { items: [device('Orchard')], conduit: true, pipe: true })
  assert.equal(simulate(deep).yieldFood, 3)
})

test('air quality, crop bonus, duct capacity, tank depletion and water reuse', () => {
  const garden = fresh(),
    plant = fresh(),
    farm = { levels: [plant, garden] }
  dig(garden, -6, -5, 6, 5)
  dig(plant, -6, -5, 6, 5)
  Object.assign(plant, {
    conduit: true,
    items: ['Nuclear', 'Pump', 'Cistern', 'Ventilator', 'Scrubber'].map(device),
  })
  Object.assign(garden, { conduit: true, pipe: true, duct: true, items: [device('Hydroponics')] })
  const gardenStats = () => simulate(farm).floors[1]
  for (let i = 0; i < 5; i++) cycle(farm)
  assert.equal(garden.quality, 100)
  assert.equal(gardenStats().harvest, 5)
  assert.equal(network(farm).tank, 18)
  plant.duct = true
  assert.equal(gardenStats().cover, 0.5)
  assert.equal(gardenStats().harvest, 4)
  garden.duct = false
  assert.equal(gardenStats().target, 30)
  plant.items[1].on = false
  for (let i = 0; i < 9; i++) {
    assert.equal(simulate(farm).used, 2)
    cycle(farm)
  }
  assert.equal(network(farm).tank, 0)
  assert.equal(garden.quality, 30)
  assert.equal(simulate(farm).used, 0)
  plant.items.push(device('Recycler'), device('Purifier'))
  assert.equal(simulate(farm).treated, 2)
  assert.equal(simulate(farm).used, 2)
})

test('priority modes and weather transitions', () => {
  const small = { levels: [{ conduit: true, items: ['Lamp', 'Pump', 'Ventilator'].map(device) }] }
  const mode = network(small)
  mode.wind = true
  for (let [priority, k] of [
    ['Water', 'Pump'],
    ['Air', 'Ventilator'],
    ['Lights', 'Lamp'],
  ]) {
    mode.priority = priority
    const result = simulate(small)
    assert.equal(result.status.get(small.levels[0].items.find((o) => o.k === k)), 'Online')
    assert(result.draw <= 2)
  }
  mode.dynamic = true
  cycle(small)
  assert.equal(mode.weather, 'Wind')
  cycle(small)
  assert.equal(mode.weather, 'Night')
})

test('live one-second buffering, floor isolation, recovery and food', () => {
  const live = { levels: [fresh(), fresh()] }
  const [plant, room] = live.levels
  dig(room, -6, -5, 6, 5)
  plant.items = ['Geothermal', 'Battery', 'Pump', 'Cistern', 'Ventilator'].map(device)
  room.items = ['Hydroponics', 'Pantry'].map(device)
  connectFloors(live)
  const s = network(live)
  for (let i = 0; i < 10; i++) cycle(live)
  assert.deepEqual([s.food, s.charge, s.tank, room.quality], [4, 1, 4, 60])
  plant.items[0].on = false
  cycle(live)
  assert.equal(s.charge, 0.3)
  for (let i = 0; i < 50; i++) cycle(live)
  // The battery funds one full second, then one more pump-only second.
  assert.equal(s.tank, 5)
  assert.equal(simulate(live).draw, 0)
  assert.equal(room.quality, 30)
  plant.items[0].on = true
  room.pipe = false
  connectFloors(live)
  assert.equal(simulate(live).used, 0)
  room.pipe = true
  for (let i = 0; i < 150; i++) cycle(live)
  assert.deepEqual([s.charge, s.tank, room.quality], [12, 18, 80])
})

test('the baseline farm sheds excess demand when its cistern is exhausted and recovers after a second pump', () => {
  const l = fresh()
  l.items = ['Nuclear', 'Geothermal', 'Pump', 'Hydroponics', 'Hydroponics', 'Orchard', 'Cistern'].map(device)
  const shelter = { levels: [l] }
  connectFloors(shelter)
  network(shelter).tank = 0.1
  const orchard = l.items.find((o) => o.k === 'Orchard')
  const before = cycle(shelter)
  assert.equal(before.need, 7)
  assert.equal(before.water, 6)
  assert.equal(before.status.get(orchard), 'Online')
  assert.equal(shelter.network.tank, 0)
  assert.equal(simulate(shelter).status.get(orchard), 'Needs more water')
  l.items.push(device('Pump'))
  const restored = cycle(shelter)
  assert.equal(restored.used, 7)
  assert.equal(restored.status.get(orchard), 'Online')
  assert.equal(shelter.network.tank, 0.5)
})

test('gaming rig and television draw power, switch off and recover across floors', () => {
  const rig = device('Gaming Rig'),
    tv = device('65-inch TV'),
    source = device('Geothermal')
  const p = { levels: [{ conduit: true, items: [source] }, { conduit: true, items: [rig, tv] }] }
  assert.equal(simulate(p).draw, 3)
  assert.equal(simulate(p).status.get(rig), 'Online')
  assert.equal(simulate(p).status.get(tv), 'Online')
  source.on = false
  assert.equal(simulate(p).status.get(rig), 'Needs power')
  assert.equal(simulate(p).status.get(tv), 'Needs power')
  source.on = true
  rig.on = false
  assert.equal(simulate(p).draw, 1)
  assert.equal(simulate(p).status.get(rig), 'Off')
  p.levels[1].conduit = false
  assert.equal(simulate(p).status.get(tv), 'Install power conduit')
  p.levels[1].conduit = true
  assert.equal(simulate(JSON.parse(JSON.stringify(p))).draw, 1)
})

test('curved rig and wall television have the same power contract as the original variants', () => {
  const rig = device('Curved Gaming Rig'), tv = device('Wall 85-inch TV')
  const p = { levels: [{ conduit: true, items: [device('Geothermal'), rig, tv] }] }
  assert.equal(simulate(p).draw, 3)
  assert.equal(simulate(p).status.get(rig), 'Online')
  tv.on = false
  assert.equal(simulate(p).draw, 2)
  p.levels[0].conduit = false
  assert.equal(simulate(p).status.get(rig), 'Install power conduit')
  assert.equal(simulate(p).status.get(tv), 'Off')
})

test('manual kitchen appliances default off and respect power and water dependencies', () => {
  const source = device('Nuclear'), pump = device('Pump')
  const appliances = ['Kitchen Range', 'Built-in Oven', 'Microwave Counter', 'Dishwasher', 'Range Hood'].map(device)
  const dishwasher = appliances[3]
  const l = { conduit: true, pipe: true, items: [source, pump, ...appliances] }
  const p = { levels: [l] }
  let report = simulate(p)
  for (const o of appliances) assert.equal(report.status.get(o), 'Off')
  assert.equal(report.draw, 2)
  for (const o of appliances) o.on = true
  report = simulate(p)
  for (const o of appliances) assert.equal(report.status.get(o), 'Online')
  assert.equal(report.draw, 9)
  assert.equal(report.used, 1)
  l.pipe = false
  report = simulate(p)
  assert.equal(report.status.get(dishwasher), 'Install water pipe')
  assert.equal(report.used, 0)
  l.pipe = true
  pump.on = false
  assert.equal(simulate(p).status.get(dishwasher), 'Needs powered pump')
  pump.on = true
  source.on = false
  assert.equal(simulate(p).status.get(appliances[0]), 'Needs power')
  source.on = true
  assert.equal(simulate(JSON.parse(JSON.stringify(p))).draw, 9)
})

test('wall bathroom fixtures use water only when switched on and supplied', () => {
  const fixtures = ['Wall Toilet', 'Wall Sink', 'Vanity Sink'].map(device)
  const source = device('Geothermal'), pump = device('Pump')
  const l = { conduit: true, pipe: true, items: [source, pump, ...fixtures] }
  const p = { levels: [l] }
  assert.equal(simulate(p).used, 0)
  for (const o of fixtures) o.on = true
  const report = simulate(p)
  assert.equal(report.used, 3)
  for (const o of fixtures) assert.equal(report.status.get(o), 'Online')
  l.pipe = false
  assert.equal(simulate(p).used, 0)
  assert.equal(simulate(p).status.get(fixtures[0]), 'Install water pipe')
  l.pipe = true
  fixtures[0].on = false
  assert.equal(simulate(p).used, 2)
})

test('home theatre and console cabinet consume power only when enabled', () => {
  const speaker = device('Home Theatre Tower'), console = device('Console Cabinet'), source = device('Geothermal')
  const p = { levels: [{ conduit: true, items: [source, speaker, console] }] }
  assert.equal(simulate(p).draw, 0)
  speaker.on = console.on = true
  assert.equal(simulate(p).draw, 2)
  assert.equal(simulate(p).status.get(speaker), 'Online')
  source.on = false
  assert.equal(simulate(p).status.get(console), 'Needs power')
  speaker.on = false
  assert.equal(simulate(p).status.get(speaker), 'Off')
})
