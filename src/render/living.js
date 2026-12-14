import { dark, steel, wood, oak, ivory, gold, glow, cyl } from './primitives.js'

// Sectional modules retain their own footprints and orientation. Connection
// state comes from the same derived adjacency rules as modular kitchen furniture.
export function buildLiving(k, b, c, on, joins) {
  if (['Sectional Seat', 'Sectional Corner', 'Sectional Chaise'].includes(k)) {
    const d = k === 'Sectional Chaise' ? 1.75 : 1,
      corner = k === 'Sectional Corner',
      cloth = c || '#679d89',
      back = -d / 2 + 0.10
    for (const x of [-0.39, 0.39])
      for (const z of [-d / 2 + 0.12, d / 2 - 0.12]) b(wood, x, 0.065, z, 0.10, 0.13, 0.10)
    b(cloth, 0, 0.25, 0, 0.98, 0.24, d - 0.02)
    b(cloth, 0, 0.42, 0.07, 0.96, 0.16, d - 0.18)
    b(cloth, 0, 0.70, back, 1, 0.58, 0.20)
    b(ivory, 0, 0.69, back + 0.13, 0.72, 0.34, 0.12)
    if (corner) b(cloth, -0.40, 0.70, 0.07, 0.20, 0.58, d - 0.14)
    for (const side of [-1, 1]) {
      const joined = joins[side < 0 ? 'left' : 'right']
      if (joined) {
        b(cloth, side * 0.495, 0.25, 0, 0.01, 0.24, d - 0.02)
        b(cloth, side * 0.49, 0.42, 0.07, 0.02, 0.16, d - 0.18)
      } else if (!corner || side > 0) {
        b(cloth, side * 0.43, 0.59, 0.05, 0.14, 0.25, d - 0.16)
      }
    }
  }
  if (k === 'Coffee Table' || k === 'Side Table') {
    const coffee = k === 'Coffee Table', w = coffee ? 1.2 : 0.5, d = coffee ? 0.65 : 0.5, h = coffee ? 0.45 : 0.58
    for (const x of [-w / 2 + 0.08, w / 2 - 0.08])
      for (const z of [-d / 2 + 0.08, d / 2 - 0.08]) b(wood, x, h / 2, z, 0.07, h, 0.07)
    b(c || oak, 0, h, 0, w, 0.07, d)
    b(c || oak, 0, 0.16, 0, w - 0.12, 0.04, d - 0.12)
    if (coffee) {
      b('#526e65', -0.27, h + 0.06, 0.04, 0.24, 0.045, 0.31)
      b(ivory, -0.27, h + 0.086, 0.04, 0.22, 0.01, 0.28)
    }
  }
  if (k === 'Gaming Chair' || k === 'Office Chair') {
    const gaming = k === 'Gaming Chair', cloth = c || (gaming ? '#bb694d' : '#68847d')
    const radius = gaming ? 0.29 : 0.26
    b(steel, 0, 0.26, 0, 0.07, 0.40, 0.07, cyl)
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5
      b(steel, Math.sin(a) * radius / 2, 0.10, Math.cos(a) * radius / 2, 0.05, 0.05, radius).rotation.y = a
      b(dark, Math.sin(a) * radius, 0.045, Math.cos(a) * radius, 0.075, 0.09, 0.075, cyl)
    }
    b(dark, 0, 0.47, 0, 0.52, 0.10, 0.48)
    b(cloth, 0, 0.53, 0.015, 0.49, 0.10, 0.46)
    b(steel, 0, 0.76, -0.24, 0.10, 0.55, 0.07)
    b(cloth, 0, gaming ? 0.99 : 0.90, -0.24, 0.48, gaming ? 0.88 : 0.62, 0.12)
    if (gaming) {
      for (const x of [-0.21, 0.21]) b(dark, x, 1.02, -0.17, 0.075, 0.69, 0.08)
      b(ivory, 0, 1.28, -0.16, 0.28, 0.15, 0.09)
    } else {
      for (const y of [0.72, 0.80, 0.88, 0.96, 1.04]) b(dark, 0, y, -0.175, 0.39, 0.025, 0.015)
    }
    for (const x of [-0.29, 0.29]) {
      b(steel, x, 0.63, 0.03, 0.055, 0.22, 0.05)
      b(dark, x, 0.75, 0.03, 0.09, 0.05, 0.28)
    }
  }
  if (k === 'Home Theatre Tower') {
    b(c || '#415653', 0, 0.64, 0, 0.35, 1.22, 0.38)
    b(steel, 0, 0.03, 0, 0.38, 0.06, 0.42)
    b(dark, 0, 0.66, 0.19, 0.30, 1.06, 0.025)
    for (const [y, radius] of [[0.37, 0.23], [0.68, 0.23], [0.99, 0.13]]) {
      b(steel, 0, y, 0.199, radius, 0.016, radius, cyl).rotation.x = Math.PI / 2
      b(dark, 0, y, 0.205, radius * 0.66, 0.010, radius * 0.66, cyl).rotation.x = Math.PI / 2
    }
    b(on ? glow : dark, 0.10, 0.17, 0.204, 0.035, 0.025, 0.01)
  }
  if (k === 'Console Cabinet') {
    b(c || oak, 0, 0.29, 0, 1.2, 0.46, 0.55)
    for (const x of [-0.46, 0.46])
      for (const z of [-0.18, 0.18]) b(steel, x, 0.03, z, 0.07, 0.06, 0.07)
    b(c || wood, -0.35, 0.29, 0.26, 0.43, 0.37, 0.025)
    b(gold, -0.35, 0.39, 0.268, 0.12, 0.035, 0.014)
    b(dark, 0.23, 0.56, -0.04, 0.56, 0.08, 0.32)
    b(on ? glow : steel, 0.23, 0.56, 0.124, 0.16, 0.015, 0.008)
    for (const x of [-0.32, -0.09]) {
      b(ivory, x, 0.55, 0.12, 0.17, 0.055, 0.12)
      b(dark, x - 0.045, 0.583, 0.12, 0.035, 0.015, 0.035)
    }
  }
}
