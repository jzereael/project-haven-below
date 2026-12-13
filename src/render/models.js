import * as T from 'three'
import { fixtures, extraDims, switched } from '../systems.js'
import { buildKitchen } from './kitchen.js'
import { openingStyle } from '../construction.js'
import { wallSpan } from './wall-joints.js'
import {
  cube,
  stone,
  cyl,
  pine,
  mats,
  mesh,
  dark,
  wood,
  oak,
  ivory,
  gold,
  glow,
  steel,
  trim,
  concrete,
} from './primitives.js'
export function buildModel(o, thumb = false, flowState, rotors = [], joins = {}, wallItems = []) {
  const state = flowState?.status.get(o)
  let on = state ? state === 'Online' : o.on !== false
  let { k, x = 0, z = 0, r = 0, c } = o,
    g = new T.Group(),
    b = (...a) => mesh(g, ...a),
    t = c || wood
  g.position.set(x, 0, z)
  g.rotation.y = (r * Math.PI) / 2
  g.userData.item = o
  function legs(w, d, h) {
    for (let a of [-1, 1]) for (let v of [-1, 1]) b(wood, a * w, h / 2, v * d, 0.08, h, 0.08)
  }
  if (k == 'Dig') {
    b(wood, -0.16, 0.89, 0, 0.155, 2.12, 0.155).rotation.z = -0.62
    b(steel, 0.38, 1.69, 0, 1.28, 0.25, 0.23).rotation.z = 0.54
    for (let j of [-1, 1])
      b('#84938d', 0.38 + j * 0.64, 1.61 + j * 0.39, 0, 0.44, 0.19, 0.18).rotation.z = 0.54 - j * 0.55
    b(gold, 0.21, 1.4, 0, 0.2, 0.29, 0.21).rotation.z = -0.62
  }
  if (k == 'Room') {
    b(oak, 0, 0.05, 0, 3, 0.1, 3)
    b(ivory, 0, 0.8, -1.4, 3, 1.6, 0.2)
    b('#d5c7aa', -1.4, 0.8, 0, 0.2, 1.6, 3)
    b(wood, 1.4, 0.25, 0, 0.2, 0.5, 3)
    b(wood, 0, 0.25, 1.4, 3, 0.5, 0.2)
  }
  if (k === 'Wall' || k === 'Door' || k === 'Window') {
    const w = o.wide ? 2 : thumb ? (k === 'Wall' ? 2.5 : k === 'Window' ? 2 : 1) : 1
    const reinforced = o.build === 'Reinforced',
      slab = reinforced || o.build === 'Concrete'
    const face = c || (slab ? (reinforced ? '#828e90' : '#a7aaa3') : '#e5d6b9')
    const metal = openingStyle(o).frame === 'Steel',
      casing = metal ? steel : wood
    if (k === 'Wall') {
      const span = (depth, accepts) => thumb
        ? { center: 0, length: w }
        : wallSpan(o, wallItems, depth, accepts)
      const body = span(0.14)
      b(face, body.center, 1.4, 0, body.length, slab ? 2.8 : 2.52, 0.14)
      if (!slab) {
        const moulding = span(0.17, (other) => other.k === 'Wall' &&
          other.build !== 'Concrete' && other.build !== 'Reinforced')
        for (const y of [0.07, 2.73]) b(wood, moulding.center, y, 0, moulding.length, 0.14, 0.17)
        // Preserve the solid core beneath trim where plaster meets a slab.
        // The moulding and core occupy different heights to avoid top-face z-fighting.
        const coreLow = body.center - body.length / 2, coreHigh = body.center + body.length / 2
        const trimLow = moulding.center - moulding.length / 2, trimHigh = moulding.center + moulding.length / 2
        for (const [lo, hi] of [[coreLow, Math.min(coreHigh, trimLow)], [Math.max(coreLow, trimHigh), coreHigh]]) {
          if (hi - lo > 1e-6) for (const y of [0.07, 2.73])
            b(face, (lo + hi) / 2, y, 0, hi - lo, 0.14, 0.14)
        }
      } else {
        for (const y of [0.92, 1.87]) b('#77807c', 0, y, 0, w, 0.018, 0.144)
        for (const x of [-0.34, 0.34]) for (const y of [0.24, 2.54]) b('#68726f', x, y, 0, 0.035, 0.035, 0.15)
      }
    } else {
      // Continuous jambs and lintel span the same full cell as a solid wall.
      for (const a of [-1, 1]) b(casing, a * (w / 2 - 0.035), 1.4, 0, 0.07, 2.8, 0.18)
      b(face, 0, 2.55, 0, w - 0.12, 0.5, 0.15)
      if (k === 'Door') {
        const span = w - 0.14,
          n = o.wide ? 2 : 1,
          leaf = span / n
        if (!o.on)
          for (let j = 0; j < n; j++) {
            const center = (j - (n - 1) / 2) * leaf,
              dir = j === 0 ? 1 : -1
            b(c || (metal ? '#52686b' : '#ad7149'), center, 1.15, 0, leaf + 0.002, 2.3, 0.12)
            for (const dx of [-1, 1]) b(casing, center + dx * (leaf / 2 - 0.033), 1.15, 0, 0.065, 2.3, 0.145)
            if (metal) {
              for (const y of [0.28, 0.91, 2.07]) {
                b(steel, center, y, 0, leaf, 0.105, 0.16)
                for (const dx of [-1, 1])
                  b('#b8c0bd', center + dx * (leaf / 2 - 0.084), y, 0, 0.04, 0.04, 0.175)
              }
              b(dark, center, 1.55, 0, 0.58, 0.42, 0.14)
              b('#93b7b9', center, 1.55, 0, 0.46, 0.3, 0.155)
            } else {
              for (const [y, h] of [
                [0.57, 0.72],
                [1.64, 1.03],
              ]) {
                b('#774833', center, y, 0, leaf - 0.25, h, 0.135)
                b(c || '#c58b5d', center, y, 0, leaf - 0.32, h - 0.07, 0.15)
              }
            }
            b(gold, center + dir * (leaf / 2 - 0.128), 1.08, 0, 0.062, 0.22, 0.23)
          }
        else {
          for (const side of o.wide ? [-1, 1] : [-1])
            b(gold, side * (span / 2 - 0.015), 1.1, 0, 0.035, 2.2, 0.2)
          b(portal, 0, 1.13, 0, span, 2.26, 0.03).castShadow = false
        }
      } else {
        b(face, 0, 0.46, 0, w - 0.12, 0.92, 0.15)
        for (const y of [0.94, 2.3]) b(casing, 0, y, 0, w, 0.1, 0.2)
        b(casing, 0, 1.62, 0, 0.05, 1.32, 0.12)
        b(
          thumb ? '#95c2ce' : o.laminated ? safetyGlass : glass,
          0,
          1.62,
          0,
          w - 0.13,
          1.36,
          o.laminated ? 0.086 : 0.04,
        )
        if (o.laminated) {
          for (const a of [-1, 1]) {
            b('#719c9d', a * (w / 2 - 0.087), 1.62, 0, 0.035, 1.28, 0.105)
            for (const y of [1.045, 2.195]) b('#b4d9d4', a * (w / 2 - 0.139), y, 0, 0.096, 0.055, 0.11)
          }
        }
      }
    }
    if (k === 'Wall' ? reinforced : metal) {
      for (const x of [-w / 2 + 0.04, w / 2 - 0.04]) b(steel, x, 1.4, 0, 0.08, 2.8, 0.196)
      for (const y of k === 'Wall' ? [0.12, 1.4, 2.68] : [2.68]) {
        b(steel, 0, y, 0, w, 0.11, 0.202)
        for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) b('#c6c8bd', x, y, 0, 0.044, 0.044, 0.217)
      }
    }
  }
  if (k == 'Floor')
    for (let i = 0; i < 5; i++) b(i % 2 ? oak : '#bc895d', 0, 0.06, (i - 2) * 0.4, 2, 0.12, 0.39)
  if (k == 'Spawn') {
    b(dark, 0, 0.05, 0, 0.68, 0.1, 0.68, cyl)
    b(wood, 0, 0.7, 0, 0.06, 1.4, 0.06)
    b('#f29947', 0.37, 1.13, 0, 0.72, 0.47, 0.05)
  }
  if (k == 'Bed') {
    legs(0.7, 0.95, 0.28)
    b(wood, 0, 0.84, -0.98, 1.6, 0.92, 0.13)
    b(wood, 0, 0.29, 0, 1.6, 0.2, 2.1)
    b(ivory, 0, 0.49, 0, 1.56, 0.24, 2)
    b(c || '#679d89', 0, 0.58, 0.28, 1.59, 0.18, 1.5)
    b('#efbc71', 0, 0.68, 0.65, 1.6, 0.04, 0.37)
    for (let a of [-1, 1]) b(ivory, a * 0.37, 0.69, -0.65, 0.65, 0.17, 0.39)
  }
  if (k == 'Sofa' || k == 'Chair') {
    let w = k == 'Chair' ? 0.52 : 2,
      d = k == 'Chair' ? 0.55 : 0.87
    legs(w * 0.41, d * 0.38, 0.37)
    b(t, 0, 0.37, 0, w, 0.13, d)
    b(c || '#db9458', 0, 0.71, -d * 0.4, w, 0.63, 0.14)
    for (let i of [-1, 1]) {
      b(c || '#edb26e', (i * w) / 4, 0.49, 0.07, w * 0.49, 0.14, d * 0.78)
      if (w > 1) {
        b(c || '#d88a52', i * 0.92, 0.6, 0, 0.16, 0.33, d)
        b(ivory, i * 0.63, 0.72, -0.1, 0.34, 0.32, 0.16).rotation.z = i * 0.22
      }
    }
  }
  if (k == 'Table' || k == 'Bench') {
    legs(0.69, 0.31, 0.76)
    b(c || oak, 0, 0.78, 0, k == 'Bench' ? 1.8 : 1.6, 0.1, k == 'Bench' ? 0.75 : 0.9)
    if (k == 'Bench') {
      b(dark, 0, 1.29, -0.32, 1.8, 0.94, 0.08)
      for (let i = 0; i < 5; i++) b(gold, i * 0.29 - 0.58, 1.3, -0.25, 0.06, 0.21 + i * 0.04, 0.07)
      b('#a54d36', 0.46, 0.94, 0.05, 0.53, 0.25, 0.31)
    }
  }
  if (k == 'Cabinet' || k == 'Bookshelf') {
    let h = k == 'Cabinet' ? 1.1 : 2,
      d = h > 1.2 ? 0.4 : 0.6
    b(t, 0, h / 2, -d * 0.44, 1.2, h, 0.04)
    for (let a of [-1, 1]) b(t, a * 0.57, h / 2, 0, 0.06, h, d)
    for (let i = 0; i < 5; i++) {
      b(c || oak, 0, 0.05 + i * h * 0.24, 0, 1.2, 0.07, d)
      if (i == 4) break
      if (h > 1.2) {
        for (let j = 0; j < 9; j++)
          b(
            ['#49786f', ivory, '#a95136', gold][(j + i) % 4],
            -0.47 + j * 0.105,
            0.25 + i * 0.48,
            0,
            0.09,
            0.31 + 0.055 * Math.sin(j),
            0.26,
          )
      } else {
        b(t, 0, 0.18 + i * 0.26, 0, 1.06, 0.21, 0.56)
        b(gold, 0, 0.18 + i * 0.26, 0.29, 0.22, 0.04, 0.04)
      }
    }
  }
  buildKitchen(k, b, c, state ? on : thumb || switched(o), joins)
  if (k == 'Stove') {
    b(c || '#607270', 0, 0.47, 0, 0.8, 0.94, 0.7)
    b(dark, 0, 0.42, 0.35, 0.66, 0.53, 0.04)
    b(ivory, 0, 0.69, 0.4, 0.61, 0.04, 0.06)
    for (let a of [-1, 1])
      for (let v of [-1, 1]) b(on ? glow : dark, a * 0.19, 0.95, v * 0.17, 0.27, 0.025, 0.27, cyl)
  }
  if (k == 'Plant' || k == 'Planter') {
    let n = k == 'Plant' ? 1 : 3
    b(c || '#bd694b', 0, 0.22, 0, n == 1 ? 0.51 : 1.4, 0.44, 0.47, n == 1 ? cyl : cube)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < 8; i++) {
        let a = i * 2.4
        b(
          i % 2 ? '#448157' : '#83a64a',
          (j - 1) * (n > 1 ? 0.44 : 0) + 0.19 * Math.cos(a),
          0.6 + i * 0.04,
          0.19 * Math.sin(a),
          0.14,
          0.28,
          0.13,
          stone,
        ).rotation.z = Math.cos(a) * 0.75
      }
  }
  if (k == 'Rug') {
    b(c || '#ae5f45', 0, 0.012, 0, 2.3, 0.023, 1.6)
    for (let a of [-1, 1])
      for (let j = 0; j < 2; j++) b(ivory, a * (0.97 - j * 0.09), 0.025, 0, 0.04, 0.005, 1.57)
  }
  let status = on ? glow : dark,
    body = c || '#62877d'
  if (k === 'Desk' || k === 'Console') {
    legs(0.65, 0.29, 0.76)
    b(k === 'Desk' ? t : steel, 0, 0.78, 0, 1.52, 0.09, 0.75)
    b(steel, 0, 1, -0.21, 0.1, 0.41, 0.09)
    b(dark, 0, 1.26, -0.22, 1.15, 0.64, 0.07)
    b(on ? '#246572' : dark, 0, 1.26, -0.175, 1.06, 0.55, 0.02)
    if (on)
      for (let i = 0; i < 8; i++)
        b(i % 3 ? ivory : trim, i * 0.12 - 0.43, 1.18, -0.159, 0.073, 0.17 + 0.11 * Math.sin(i * 4), 0.01)
    b(steel, 0, 0.845, 0.12, 0.67, 0.05, 0.23)
    for (let j = 0; j < 3; j++) b(ivory, 0, 0.874, 0.05 + j * 0.065, 0.6, 0.01, 0.025)
  }
  if (k === 'Gaming Rig' || k === 'Curved Gaming Rig') {
    legs(0.78, 0.36, 0.73)
    b(c || oak, 0, 0.77, 0, 1.8, 0.08, 0.9)
    b(steel, 0, 0.66, -0.32, 1.56, 0.08, 0.06)
    if (k === 'Curved Gaming Rig') {
      // 50-inch, 32:9 panel with a faceted 1500R curve.
      const radius = 1.5, arc = 1.22, segments = 13, step = arc / radius / segments
      b(steel, -0.18, 0.98, -0.24, 0.09, 0.34, 0.09)
      b(dark, -0.18, 0.83, -0.21, 0.38, 0.035, 0.29)
      for (let i = 0; i < segments; i++) {
        const angle = (i - (segments - 1) / 2) * step,
          x = -0.18 + radius * Math.sin(angle),
          z = -0.25 + radius * (1 - Math.cos(angle))
        b(dark, x, 1.17, z, arc / segments + 0.004, 0.374, 0.055).rotation.y = -angle
        b(on ? '#285e78' : '#202a2c', x - 0.032 * Math.sin(angle), 1.17, z + 0.032 * Math.cos(angle),
          arc / segments + 0.001, 0.344, 0.008).rotation.y = -angle
        if (on) {
          b(i % 2 ? '#77cbd0' : '#a3a1df', x - 0.039 * Math.sin(angle), 1.13 + 0.065 * Math.sin(i * 0.65),
            z + 0.039 * Math.cos(angle), arc / segments * 0.78, 0.045, 0.004).rotation.y = -angle
        }
      }
    } else {
      // Dual displays face the same direction as the existing Desk.
      for (const x of [-0.54, 0.12]) {
        b(steel, x, 0.98, -0.24, 0.07, 0.34, 0.08)
        b(dark, x, 1.17, -0.24, 0.64, 0.39, 0.06)
        b(on ? '#285e78' : '#202a2c', x, 1.17, -0.205, 0.60, 0.35, 0.012)
        if (on) {
          for (const i of [0, 1, 2, 3]) {
            b(i % 2 ? '#77cbd0' : '#a3a1df', x - 0.21 + i * 0.14, 1.12 + i * 0.025, -0.196, 0.10, 0.05, 0.005)
          }
        }
        b(dark, x, 0.83, -0.22, 0.21, 0.035, 0.16)
      }
    }
    // Tower with front intake fans and a contrasting side panel.
    b('#263332', 0.65, 1.08, -0.08, 0.30, 0.54, 0.53)
    b('#465654', 0.49, 1.08, -0.08, 0.018, 0.46, 0.44)
    for (const y of [0.91, 1.08, 1.25]) {
      b(on ? '#69c9c2' : steel, 0.65, y, 0.192, 0.14, 0.018, 0.14, cyl).rotation.x = Math.PI / 2
      b(dark, 0.65, y, 0.204, 0.07, 0.018, 0.07, cyl).rotation.x = Math.PI / 2
    }
    b(on ? '#a79bdc' : dark, 0.65, 0.84, 0.19, 0.22, 0.025, 0.018)
    b(dark, -0.13, 0.825, 0.18, 0.64, 0.03, 0.24)
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 10; col++)
        b(on ? '#8daac3' : steel, -0.39 + col * 0.057, 0.845, 0.10 + row * 0.07, 0.044, 0.012, 0.045)
    b('#414d4d', 0.36, 0.824, 0.20, 0.23, 0.025, 0.28)
    b(dark, 0.36, 0.85, 0.20, 0.105, 0.045, 0.16, stone)
  }
  if (k === '65-inch TV' || k === 'Wall 85-inch TV') {
    const mounted = k === 'Wall 85-inch TV',
      w = mounted ? 1.882 : 1.439,
      h = mounted ? 1.059 : 0.809,
      y = mounted ? 1.58 : 1.10
    if (mounted) {
      b(steel, 0, y, -0.16, 0.52, 0.32, 0.04)
      for (const x of [-0.16, 0.16]) b(steel, x, y, -0.105, 0.06, 0.26, 0.07)
    } else {
      b(c || oak, 0, 0.31, 0, 1.6, 0.50, 0.55)
      for (const x of [-0.52, 0, 0.52]) {
        b(c || '#b68b61', x, 0.31, 0.24, 0.47, 0.40, 0.018)
        b(steel, x, 0.42, 0.26, 0.16, 0.035, 0.03)
      }
      for (const x of [-0.64, 0.64])
        for (const z of [-0.17, 0.17]) b(steel, x, 0.03, z, 0.08, 0.06, 0.08)
      for (const x of [-0.48, 0.48]) b(steel, x, 0.63, 0, 0.12, 0.14, 0.34)
    }
    b(mounted ? c || '#263332' : '#263332', 0, y, -0.04, w + 0.04, h + 0.04, 0.07)
    b(on ? '#294d61' : '#202a2c', 0, y, 0.002, w, h, 0.012)
    if (on) {
      b('#608f9b', 0, y + h * 0.1, 0.012, w * 0.90, h * 0.68, 0.006)
      b('#426d72', -w * 0.23, y - h * 0.1, 0.017, w * 0.45, h * 0.30, 0.005)
      b('#82a18c', w * 0.23, y - h * 0.14, 0.017, w * 0.45, h * 0.23, 0.005)
      b('#d5b87b', -w * 0.29, y + h * 0.32, 0.017, 0.12, 0.12, 0.005, cyl).rotation.x = Math.PI / 2
    }
    b(on ? '#81c9b7' : dark, w * 0.46, y - h / 2 - 0.01, 0.005, 0.024, 0.012, 0.012)
  }
  if (k === 'Lounger' || k === 'Ottoman') {
    legs(0.3, 0.25, 0.22)
    b(wood, 0, 0.22, 0, 0.73, 0.15, 0.63)
    b(c || '#c97d58', 0, 0.38, 0, 0.76, 0.24, 0.65)
    if (k === 'Lounger') {
      b(c || '#c97d58', 0, 0.74, -0.35, 0.91, 0.91, 0.23).rotation.x = -0.14
      for (let a of [-1, 1]) b(c || '#dc936d', a * 0.39, 0.51, 0, 0.17, 0.32, 0.88)
      b(ivory, 0, 0.71, -0.13, 0.49, 0.33, 0.18).rotation.x = -0.2
    }
  }
  if (k === 'Bunks') {
    for (let s of [-1, 1]) for (let v of [-1, 1]) b(t, 0.51 * s, 1, v * 0.99, 0.09, 2, 0.09)
    for (let h of [0.27, 1.51]) {
      b(t, 0, h, 0, 1.1, 0.15, 2.05)
      b(ivory, 0, h + 0.12, 0, 0.97, 0.14, 1.94)
      b(body, 0, h + 0.19, 0.28, 0.98, 0.1, 1.35)
      b(ivory, 0, h + 0.26, -0.71, 0.78, 0.13, 0.36)
    }
    for (let i = 0; i < 6; i++) b(wood, 0, 0.23 + i * 0.27, 1, 0.99, 0.06, 0.08)
  }
  if (k === 'Steel Bunks') {
    for (const x of [-0.53, 0.53])
      for (const z of [-0.98, 0.98]) b(steel, x, 1.05, z, 0.08, 2.10, 0.08)
    for (const y of [0.32, 1.48]) {
      b(steel, 0, y, 0, 1.12, 0.12, 2.04)
      b(ivory, 0, y + 0.14, 0, 1.01, 0.16, 1.92)
      b(c || '#679d89', 0, y + 0.24, 0.25, 1.02, 0.06, 1.40)
      b(ivory, 0, y + 0.26, -0.72, 0.72, 0.12, 0.34)
    }
    for (const y of [1.81, 2.02]) {
      b(steel, -0.53, y, 0, 0.06, 0.06, 2.04)
      b(steel, 0.53, y, -0.35, 0.06, 0.06, 1.34)
      for (const z of [-0.98, 0.98]) b(steel, 0, y, z, 1.12, 0.06, 0.06)
    }
    for (const x of [0.20, 0.52]) b(steel, x, 0.86, 1, 0.055, 1.72, 0.055)
    for (let i = 0; i < 6; i++) b(steel, 0.36, 0.22 + i * 0.25, 1, 0.34, 0.05, 0.055)
  }
  if (['Kitchen Cupboard', 'Corner Cupboard', 'Tall Cupboard', 'Wall Cupboard'].includes(k)) {
    const upper = k === 'Wall Cupboard',
      tall = k === 'Tall Cupboard',
      corner = k === 'Corner Cupboard',
      d = upper ? 0.36 : corner ? 1 : 0.75,
      h = upper ? 0.75 : tall ? 2.18 : 0.91,
      bottom = upper ? 1.55 : 0,
      face = c || '#67958b'
    b(face, 0, bottom + h / 2, -0.02, 0.98, h, d - 0.04)
    for (const x of [-0.25, 0.25]) {
      b(face, x, bottom + h / 2, d / 2 - 0.035, 0.47, h - 0.12, 0.038)
      b(gold, x * 0.30, bottom + (upper ? 0.17 : h * 0.76), d / 2 - 0.009, 0.035, 0.12, 0.018)
    }
    if (!upper && !tall) b('#d1cbb8', 0, 0.94, 0, 1, 0.06, d)
    if (!upper) b(steel, 0, 0.045, 0, 0.96, 0.09, d - 0.06)
    if (!upper && !tall) {
      // Bridge only the small body/plinth setbacks; the top already spans the footprint.
      for (const side of [-1, 1]) {
        if (!joins[side < 0 ? 'left' : 'right']) continue
        b(face, side * 0.495, 0.50, -0.02, 0.01, 0.82, d - 0.04)
        b(steel, side * 0.49, 0.045, 0, 0.02, 0.09, d - 0.06)
      }
      if (joins.back) b(face, 0, 0.50, -d / 2 + 0.005, 0.98, 0.82, 0.01)
      if (joins.front) b(face, 0, 0.50, d / 2 - 0.01, 0.98, 0.82, 0.02)
    }
    if (corner) {
      b(face, 0.465, 0.47, 0, 0.035, 0.78, 0.94)
      b(gold, 0.487, 0.73, 0.28, 0.018, 0.10, 0.035)
    }
  }
  if (k === 'Bar Counter' || k === 'Corner Bar') {
    const corner = k === 'Corner Bar'
    b(c || wood, 0, 0.53, -0.13, 0.96, 1.06, 0.70)
    b('#d5a46d', 0, 1.09, 0, 1, 0.08, 1)
    for (const x of [-0.33, 0, 0.33]) b(c || oak, x, 0.52, 0.23, 0.29, 0.80, 0.04)
    b(steel, 0, 0.15, 0.40, 0.96, 0.05, 0.07)
    for (const side of [-1, 1]) {
      if (!joins[side < 0 ? 'left' : 'right']) continue
      b(c || wood, side * 0.49, 0.53, -0.13, 0.02, 1.06, 0.70)
      b(steel, side * 0.49, 0.15, 0.40, 0.02, 0.05, 0.07)
    }
    // A perpendicular neighbour automatically closes the exposed return.
    if (joins.front) b(c || wood, 0, 0.53, 0.36, 0.96, 1.06, 0.28)
    if (joins.back) b(c || wood, 0, 0.53, -0.49, 0.96, 1.06, 0.02)
    if (corner) {
      b(c || wood, 0.30, 0.53, 0.12, 0.36, 1.06, 0.72)
      b(steel, 0.40, 0.15, 0, 0.07, 0.05, 0.96)
    }
  }
  if (k === 'Bar Stool') {
    b(steel, 0, 0.035, 0, 0.52, 0.07, 0.52, cyl)
    b(steel, 0, 0.43, 0, 0.09, 0.80, 0.09, cyl)
    b(steel, 0, 0.32, 0, 0.34, 0.04, 0.34, cyl)
    b(c || '#679d89', 0, 0.87, 0, 0.48, 0.12, 0.48, cyl)
  }
  if (k === 'Back Bar') {
    b(c || wood, 0, 0.44, 0, 0.98, 0.88, 0.72)
    b(steel, 0, 1.46, -0.30, 0.98, 1.16, 0.06)
    for (const x of [-0.46, 0.46]) b(c || wood, x, 1.46, 0, 0.06, 1.16, 0.72)
    for (const y of [0.90, 1.40, 1.90, 2.06]) b(c || oak, 0, y, 0, 1, 0.05, 0.75)
    for (const y of [0.925, 1.425])
      for (let i = 0; i < 6; i++) {
        const x = -0.36 + i * 0.144
        b(['#3f7766', '#9c784a', '#83a8ad'][i % 3], x, y + 0.14, -0.08, 0.09, 0.28, 0.09, cyl)
        b(ivory, x, y + 0.315, -0.08, 0.04, 0.07, 0.04, cyl)
      }
  }
  if (k === 'Wardrobe' || k === 'Fridge') {
    let fridge = k === 'Fridge',
      w = fridge ? 0.82 : 1.5,
      h = fridge ? 1.86 : 2.18
    b(fridge ? steel : wood, 0, h / 2, 0, w, h, 0.58)
    for (let v of [-1, 1]) {
      b(
        c || (fridge ? ivory : oak),
        fridge ? 0 : v * 0.37,
        h / 2 + (fridge ? v * 0.46 : 0),
        0.3,
        fridge ? 0.8 : 0.72,
        fridge ? 0.895 : h - 0.06,
        0.06,
      )
      b(steel, fridge ? -0.28 : v * 0.09, h / 2 + (fridge ? v * 0.32 : 0), 0.35, 0.045, 0.38, 0.05)
    }
  }
  if (k === 'Sink' || k === 'Bathtub') {
    let bath = k === 'Bathtub',
      w = bath ? 1.78 : 1.2,
      h = bath ? 0.57 : 0.94,
      d = bath ? 0.84 : 0.66
    b(body, 0, h * 0.4, 0, w - 0.03, h * 0.8, d - 0.03)
    b(ivory, 0, h - 0.09, 0, w, 0.18, d)
    b(on ? '#79bbbf' : '#c9c3b1', 0, h + 0.004, 0, w - 0.19, 0.01, d - 0.19)
    b(steel, 0, h + 0.13, -d * 0.4, 0.055, 0.26, 0.055)
    b(steel, 0, h + 0.26, -0.14, 0.055, 0.05, 0.27)
  }
  if (k === 'Piano') {
    b(c || '#553c34', 0, 0.61, -0.1, 1.43, 1.22, 0.43)
    b(wood, 0, 0.69, 0.15, 1.44, 0.12, 0.34)
    for (let i = 0; i < 24; i++) {
      b(ivory, -0.66 + i * 0.057, 0.78, 0.17, 0.054, 0.06, 0.28)
      if (i % 7 != 2 && i % 7 != 6) b(dark, -0.635 + i * 0.057, 0.83, 0.1, 0.026, 0.05, 0.14)
    }
    for (let i of [-1, 1]) b(t, 0.66 * i, 0.34, 0.23, 0.09, 0.68, 0.09)
  }
  if (k === 'Aquarium') {
    b(t, 0, 0.39, 0, 1.43, 0.78, 0.51)
    b(on ? '#297c8b' : '#304444', 0, 1.15, -0.24, 1.43, 0.75, 0.05)
    b(steel, 0, 1.55, 0, 1.46, 0.1, 0.56)
    for (let j = 0; j < 6; j++) {
      b(j % 2 ? gold : ivory, 0.45 * Math.sin(j * 3.8), 0.94 + j * 0.086, 0.07, 0.12, 0.055, 0.045, stone)
      b('#7ca15d', j * 0.24 - 0.57, 0.91, -0.1, 0.06, 0.16, 0.05, stone)
    }
    b(glass, 0, 1.15, 0, 1.42, 0.73, 0.5)
  }
  if (fixtures.includes(k)) {
    let y = { Pendant: 2.15, Neon: 2.64, Lantern: 0.49, Globe: 1.19 }[k],
      col = c || { Pendant: '#ffb560', Neon: '#86cdff', Lantern: '#ff9756', Globe: '#ffddb0' }[k]
    let bright = on ? (mats['lit' + col] ??= new T.MeshBasicMaterial({ color: col })) : steel
    if (k === 'Pendant') {
      b(steel, 0, 2.51, 0, 0.04, 0.55, 0.04, cyl)
      b(t, 0, 2.29, 0, 0.62, 0.31, 0.62, pine)
      b(bright, 0, 2.1, 0, 0.16, 0.14, 0.16, stone)
    }
    if (k === 'Neon') {
      for (let v of [-1, 1]) {
        b(steel, 0, 2.74, v * 0.14, 1.66, 0.09, 0.08)
        b(bright, 0, y, v * 0.14, 1.58, 0.12, 0.07)
      }
    }
    if (k === 'Lantern') {
      b(bright, 0, 0.44, 0, 0.3, 0.64, 0.3, cyl)
      for (let h of [0.1, 0.8]) b(steel, 0, h, 0, 0.4, 0.1, 0.4, cyl)
      for (let v of [-1, 1]) b(steel, 0.16 * v, 0.45, 0, 0.03, 0.76, 0.03)
    }
    if (k === 'Globe') {
      b(steel, 0, 0.04, 0, 0.4, 0.08, 0.4, cyl)
      b(wood, 0, 0.55, 0, 0.06, 1.1, 0.06, cyl)
      b(bright, 0, y, 0, 0.21, 0.21, 0.21, stone)
    }
    if (on && !thumb) {
      let l = new T.PointLight(col, 8, 5, 1.5)
      l.position.y = y - 0.14
      g.add(l)
    }
  }
  if (k === 'Pump') {
    b(steel, 0, 0.085, 0, 1.12, 0.17, 0.77)
    b(body, -0.19, 0.43, 0, 0.57, 0.51, 0.59)
    for (let i = 0; i < 5; i++) b(steel, -0.41 + i * 0.105, 0.45, 0, 0.042, 0.58, 0.62)
    b('#428db2', 0.25, 0.5, 0.04, 0.61, 0.42, 0.61, cyl).rotation.x = Math.PI / 2
    b(steel, 0.25, 0.5, 0.27, 0.42, 0.09, 0.42, cyl).rotation.x = Math.PI / 2
    b(status, 0.25, 0.5, 0.33, 0.22, 0.055, 0.22, cyl).rotation.x = Math.PI / 2
    b('#67adbf', 0.26, 0.96, 0, 0.16, 0.58, 0.16, cyl)
    b('#67adbf', 0.04, 1.22, 0, 0.16, 0.59, 0.16, cyl).rotation.z = Math.PI / 2
    for (let y of [0.86, 1.14]) b(steel, 0.26, y, 0, 0.23, 0.061, 0.23, cyl)
    b(steel, -0.23, 0.92, 0, 0.41, 0.33, 0.32)
    b(status, -0.23, 0.95, 0.166, 0.27, 0.109, 0.035)
  }
  if (k === 'Cistern' || k === 'Nuclear' || k === 'Scrubber') {
    let w = { Nuclear: 1.61, Cistern: 1.2, Scrubber: 0.74 }[k]
    b(body, 0, 1.1, 0, w, 2.14, w, cyl)
    for (let y of [0.15, 0.65, 1.57, 2.09]) b(steel, 0, y, 0, w + 0.04, 0.115, w + 0.04, cyl)
    for (let i = 0; i < 12; i++) {
      let a = (i * Math.PI) / 6
      b(
        on ? (k === 'Cistern' ? '#80cfe3' : glow) : dark,
        Math.sin(a) * w * 0.5,
        1.1,
        Math.cos(a) * w * 0.5,
        0.07,
        0.76,
        0.06,
      ).rotation.y = a
    }
    b(steel, 0, 2.27, 0, w * 0.76, 0.18, w * 0.76, cyl)
    if (k === 'Cistern') {
      b(steel, 0, 1.1, 0.63, 0.29, 1.52, 0.075)
      for (let i = 0; i < 9; i++)
        b(
          on && (!state || flowState.tank * 9 > i * flowState.tankSize) ? '#62dbff' : '#192e3d',
          0,
          0.48 + i * 0.155,
          0.68,
          0.205,
          0.113,
          0.035,
        )
    }
  }
  if (['Ventilator', 'Battery', 'Geothermal', 'Recycler', 'Purifier'].includes(k)) {
    let w = extraDims[k][0] - 0.04,
      d = extraDims[k][1] - 0.08
    b(body, 0, 0.77, 0, w, 1.54, d)
    b(steel, 0, 1.55, 0, w + 0.04, 0.09, d + 0.03)
    b(steel, 0, 1.31, d / 2, w * 0.9, 0.25, 0.05)
    for (let i = -1; i <= 1; i++) b(status, i * 0.19, 1.31, d / 2 + 0.032, 0.12, 0.07, 0.03)
    if (k === 'Ventilator')
      for (let v of [-1, 1]) {
        b(steel, v * 0.345, 0.71, d / 2, 0.64, 0.08, 0.64, cyl).rotation.x = Math.PI / 2
        for (let n = 0; n < 4; n++) {
          let blade = b(concrete, v * 0.345, 0.71, d / 2 + 0.05, 0.58, 0.055, 0.038)
          blade.userData.phase = blade.rotation.z = (n * Math.PI) / 4
          if (state === 'Online' && !thumb) rotors.push(blade)
        }
      }
    else if (k === 'Battery')
      for (let j = 0; j < 5; j++) {
        b(dark, 0, 0.2 + 0.2 * j, d / 2, 0.84, 0.16, 0.05)
        b(
          on && (!state || flowState.charge * 5 > j * flowState.capacity) ? glow : steel,
          -0.29,
          0.2 + 0.2 * j,
          d / 2 + 0.03,
          0.13,
          0.04,
          0.015,
        )
      }
    else
      for (let j = -1; j <= 1; j++) {
        b(k === 'Geothermal' ? trim : '#89c0c8', j * w * 0.28, 0.66, d * 0.4, 0.21, 0.97, 0.21, cyl)
        for (let y of [0.24, 1]) b(steel, j * w * 0.28, y, d * 0.4, 0.225, 0.09, 0.225, cyl)
      }
  }
  if (k === 'Intercom') {
    b(steel, 0, 0.55, 0, 0.14, 1.1, 0.14)
    b(steel, 0, 0.04, 0, 0.53, 0.08, 0.44)
    b(body, 0, 1.31, 0, 0.52, 0.61, 0.23)
    b(dark, 0, 1.38, 0.12, 0.4, 0.29, 0.04)
    b(status, 0, 1.16, 0.13, 0.16, 0.055, 0.04)
  }
  if (k === 'Hydroponics' || k === 'Orchard' || k === 'Pantry') {
    let food = k === 'Pantry',
      w = extraDims[k][0] - 0.09
    for (let v of [-1, 1]) b(food ? t : steel, (v * w) / 2, 1, 0, 0.07, 2, 0.58)
    for (let h of [0.2, 1, 1.91]) {
      b(food ? t : body, 0, h, 0, w, 0.13, 0.61)
      if (!food) b(status, 0, h - 0.08, 0, w * 0.88, 0.032, 0.29)
      if (h > 1) continue
      for (let j = -2; j <= 2; j++) {
        let x = j * w * 0.18
        if (food) {
          b(j % 2 ? gold : body, x, h + 0.25, 0, 0.18, 0.35, 0.22, cyl)
          b(ivory, x, h + 0.44, 0, 0.18, 0.05, 0.22, cyl)
        } else {
          b(wood, x, h + 0.17, 0, 0.21, 0.19, 0.21, cyl)
          for (let v of [-1, 1])
            b(on ? '#72ac4b' : '#526c49', x + 0.07 * v, h + 0.39, 0, 0.115, 0.22, 0.15, stone).rotation.z =
              -v * 0.49
          if (k === 'Orchard') b(gold, x, h + 0.43, 0.13, 0.09, 0.09, 0.09, stone)
        }
      }
    }
  }

  if (['Lamp', 'Ceiling', 'Strip'].includes(k)) {
    let h = k == 'Lamp' ? 1.55 : 2.61,
      w = k == 'Strip' ? 1.44 : 0.44
    if (k == 'Lamp') {
      b(dark, 0, 0.05, 0, 0.4, 0.1, 0.4, cyl)
      b(wood, 0, 0.75, 0, 0.055, 1.5, 0.055, cyl)
    } else b(dark, 0, 2.74, 0, w + 0.06, 0.12, 0.34)
    b(on ? glow : dark, 0, h, 0, w, k == 'Lamp' ? 0.39 : 0.15, 0.34, k == 'Strip' ? cube : cyl)
    if (on && !thumb) {
      let l = new T.PointLight(c || (k == 'Strip' ? '#b2e7ff' : '#ffb859'), 9, 5, 1.6)
      l.position.y = h - 0.22
      g.add(l)
    }
  }
  return g
}
const safetyGlass = new T.MeshStandardMaterial({
  color: '#659ca3',
  transparent: true,
  opacity: 0.47,
  roughness: 0.18,
})
const portal = new T.MeshBasicMaterial({ visible: false }),
  glass = new T.MeshStandardMaterial({ color: '#95c2ce', transparent: true, opacity: 0.27 })
