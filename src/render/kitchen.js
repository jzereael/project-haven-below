import { dark, steel, wood, oak, ivory, gold, glow, cyl } from './primitives.js'

// Use the shared box/cylinder cache and the caller's item group. No extra textures,
// lights or child groups are needed for thumbnails, picking or live rendering.
export function buildKitchen(k, b, c, on, joins) {
  const face = c || '#67958b', metal = c || '#a8b4ae', top = '#d1cbb8'
  const indicator = on ? glow : dark
  function plinth(d = 0.75) {
    b(steel, 0, 0.045, 0, 0.96, 0.09, d - 0.06)
  }
  function counter(d = 0.75, bodyDepth = d - 0.04, bodyZ = -0.02) {
    b(face, 0, 0.50, bodyZ, 0.98, 0.82, bodyDepth)
    b(top, 0, 0.94, 0, 1, 0.06, d)
    plinth(bodyDepth)
    for (const x of [-0.25, 0.25]) {
      b(face, x, 0.51, bodyZ + bodyDepth / 2 - 0.02, 0.47, 0.70, 0.04)
      b(gold, x * 0.30, 0.72, bodyZ + bodyDepth / 2 + 0.009, 0.035, 0.12, 0.018)
    }
    for (const side of [-1, 1])
      if (joins[side < 0 ? 'left' : 'right'])
        b(face, side * 0.495, 0.50, bodyZ, 0.01, 0.82, bodyDepth)
  }
  function oven(y) {
    b(metal, 0, y, 0.32, 0.86, 0.64, 0.06)
    b('#243332', 0, y - 0.055, 0.355, 0.72, 0.42, 0.025)
    b(on ? '#b98547' : '#40504e', 0, y - 0.055, 0.369, 0.64, 0.34, 0.004)
    for (const h of [-0.11, 0.04]) b(steel, 0, y + h, 0.372, 0.60, 0.012, 0.004)
    b(steel, 0, y + 0.19, 0.358, 0.70, 0.045, 0.03)
    b(indicator, 0.27, y + 0.27, 0.357, 0.08, 0.023, 0.016)
    for (const x of [-0.25, -0.10, 0.05])
      b(dark, x, y + 0.27, 0.359, 0.065, 0.065, 0.022, cyl).rotation.x = Math.PI / 2
  }
  if (k === 'Kitchen Range') {
    b(metal, 0, 0.50, 0, 0.98, 0.82, 0.72)
    plinth()
    oven(0.51)
    b(dark, 0, 0.94, 0, 1, 0.06, 0.75)
    for (const x of [-0.24, 0.24])
      for (const z of [-0.17, 0.17]) {
        b(steel, x, 0.973, z, 0.27, 0.006, 0.27, cyl)
        b(on ? '#c86b3f' : '#233432', x, 0.978, z, 0.21, 0.006, 0.21, cyl)
      }
  }
  if (k === 'Built-in Oven') {
    b(face, 0, 1.09, -0.02, 0.98, 2.18, 0.71)
    plinth()
    oven(1.13)
    for (const y of [0.35, 1.84]) {
      b(face, 0, y, 0.32, 0.92, 0.58, 0.06)
      b(gold, 0.34, y, 0.36, 0.035, 0.15, 0.025)
    }
  }
  if (k === 'Microwave Counter') {
    counter()
    b(metal, 0, 1.16, -0.05, 0.73, 0.35, 0.48)
    b(dark, -0.09, 1.16, 0.195, 0.49, 0.27, 0.018)
    b(on ? '#bb9c6e' : '#526663', -0.09, 1.16, 0.207, 0.43, 0.21, 0.006)
    b(steel, 0.18, 1.16, 0.207, 0.035, 0.24, 0.025)
    b(indicator, 0.28, 1.25, 0.20, 0.10, 0.045, 0.02)
    for (const y of [1.10, 1.16, 1.21])
      b(dark, 0.28, y, 0.205, 0.055, 0.025, 0.02)
  }
  if (k === 'Dishwasher') {
    b(metal, 0, 0.50, -0.02, 0.98, 0.82, 0.71)
    plinth()
    b(top, 0, 0.94, 0, 1, 0.06, 0.75)
    b(metal, 0, 0.49, 0.34, 0.91, 0.70, 0.045)
    b(dark, 0, 0.84, 0.34, 0.91, 0.11, 0.05)
    b(steel, 0, 0.75, 0.36, 0.64, 0.035, 0.026)
    b(indicator, 0.33, 0.84, 0.37, 0.06, 0.028, 0.008)
    for (const x of [-0.28, -0.18, -0.08]) b(ivory, x, 0.84, 0.37, 0.035, 0.026, 0.008)
  }
  if (k === 'Range Hood') {
    b(metal, 0, 2.26, -0.10, 0.32, 0.74, 0.16)
    b(metal, 0, 1.92, 0, 1, 0.18, 0.36)
    b(dark, 0, 1.83, 0, 0.84, 0.02, 0.28)
    for (let i = 0; i < 6; i++) b(steel, 0, 1.816, -0.10 + i * 0.04, 0.65, 0.01, 0.015)
    for (const x of [-0.32, 0.32]) b(indicator, x, 1.81, 0.10, 0.12, 0.012, 0.08)
  }
  if (k === 'Kitchen Island') {
    counter(1)
    b(face, 0, 0.50, -0.49, 0.98, 0.82, 0.02)
  }
  if (k === 'Breakfast Counter') {
    counter(1, 0.68, -0.15)
    for (const x of [-0.43, 0.43]) b(wood, x, 0.47, 0.40, 0.07, 0.94, 0.07)
    b(oak, 0, 0.23, 0.4, 0.9, 0.06, 0.07)
  }
}
