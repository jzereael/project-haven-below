import { fresh, dig } from './excavation.js'
import { entrancePlan, region, clamp } from './construction.js'

export const names = ['Mira', 'Sol', 'Ren']
export const colors = ['#ba5435', '#317b78', '#cb9229']
export const jobs = ['Forage', 'Salvage', 'Guard', 'Rest']
export const routes = ['Market', 'Rail yard', 'Ridge']
export const modes = {
  Sandbox: 'Build freely from bare earth. No deadlines.',
  Survival: 'Feed three survivors for seven days through a winter blackout.',
  Siege: 'Hold the entrance through five escalating night attacks.',
}
export const rooms = {
  Bedroom: /Bed|Bunks|Wardrobe|Dresser|Lamp/,
  Bathroom: /Sink|Bathtub|Toilet|Mirror/,
  Kitchen:
    /Fridge|Sink|Stove|Cupboard|Kitchen|Oven|Hood|Dishwasher|Microwave|Breakfast|Dining|^Table$|^Chair$/,
  'Living room': /Sofa|Sectional|Lounger|Ottoman|Table|TV|Cabinet|Theatre|Plant|Rug|Aquarium|Bookshelf|Lamp/,
  Recreation: /Gaming|Bar|Dart|Billiards|TV|Piano|Console|Theatre/,
  Office: /Desk|Chair|Cabinet|Bookshelf|Lamp|Rig/,
}
export function shelter(mode, layout = 'Dormitory') {
  const l = fresh(),
    p = { levels: [l], spawn: null }
  if (mode === 'Sandbox') return p
  dig(l, -6, -5, 6, 5)
  l.items.push(...entrancePlan(l))
  for (const x of [-5, 1]) {
    const room = region(l, 'Room', { x, z: 0 }, { x: x + 3.9, z: 3.9 })
    l.items.push(...room.arr.map((o) => ({ ...o, build: 'Concrete' })))
  }
  const add = (k, x, z) => l.items.push({ k, x, z, r: 0 })
  add('Bunks', -4, 2)
  add('Table', 2, 2)
  if (layout === 'Dormitory') add('Single Bed', -2, 2)
  else add('Billiards Table', 4, 2)
  add('Bench', -4, -3)
  add('Plant', 4, -3)
  p.run = {
    mode,
    day: 1,
    food: 6,
    scrap: 5,
    morale: 65,
    gate: 100,
    armor: 0,
    trap: false,
    jobs: ['Forage', 'Salvage', mode === 'Siege' ? 'Guard' : 'Rest'],
    route: 0,
    trade: false,
    log: 'Your crew has reached B1. Assign jobs, then end the day.',
  }
  return p
}
export function forecast(p, online = {}) {
  const r = p.run,
    siege = r.mode === 'Siege',
    limit = siege ? 5 : 7
  const items = p.levels.flatMap((l) => l.items)
  const count = (re) => items.filter((o) => re.test(o.k)).length
  const beds = count(/^(Single Bed|Bed)$/) + 2 * count(/Bunks/)
  const rec = !!count(/Billiards|Dart|Piano/)
  const staff = (j) => r.jobs.filter((k) => k === j).length
  const attack = siege ? [4, 7, 10, 14, 18][r.day - 1] : [0, 0, 3, 0, 5, 0, 8][r.day - 1]
  const door = p.levels[0].items.some((o) => o.z === -5 && Math.abs(o.x) <= 0.5 && o.k === 'Door' && !o.on)
  const defense =
    Number(door) * 2 +
    r.armor * 2 +
    (online.Console ? 2 : 0) +
    staff('Guard') * 3 +
    (r.trap ? 5 : 0) +
    (r.route === 2 ? 2 : 0)
  const food =
    staff('Forage') * (r.route === 0 ? 3 : 2) +
    Number(!!online.Stove || !!online['Kitchen Range']) +
    Number(!!online.Hydroponics)
  const scrap = staff('Salvage') * (r.route === 1 ? 4 : 2)
  const need = !siege && [3, 5, 7].includes(r.day) ? 5 : 3
  const shortage = Math.max(0, need - r.food - food)
  const damage = Math.max(0, attack - defense) * 10
  const morale = clamp(
    r.morale -
      6 -
      Math.max(0, 3 - beds) * 8 -
      12 * shortage -
      (damage ? 8 : 0) +
      staff('Rest') * 12 +
      (rec ? 4 : 0) +
      (online['Wall Toilet'] ? 3 : 0),
    0,
    100,
  )
  return { limit, attack, defense, food, scrap, need, shortage, damage, morale, beds, rec, door }
}
export function orders(r) {
  return {
    Reinforce: [4, r.armor < 3, '+2 permanent defense', () => r.armor++],
    'Set trap': [2, !r.trap, '+5 next attack', () => (r.trap = true)],
    Repair: [3, r.gate < 100, '+30 gate', () => (r.gate = Math.min(100, r.gate + 30))],
    'Orchard co-op': [
      2,
      !r.trade,
      'Buy 4 food',
      () => {
        r.food += 4
        r.trade = true
      },
    ],
    'Rail union': [
      0,
      !r.trade && r.food >= 3,
      'Sell 3 food for 3 scrap',
      () => {
        r.food -= 3
        r.scrap += 3
        r.trade = true
      },
    ],
  }
}
export function order(r, key) {
  const [cost, allowed, , apply] = orders(r)[key]
  if (r.result || !allowed || r.scrap < cost) return false
  r.scrap -= cost
  apply()
  return true
}
export function resolveDay(p, online) {
  const r = p.run
  if (r.result) return
  const f = forecast(p, online)
  r.food = Math.max(0, r.food + f.food - f.need)
  r.scrap += f.scrap
  r.gate = Math.max(0, r.gate - f.damage)
  r.morale = f.morale
  if (f.attack) r.trap = false
  r.trade = false
  r.log =
    'Day ' +
    r.day +
    ' · ' +
    (f.attack ? (f.damage ? 'Gate lost ' + f.damage + ' points.' : 'Attack repelled.') : 'Quiet night.') +
    (f.shortage ? ' Short by ' + f.shortage + ' meals.' : ' Everyone ate.') +
    ' Recovered ' +
    f.scrap +
    ' scrap.'
  if (!r.gate) r.result = 'Gate breached'
  else if (!r.morale) r.result = 'Crew dispersed'
  else if (r.day === f.limit) r.result = 'Shelter secured'
  else r.day++
}

export function takeBreak(r) {
  if (r.result || r.breakDay === r.day) return 0
  const gain = Math.min(6, 100 - r.morale)
  r.breakDay = r.day
  r.morale += gain
  return gain
}
