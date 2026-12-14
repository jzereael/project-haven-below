import { count } from './excavation.js'
// Fictional balance units per player-advanced cycle. No elapsed-time penalties.
export const catalog = {
  Power: ['Battery', 'Geothermal', 'Nuclear'],
  Air: ['Ventilator', 'Scrubber'],
  Water: ['Pump', 'Cistern', 'Purifier', 'Recycler'],
  Food: ['Hydroponics', 'Orchard', 'Pantry'],
  Security: ['Intercom', 'Console'],
}
export const equipment = Object.values(catalog).flat()
export const fixtures = ['Pendant', 'Lantern', 'Neon', 'Globe']
export const domestic = [
  'Desk',
  'Lounger',
  'Bunks',
  'Wardrobe',
  'Fridge',
  'Sink',
  'Bathtub',
  'Piano',
  'Ottoman',
  'Aquarium',
  'Gaming Rig',
  'Curved Gaming Rig',
  '65-inch TV',
  'Wall 85-inch TV',
  'Steel Bunks',
  'Kitchen Cupboard',
  'Corner Cupboard',
  'Wall Cupboard',
  'Tall Cupboard',
  'Bar Counter',
  'Corner Bar',
  'Bar Stool',
  'Back Bar',
  'Kitchen Range',
  'Built-in Oven',
  'Microwave Counter',
  'Dishwasher',
  'Range Hood',
  'Kitchen Island',
  'Breakfast Counter',
  'Wall Toilet',
  'Wall Sink',
  'Vanity Sink',
  'Wall Mirror',
  'Dart Board',
  'Billiards Table',
  'Single Bed',
  'Bedside Table',
  'Dresser',
  'Dining Chair',
  'Sectional Seat',
  'Sectional Corner',
  'Sectional Chaise',
  'Coffee Table',
  'Side Table',
  'Gaming Chair',
  'Office Chair',
  'Home Theatre Tower',
  'Console Cabinet',
]
export const extraDims = {
  Pump: [1.12, 0.77],
  Desk: [1.6, 0.76],
  Lounger: [0.96, 0.98],
  Bunks: [1.12, 2.1],
  Wardrobe: [1.52, 0.63],
  Fridge: [0.84, 0.75],
  Sink: [1.24, 0.68],
  Bathtub: [1.8, 0.86],
  Piano: [1.45, 0.66],
  Ottoman: [0.76, 0.65],
  Aquarium: [1.46, 0.56],
  'Gaming Rig': [1.8, 0.9],
  'Curved Gaming Rig': [1.8, 0.9],
  '65-inch TV': [1.6, 0.55],
  'Wall 85-inch TV': [1.95, 0.36],
  'Steel Bunks': [1.16, 2.1],
  'Kitchen Cupboard': [1, 0.75],
  'Corner Cupboard': [1, 1],
  'Wall Cupboard': [1, 0.36],
  'Tall Cupboard': [1, 0.75],
  'Bar Counter': [1, 1],
  'Corner Bar': [1, 1],
  'Bar Stool': [0.55, 0.55],
  'Back Bar': [1, 0.75],
  'Kitchen Range': [1, 0.75],
  'Built-in Oven': [1, 0.75],
  'Microwave Counter': [1, 0.75],
  'Dishwasher': [1, 0.75],
  'Range Hood': [1, 0.36],
  'Kitchen Island': [1, 1],
  'Breakfast Counter': [1, 1],
  'Wall Toilet': [0.48, 0.78],
  'Wall Sink': [0.82, 0.54],
  'Vanity Sink': [1, 0.65],
  'Wall Mirror': [0.78, 0.08],
  'Dart Board': [0.55, 0.1],
  'Billiards Table': [1.55, 2.75],
  'Single Bed': [1, 2.1],
  'Bedside Table': [0.5, 0.5],
  'Dresser': [1.2, 0.55],
  'Dining Chair': [0.58, 0.62],
  'Sectional Seat': [1, 1],
  'Sectional Corner': [1, 1],
  'Sectional Chaise': [1, 1.75],
  'Coffee Table': [1.2, 0.65],
  'Side Table': [0.5, 0.5],
  'Gaming Chair': [0.75, 0.75],
  'Office Chair': [0.7, 0.7],
  'Home Theatre Tower': [0.38, 0.42],
  'Console Cabinet': [1.2, 0.55],
  Lantern: [0.4, 0.4],
  Globe: [0.42, 0.42],
  Battery: [1, 0.68],
  Geothermal: [1.5, 1],
  Nuclear: [1.7, 1.7],
  Ventilator: [1.48, 0.76],
  Scrubber: [0.82, 0.78],
  Cistern: [1.24, 1.24],
  Purifier: [1.36, 0.65],
  Recycler: [1.24, 0.71],
  Hydroponics: [1.8, 0.8],
  Orchard: [1.52, 1.1],
  Pantry: [1.4, 0.65],
  Intercom: [0.54, 0.45],
  Console: [1.52, 0.79],
}
export const notes = {
  Desk: 'Writing desk with a reading screen',
  Lounger: 'Upholstered reading chair',
  Bunks: 'Stacked timber beds',
  Wardrobe: 'Double wardrobe',
  Fridge: 'Cold storage',
  Sink: 'Ceramic basin',
  Bathtub: 'Freestanding bath',
  Piano: 'Upright piano',
  Ottoman: 'Woven footstool',
  Aquarium: 'Freshwater aquarium',
  'Gaming Rig': 'Dual monitors, RGB tower and gaming desk. Uses 2 power.',
  'Curved Gaming Rig': '50-inch curved ultrawide display and RGB tower. Uses 2 power.',
  '65-inch TV': '65-inch widescreen with a media cabinet. Uses 1 power.',
  'Wall 85-inch TV': '85-inch screen on a wall bracket. Needs a solid wall. Uses 1 power.',
  'Steel Bunks': 'Steel-framed bunk beds with ladder and upper guardrails.',
  'Kitchen Cupboard': 'Modular base cupboard with a worktop.',
  'Corner Cupboard': 'Corner kitchen unit joins perpendicular cupboards.',
  'Wall Cupboard': 'Upper kitchen cupboard mounted on a solid wall.',
  'Tall Cupboard': 'Full-height pantry cupboard.',
  'Bar Counter': 'Modular bar counter with an overhanging top.',
  'Corner Bar': 'Corner module for L-shaped and U-shaped bars.',
  'Bar Stool': 'Padded swivel bar stool with footrest.',
  'Back Bar': 'Display shelves and bottle storage for a home bar.',
  'Kitchen Range': 'Modular electric range with four burners and oven. Uses 2 power when switched on.',
  'Built-in Oven': 'Full-height cabinet with built-in oven. Uses 2 power when switched on.',
  'Microwave Counter': 'Countertop microwave on a matching base cabinet. Uses 1 power when switched on.',
  'Dishwasher': 'Under-counter dishwasher. Uses 1 power and 1 water when switched on.',
  'Range Hood': 'Wall-mounted extractor with task light. Uses 1 power when switched on.',
  'Kitchen Island': 'Freestanding island section with storage and stone worktop.',
  'Breakfast Counter': 'Island counter with seating overhang.',
  'Wall Toilet': 'Wall-supported toilet. Uses water when enabled.',
  'Wall Sink': 'Wall-supported ceramic sink. Uses water when enabled.',
  'Vanity Sink': 'Wall-supported sink with storage cabinet. Uses water when enabled.',
  'Wall Mirror': 'Framed mirror above the vanity or on a solid wall.',
  'Dart Board': 'Wall-mounted dart board with concentric scoring rings.',
  'Billiards Table': 'Full-size recreation table with felt, pockets, balls and cues.',
  'Single Bed': 'Single bed with timber frame and bedding.',
  'Bedside Table': 'Small two-drawer bedside cabinet.',
  'Dresser': 'Six-drawer bedroom dresser.',
  'Dining Chair': 'Upholstered dining chair.',
  'Sectional Seat': 'Modular armless sofa seat with automatic connections.',
  'Sectional Corner': 'Corner sofa seat with two backrests.',
  'Sectional Chaise': 'Extended lounge seat for a sectional sofa.',
  'Coffee Table': 'Low timber table with a lower shelf.',
  'Side Table': 'Compact occasional table.',
  'Gaming Chair': 'High-back swivel gaming chair.',
  'Office Chair': 'Ergonomic desk chair with mesh back.',
  'Home Theatre Tower': 'Floor-standing speaker. Uses 1 power when switched on.',
  'Console Cabinet': 'Media unit with game console and controllers. Uses 1 power when switched on.',
  Battery: 'Stores 12 surplus units for later.',
  Geothermal: 'Produces 8 steady units every 10s.',
  Nuclear: 'Fictional power core. Produces 16 steady units.',
  Ventilator: 'Shares airflow across 120 m² of ducted floors. Uses 2 power.',
  Scrubber: 'Filters 120 m² of circulating air. Uses 1 power.',
  Pump: 'Draws 6 water per 10s for all piped floors. Needs 2 power on its floor.',
  Cistern: 'Stores 18 surplus water for piped floors. Supplies water automatically during outages.',
  Purifier: 'Returns up to 6 recovered water to the pipes. Uses 2 power when active.',
  Recycler: 'Collects up to 3 units used previously for treatment. Uses 1 power when active.',
  Hydroponics: 'Lit nutrient beds. Uses 2 water and 3 power to grow 4 greens.',
  Orchard: 'Dwarf citrus trees. Uses 3 water and 4 power to grow 3 fruit.',
  Pantry: 'Stores up to 20 harvested portions.',
  Intercom: 'Enables a visitor chime at the main door.',
  Console: 'Keeps a local log of the last five arrivals and exits.',
}
export function network(p) {
  return (p.network ??= {
    weather: 'Sun',
    solar: false,
    wind: false,
    charge: 0,
    food: 0,
    cycle: 0,
    events: [],
  })
}
const watts = {
  Pump: 2,
  Recycler: 1,
  Purifier: 2,
  Ventilator: 2,
  Scrubber: 1,
  Intercom: 1,
  Console: 1,
  Lamp: 1,
  Ceiling: 1,
  Strip: 1,
  Fridge: 1,
  Aquarium: 1,
  Desk: 1,
  'Gaming Rig': 2,
  'Curved Gaming Rig': 2,
  '65-inch TV': 1,
  'Wall 85-inch TV': 1,
  Stove: 1,
  'Home Theatre Tower': 1,
  'Console Cabinet': 1,
  'Kitchen Range': 2,
  'Built-in Oven': 2,
  'Microwave Counter': 1,
  'Dishwasher': 1,
  'Range Hood': 1,
  Hydroponics: 3,
  Orchard: 4,
  ...Object.fromEntries(fixtures.map((k) => [k, 1])),
}
const flow = { Sink: 1, Bathtub: 2, Hydroponics: 2, Orchard: 3, Dishwasher: 1, 'Wall Toilet': 1, 'Wall Sink': 1, 'Vanity Sink': 1 }
export const isDevice = (k) => !!(watts[k] || flow[k] || equipment.includes(k))
const manualAppliances = new Set(['Stove', 'Kitchen Range', 'Built-in Oven', 'Microwave Counter', 'Dishwasher', 'Range Hood', 'Wall Toilet', 'Wall Sink', 'Vanity Sink', 'Home Theatre Tower', 'Console Cabinet'])
export const switched = (o) => o.on ?? !manualAppliances.has(o.k)
// Live games integrate one second at a time. Rates are per ten seconds.
export function connectFloors(p) {
  const s = network(p)
  s.live = true
  for (const l of p.levels) {
    l.conduit ??= true
    l.pipe ??= true
    l.duct ??= true
  }
}
export function simulate(p) {
  const steps = network(p).live ? 10 : 1
  const s = network(p),
    a = Object.fromEntries(equipment.map((k) => [k, 0]))
  const floors = p.levels.map((l) => ({
    wired: !!l.conduit,
    piped: !!l.pipe,
    duct: !!l.duct,
    area: l.rows ? count(l) : 0,
    quality: l.quality ?? 50,
    draw: 0,
    flow: 0,
    load: 0,
    need: 0,
    waiting: 0,
    crops: 0,
  }))
  const status = new Map(),
    queue = []
  function mark(o, f, reason = 'Online') {
    status.set(o, reason)
    if (reason === 'Online') {
      if (o.k in a) a[o.k]++
    } else if (reason !== 'Off' && reason !== 'Idle') f.waiting++
  }
  const order =
    s.priority === 'Air'
      ? ['Ventilator', 'Scrubber', 'Pump', 'Recycler', 'Purifier']
      : s.priority === 'Lights'
        ? ['Lighting', 'Pump', 'Ventilator', 'Scrubber', 'Recycler', 'Purifier']
        : ['Pump', 'Ventilator', 'Recycler', 'Purifier', 'Scrubber']
  p.levels.forEach((l, i) => {
    const f = floors[i]
    for (const o of l.items) {
      if (!isDevice(o.k)) continue
      if (!switched(o)) {
        mark(o, f, 'Off')
        continue
      }
      const w = watts[o.k] || 0,
        q = flow[o.k] || 0
      if (!w && !q) {
        mark(o, f)
        continue
      }
      const lighting = ['Lamp', 'Strip', 'Ceiling', ...fixtures].includes(o.k)
      const rank = order.indexOf(lighting ? 'Lighting' : o.k)
      queue.push({ o, f, w, q, rank: rank >= 0 ? rank : q ? 8 : 7 })
    }
  })
  const solar = s.solar ? { Sun: 10, Wind: 3, Night: 0 }[s.weather] : 0,
    wind = s.wind ? { Sun: 2, Wind: 9, Night: 4 }[s.weather] : 0
  const power = solar + wind + 8 * a.Geothermal + 16 * a.Nuclear
  const capacity = 12 * a.Battery,
    charge = Math.min(capacity, s.charge)
  const tankSize = 18 * a.Cistern,
    tank = Math.min(tankSize, s.tank || 0)
  const waste = s.waste || 0
  let draw = 0,
    used = 0,
    recovered = 0,
    treated = 0
  for (const { o, f, w, q } of queue.sort((x, y) => x.rank - y.rank)) {
    if ((o.k === 'Recycler' && recovered >= waste) || (o.k === 'Purifier' && treated >= recovered)) {
      mark(o, f, 'Idle')
      continue
    }
    f.load += w
    f.need += q
    if (w && !f.wired) {
      mark(o, f, 'Install power conduit')
      continue
    }
    if (q && !f.piped) {
      mark(o, f, 'Install water pipe')
      continue
    }
    if (o.k === 'Scrubber' && !a.Ventilator) {
      mark(o, f, 'Needs ventilator')
      continue
    }
    const available = 6 * a.Pump + treated + tank * steps
    if (q && used + q > available) {
      mark(o, f, available ? 'Needs more water' : 'Needs powered pump')
      continue
    }
    if (draw + w > power + charge * steps) {
      mark(o, f, 'Needs power')
      continue
    }
    draw += w
    used += q
    f.draw += w
    f.flow += q
    mark(o, f)
    if (o.k === 'Recycler') recovered = Math.min(waste, recovered + 3)
    if (o.k === 'Purifier') treated = Math.min(recovered, treated + 6)
    if (o.k === 'Hydroponics') f.crops += 4
    if (o.k === 'Orchard') f.crops += 3
  }
  const sum = (key) => floors.reduce((n, f) => n + f[key], 0)
  const area = sum('area'),
    connected = floors.reduce((n, f) => n + (f.duct ? f.area : 0), 0)
  const air = Math.min(connected, 120 * a.Ventilator),
    filtered = Math.min(air, 120 * a.Scrubber)
  let yieldFood = 0
  for (const f of floors) {
    // Shared airflow is divided in proportion to excavated area.
    f.cover = f.duct && connected && f.area ? air / connected : 0
    f.clean = f.duct && connected && f.area ? filtered / connected : 0
    f.target = f.area ? Math.round(30 + 50 * f.cover + 20 * f.clean) : 50
    f.next = f.quality + Math.max(-10 / steps, Math.min(10 / steps, f.target - f.quality))
    f.harvest = f.crops + (f.quality >= 80 && f.cover >= 0.99 ? Math.ceil(f.crops / 4) : 0)
    yieldFood += f.harvest
  }
  const water = 6 * a.Pump + treated,
    storage = 20 * a.Pantry
  const nextTank = Math.min(tankSize, Math.round((tank + (water - used) / steps) * 10) / 10)
  const nextCharge = Math.max(0, Math.min(capacity, Math.round((charge + (power - draw) / steps) * 10) / 10))
  return {
    a,
    load: sum('load'),
    power,
    solar,
    wind,
    capacity,
    charge,
    air,
    filtered,
    water,
    need: sum('need'),
    yieldFood,
    storage,
    area,
    draw,
    used,
    floors,
    status,
    connected,
    tank,
    tankSize,
    nextTank,
    nextCharge,
    waste,
    recovered,
    treated,
  }
}
export function cycle(p) {
  const steps = network(p).live ? 10 : 1
  const s = network(p),
    r = simulate(p)
  s.charge = r.nextCharge
  s.tank = r.nextTank
  s.waste = r.used
  p.levels.forEach((l, i) => (l.quality = r.floors[i].next))
  // Accumulate only while crops actually receive power and water.
  s.progress = (s.progress || 0) + 1
  s.cropUnits = (s.cropUnits || 0) + (r.storage ? r.yieldFood : 0)
  if (s.progress < steps) return r
  const harvest = Math.floor(s.cropUnits / steps)
  s.progress = 0
  s.cropUnits %= steps
  if (r.storage) s.food = Math.min(r.storage, s.food + harvest)
  s.cycle++
  s.last = { harvest, energy: r.nextCharge - r.charge, water: r.nextTank - r.tank, weather: s.weather }
  if (s.dynamic) s.weather = ['Sun', 'Wind', 'Night', 'Night'][s.cycle % 4]
  return r
}
export function logEvent(p, event) {
  if (!simulate(p).a.Console) return
  let s = network(p)
  s.events = [event, ...s.events].slice(0, 5)
}
