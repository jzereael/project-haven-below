import { dark, steel, wood, oak, ivory, gold, cyl, stone } from './primitives.js'

// The dimensions of each model stay inside its registered construction footprint.
// Mirror glass is stylized to avoid additional render passes on mobile.
export function buildHome(k, b, c, on) {
  const porcelain = '#eee9dc', chrome = '#a7b6b5'
  if (k === 'Wall Toilet') {
    b(porcelain, 0, 0.79, -0.29, 0.43, 0.53, 0.20)
    b(porcelain, 0, 1.07, -0.29, 0.45, 0.045, 0.20)
    b(chrome, 0.16, 0.92, -0.18, 0.05, 0.04, 0.025)
    b(porcelain, 0, 0.19, 0.08, 0.27, 0.38, 0.35, cyl)
    b(porcelain, 0, 0.42, 0.08, 0.46, 0.22, 0.58, cyl)
    b(c || porcelain, 0, 0.55, 0.08, 0.46, 0.045, 0.58, cyl)
    b('#536e70', 0, 0.574, 0.08, 0.33, 0.008, 0.40, cyl)
    b(on ? '#94bfc4' : '#ced4cc', 0, 0.579, 0.08, 0.25, 0.008, 0.31, cyl)
  }
  if (k === 'Wall Sink' || k === 'Vanity Sink') {
    const vanity = k === 'Vanity Sink', w = vanity ? 1 : 0.82, d = vanity ? 0.65 : 0.54
    if (vanity) {
      b(c || '#67958b', 0, 0.43, 0, w - 0.04, 0.86, d - 0.04)
      for (const x of [-0.24, 0.24]) {
        b(c || '#67958b', x, 0.46, d / 2 - 0.025, 0.45, 0.65, 0.04)
        b(gold, x * 0.35, 0.70, d / 2 - 0.01, 0.04, 0.10, 0.02)
      }
    } else {
      b(chrome, 0, 0.62, -0.13, 0.055, 0.42, 0.055, cyl)
      b(porcelain, 0, 0.82, -0.07, 0.65, 0.19, 0.37, cyl)
    }
    b(porcelain, 0, 0.95, 0, w, 0.10, d)
    b('#aeb9b5', 0, 1.004, 0.03, w * 0.73, 0.008, d * 0.60, cyl)
    b(on ? '#9cc5cb' : '#dfdfd5', 0, 1.010, 0.03, w * 0.62, 0.008, d * 0.49, cyl)
    b(chrome, 0, 1.10, -d / 2 + 0.075, 0.05, 0.20, 0.05, cyl)
    b(chrome, 0, 1.19, -d / 2 + 0.14, 0.055, 0.045, 0.16)
    b(steel, 0, 1.016, 0.03, 0.045, 0.008, 0.045, cyl)
  }
  if (k === 'Wall Mirror') {
    b(c || oak, 0, 1.65, -0.005, 0.78, 0.88, 0.07)
    b('#9eb9c0', 0, 1.65, 0.033, 0.68, 0.78, 0.012)
    b('#c9d9db', -0.18, 1.79, 0.0395, 0.07, 0.34, 0.001).rotation.z = -0.42
  }
  if (k === 'Dart Board') {
    b(c || wood, 0, 1.73, -0.01, 0.55, 0.08, 0.55, cyl).rotation.x = Math.PI / 2
    for (const [radius, color, z] of [[0.47, dark, 0.033], [0.39, '#a45f4d', 0.037], [0.33, '#c9ba90', 0.041], [0.19, '#527e68', 0.045], [0.12, '#ddcfaa', 0.047], [0.045, '#a74e3a', 0.049]]) {
      b(color, 0, 1.73, z, radius, 0.002, radius, cyl).rotation.x = Math.PI / 2
    }
  }
  if (k === 'Billiards Table') {
    const felt = c || '#448567'
    for (const x of [-0.56, 0.56]) for (const z of [-1.05, 1.05])
      b(wood, x, 0.39, z, 0.18, 0.78, 0.18)
    b(wood, 0, 0.78, 0, 1.55, 0.23, 2.75)
    b(felt, 0, 0.91, 0, 1.35, 0.04, 2.55)
    for (const x of [-0.725, 0.725]) b(oak, x, 0.94, 0, 0.10, 0.12, 2.75)
    for (const z of [-1.325, 1.325]) b(oak, 0, 0.94, z, 1.35, 0.12, 0.10)
    for (const x of [-0.62, 0.62]) for (const z of [-1.22, 0, 1.22])
      b(dark, x, 0.934, z, 0.13, 0.009, 0.13, cyl)
    const colors = ['#ddaf4a', '#a54c3c', '#526ca0', '#ce9358', '#5b443e', '#e8d9bd']
    for (let row = 0; row < 3; row++) for (let i = 0; i <= row; i++)
      b(colors[(row + i) % colors.length], (i - row / 2) * 0.068, 0.963, -0.52 - row * 0.06, 0.06, 0.06, 0.06, stone)
    b(ivory, 0.1, 0.963, 0.62, 0.06, 0.06, 0.06, stone)
    b(oak, -0.45, 0.957, 0.2, 0.025, 0.025, 1.25)
  }
  if (k === 'Single Bed') {
    for (const x of [-0.4, 0.4]) for (const z of [-0.9, 0.9]) b(wood, x, 0.14, z, 0.09, 0.28, 0.09)
    b(wood, 0, 0.29, 0, 1, 0.20, 2.10)
    b(wood, 0, 0.79, -0.99, 1, 0.82, 0.12)
    b(ivory, 0, 0.49, 0, 0.96, 0.24, 2.00)
    b(c || '#679d89', 0, 0.60, 0.26, 0.99, 0.18, 1.50)
    b(ivory, 0, 0.69, -0.66, 0.69, 0.16, 0.40)
    b('#efbc71', 0, 0.70, 0.66, 1, 0.035, 0.34)
  }
  if (k === 'Bedside Table' || k === 'Dresser') {
    const small = k === 'Bedside Table', w = small ? 0.5 : 1.2, d = small ? 0.5 : 0.55, h = small ? 0.62 : 0.91
    b(c || oak, 0, h / 2, -0.015, w, h, d - 0.03)
    const columns = small ? 1 : 2, rows = small ? 2 : 3
    for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
      const x = (col - (columns - 1) / 2) * (w / columns), y = 0.10 + (row + 0.5) * (h - 0.14) / rows
      b(c || oak, x, y, d / 2 - 0.026, w / columns - 0.025, (h - 0.14) / rows - 0.025, 0.035)
      b(gold, x, y, d / 2 - 0.01, 0.10, 0.025, 0.02)
    }
  }
  if (k === 'Dining Chair') {
    for (const x of [-0.22, 0.22]) for (const z of [-0.23, 0.23]) b(wood, x, 0.22, z, 0.065, 0.44, 0.065)
    b(c || '#c18d63', 0, 0.48, 0, 0.56, 0.13, 0.57)
    b(wood, 0, 0.75, -0.25, 0.56, 0.50, 0.09)
    b(c || '#c18d63', 0, 0.79, -0.194, 0.48, 0.34, 0.045)
  }
}
