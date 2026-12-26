import './operations.css'
import { shelter, colors, takeBreak } from './campaign.js'
import { modeSelector, operations, browse } from './operations.js'
import { stickVector, pair, twist } from './touch.js'
import { readGame, uniqueName, checkpoint, addGame, removeSave } from './saves.js'
import {
  connectFloors,
  isDevice,
  switched,
  catalog,
  equipment,
  fixtures,
  domestic,
  notes,
  network,
  simulate,
  cycle,
  logEvent,
} from './systems.js'
import {
  fresh,
  bounds,
  open,
  count,
  dig,
  covered,
  ready,
  unlock,
  expand,
  migrate,
  MAX_LEVELS,
  MAX_GROWTH,
  GOAL,
} from './excavation.js'
import { rise, start, side, split, moveHall, defaults } from './access.js'
import * as T from 'three'
import {
  Menu,
  Save,
  House,
  FolderOpen,
  CircleHelp,
  ArrowLeft,
  Wind,
  Play,
  Zap,
  Droplet,
  Settings2,
  Pickaxe,
  LockOpen,
  Lock,
  Expand,
  Layers,
  Undo2,
  Redo2,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  Settings,
  Footprints,
  MousePointer2,
  Hammer,
  Sofa,
  Leaf,
  Lightbulb,
  Eraser,
  RotateCcw,
  RotateCw,
  Plus,
  Minus,
  Scan,
  Grid2x2,
  Box,
  CloudCheck,
  Move,
  Trash2,
  Eye,
  ArrowUp,
} from 'lucide'

import { $, icon, makeButtonFactory, clear, escapeText } from './ui.js'
import {
  cube,
  stone,
  cyl,
  pine,
  mesh,
  dark,
  wood,
  ivory,
  glow,
  concrete,
  steel,
  trim,
  tread,
} from './render/primitives.js'
import { buildModel } from './render/models.js'
import { frameBuilder } from './camera.js'
import {
  clamp,
  edge,
  dims,
  size,
  overlap,
  valid as fits,
  fitRotation,
  lightClearance,
  wallMounted,
  snapMounted,
  snapCounter,
  counterConnections,
  removeUnsupportedMounts,
  canWalk as traversable,
  region as footprint,
  regionError,
  erasePlan,
  roomCorners,
  roomResizeAnchor,
  touchRoomPlan,
  edgeAt as edgeOn,
  openingStyle,
  fitOpening as replaceOpening,
  entrancePlan,
} from './construction.js'
const canvas = $('canvas'),
  dlg = $('dialog'),
  button = makeButtonFactory(tone)
canvas.addEventListener('webglcontextcreationerror', () => {
  dlg.innerHTML = '<h2>3D graphics unavailable</h2><p>Haven Below needs WebGL 2. Open the game in a browser with hardware acceleration enabled, then reload. Your saved shelters have not been changed.</p>'
  if (!dlg.open) dlg.showModal()
})
const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }),
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 120),
  fp = new T.PerspectiveCamera(72, 1, 0.035, 85),
  V = T.Vector3,
  world = new T.Group(),
  land = new T.Group(),
  ray = new T.Raycaster()
R.shadowMap.enabled = true
R.shadowMap.type = T.PCFSoftShadowMap
R.shadowMap.autoUpdate = false
R.shadowMap.needsUpdate = true
const hemi = new T.HemisphereLight(0xfffbea, 0xc4bdce, 1.66),
  sun = new T.DirectionalLight(0xffedcf, 2.12)
sun.position.set(-7, 15, 6)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 })
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = 0.019
scene.add(hemi, sun, land, world)
let seed = 7
function rand() {
  return (seed = (seed * 16807) % 2147483647) / 2147483647
}
const base = (...a) => mesh(land, ...a)
base('#524940', 0, -1.13, 0, 15.8, 1.65, 13.8)
base('#82705b', 0, -0.49, 0, 16, 0.48, 14)
base('#91ab60', 0, -0.19, 0, 16.06, 0.26, 14.06)
base('#555c54', 0, -0.12, 0, 12.32, 0.21, 10.32)
for (let i = 0; i < 4; i++) {
  let g = new T.Group()
  land.add(g)
  g.rotation.y = (i * Math.PI) / 2
  let n = i % 2 ? 7 : 8
  for (let x = -n + 0.45; x < n; x += 0.87) {
    let z = 15 - n
    for (let j = 0; j < 2; j++)
      mesh(
        g,
        ['#615548', '#786455', '#514b45', '#90745b'][Math.floor(rand() * 4)],
        -x,
        -1.47 + j * 0.78 + rand() * 0.19,
        z - 0.21,
        0.55 + rand() * 0.27,
        0.54 + rand() * 0.18,
        0.39 + rand() * 0.22,
        stone,
      ).rotation.z = rand()
    mesh(g, rand() < 0.5 ? '#91ab60' : '#839e56', x, -0.19, z - 0.23, 0.62, 0.22, 0.43, stone)
    for (let j = 0; j < 3; j++) {
      let s = rand() * 0.29 + 0.08
      mesh(
        g,
        ['#697f42', '#a4b951', '#658649', '#c2c75b'][j],
        x + rand() * 0.45,
        0,
        z - rand() * 1.16 - 0.28,
        s,
        s * 0.84,
        s,
        stone,
      )
    }
    if (rand() < 0.4) mesh(g, '#938b77', x, 0.04, z - 0.8, 0.42, 0.33, 0.38, stone)
  }
}
function tree(x, z, s) {
  base(wood, x, s * 0.2, z, 0.18 * s, 0.55 * s, 0.18 * s, cyl)
  for (let i = 0; i < 3; i++)
    base(
      ['#285f4c', '#34775a', '#57905d'][i],
      x,
      s * (0.53 + i * 0.29),
      z,
      (1.03 - 0.16 * i) * s,
      0.88 * s,
      (1.03 - 0.16 * i) * s,
      pine,
    ).rotation.y = i * 0.4
}
for (let [x, z, s] of [
  [-7, -5, 2.4],
  [-5.6, -6, 1.7],
  [-7, -2, 1.5],
  [-7, 2.2, 2],
  [-6.9, 4, 1.2],
  [6.85, -5.7, 2.5],
  [5, -6, 1.55],
  [7, -3, 1.3],
  [7, 4, 1.2],
  [-4, 6, 1.1],
  [2.6, -6, 1.2],
  [-3, -6, 1.6],
])
  tree(x, z, s)
for (let x of [-6.36, 6.36])
  for (let z of [-5.34, 5.34, 0]) {
    base(dark, x, 0.33, z, 0.22, 0.7, 0.22)
    base(glow, x, 0.75, z, 0.24, 0.28, 0.24)
    base(dark, x, 0.92, z, 0.32, 0.09, 0.32)
  }
const scenery = land.children.slice(1)
const core = new T.Group(),
  outside = new T.Group(),
  structure = new T.Group()
scene.add(core, outside)
structure.add(land, world)
scene.add(structure)
const signCache = new Map()
function sign(g, text, x, y, z, w, h, color = '#23473f') {
  let id = text + color
  if (!signCache.has(id)) {
    let c = document.createElement('canvas')
    c.width = 512
    c.height = 128
    let ctx = c.getContext('2d')
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 512, 128)
    ctx.fillStyle = '#fff4cd'
    ctx.font = 'bold 78px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(text, 256, 91, 470)
    let map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    signCache.set(id, new T.MeshBasicMaterial({ map }))
  }
  mesh(g, signCache.get(id), x, y, z, w, h, 0.015)
}
let surface = false,
  flight = null,
  ground = 0
function door(g, x, z, entry, exterior = false) {
  let { paint, door } = entry,
    b = (c, dx, y, dz, w, h, d, geo) => mesh(g, c, x + dx, y, z + dz, w, h, d, geo)
  b(steel, 0, 1.19, 0, 1.74, 2.38, 0.14)
  b(paint, 0, 1.12, 0.09, 1.44, 2.24, 0.12)
  for (let s of [-1, 1]) {
    b(trim, s * 0.79, 1.16, 0.09, 0.045, 2.25, 0.07)
    if (door === 'Reinforced')
      for (let j = 0; j < 4; j++) {
        b(steel, s * 0.57, 0.32 + j * 0.51, 0.2, 0.32, 0.1, 0.12)
        b('#a4b5ae', s * 0.62, 0.32 + j * 0.51, 0.27, 0.05, 0.05, 0.04)
      }
  }
  if (door === 'Vault') {
    for (let [r, d, c] of [
      [1.38, 0.18, steel],
      [1.16, 0.24, concrete],
      [0.89, 0.27, paint],
      [0.28, 0.42, trim],
    ])
      b(c, 0, 1.19, 0.17, r, d, r, cyl).rotation.x = Math.PI / 2
    for (let i = 0; i < 3; i++) b(steel, 0, 1.19, 0.4, 0.72, 0.06, 0.06).rotation.z = (i * Math.PI) / 3
  } else {
    b(steel, 0, 1.6, 0.16, 0.83, 0.43, 0.04)
    b('#a7d3ce', 0, 1.6, 0.19, 0.71, 0.32, 0.04)
    b(trim, 0.34, 1, 0.22, 0.35, 0.08, 0.14)
    if (door === 'Reinforced') for (let y of [0.53, 1.97]) b(steel, 0, y, 0.17, 1.4, 0.11, 0.07)
  }
  b(glow, 0, 2.43, 0.11, 1.18, 0.07, 0.13)
  sign(g, exterior ? 'HAVEN' : 'SURFACE', x, 2.63, z + 0.13, 1.1, 0.23)
}
function buildSurface() {
  outside.clear()
  let e = project.entry,
    b = (...a) => mesh(outside, ...a)
  renewables(b)
  b('#85a655', 0, -0.13, 0, 16, 0.25, 14)
  for (let i = 0; i < 10; i++) b(i % 2 ? '#c3bc9f' : '#b4b59b', 0, 0.003, 4.8 - i * 0.87, 1.88, 0.03, 0.8)
  if (e.style === 'Manhole') {
    for (let [r, y, c] of [
      [2.6, 0.07, concrete],
      [2.16, 0.16, steel],
      [1.91, 0.23, e.paint],
    ])
      b(c, 0, y, -4.5, r, 0.14, r, cyl)
    for (let i = -3; i <= 3; i++) b(steel, 0, 0.32, -4.5 + i * 0.2, 1.5 - Math.abs(i) * 0.14, 0.06, 0.075)
    for (let i of [-1, 1]) b(trim, i * 0.39, 0.39, -4.5, 0.14, 0.12, 0.54)
  } else {
    let wide = e.style === 'Hillside'
    b(concrete, 0, 1.37, -5.15, 3.5, 2.75, 2.7)
    b(wide ? '#719146' : steel, 0, 2.82, -5.15, 3.84, 0.24, 3)
    for (let s of [-1, 1]) {
      b('#687b71', s * 1.48, 1.39, -3.73, 0.44, 2.78, 0.43)
      if (wide)
        for (let j = 0; j < 4; j++)
          b(j % 2 ? '#698c46' : '#80a655', s * (2 + j * 0.51), 0.1, -5.14, 1.24, 2.62 - j * 0.53, 1.69, stone)
      else for (let j = 0; j < 4; j++) b(steel, s * 1.46, 0.8 + j * 0.19, -3.5, 0.31, 0.08, 0.05)
    }
    door(outside, 0, -3.72, e, true)
  }
  b(steel, 4.6, 0.06, 3.7, 1.72, 0.12, 1.68)
  b('#719783', 4.6, 0.15, 3.7, 1.47, 0.09, 1.44)
  for (let i of [-1, 1]) b(trim, 4.6 + i * 0.58, 0.21, 3.7, 0.09, 0.06, 1.32)
  for (let s of [-1, 1])
    for (let j = 0; j < 4; j++) {
      let x = s * 1.32,
        z = -3 + j * 2.6
      b(steel, x, 0.32, z, 0.14, 0.64, 0.14)
      b(glow, x, 0.71, z, 0.19, 0.2, 0.19)
    }
}
function stair(i) {
  let g = new T.Group()
  core.add(g)
  g.position.y = -i * rise
  g.scale.x = side(i)
  const b = (...a) => mesh(g, ...a)
  for (let n = 0; n < 8; n++)
    for (let back of [false, true]) {
      let x = start + 0.15 + n * 0.3,
        z = back ? -7.4 : -5.8,
        y = (-(back ? 16 - n : n + 1) * rise) / 16
      b(steel, x, y - 0.14, z, 0.31, 0.23, 1.58)
      b(tread, x, y - 0.028, z, 0.305, 0.056, 1.53)
      b(trim, x - 0.12, y + 0.005, z, 0.04, 0.012, 1.52)
      if (n % 2 === 0) b(steel, x, y + 0.46, split, 0.055, 0.97, 0.055)
    }
  for (let h of [-0.75, -2.25])
    b(trim, 3.6, h + 0.91, split, Math.hypot(2.4, 1.5), 0.082, 0.082).rotation.z = Math.atan2(
      h === -0.75 ? -1.5 : 1.5,
      2.4,
    )
  b(concrete, 5.475, -1.6, split, 1.35, 0.2, 3.2)
  b(steel, 3.59, -0.26, split, 2.4, 2.55, 0.08)
  if (walking) {
    b(steel, 4.3, -3.18, split, 3.8, 0.2, 3.2)
    b(concrete, 4.28, -0.1, -8.25, 3.78, 6, 0.1)
    b('#715c4d', 4.28, -0.1, -5.04, 3.78, 6, 0.08)
    b(concrete, 6.2, -0.1, split, 0.1, 6, 3.24)
    b(steel, 4.29, 2.86, split, 3.8, 0.14, 3.2)
    b(glow, 5.8, 1.25, split, 0.2, 0.08, 2.3)
  } else b(steel, 6.15, -1.23, split, 0.1, 0.55, 3.2)
}
function lobby(i) {
  let g = new T.Group()
  core.add(g)
  g.position.y = -i * rise
  let b = (...a) => mesh(g, ...a)
  b('#90745b', 0, -0.1, split, 4.8, 0.2, 3.2)
  b(concrete, 0, 1.4, -8.27, 4.8, 2.8, 0.14)
  if (walking) b('#8d978f', 0, 2.87, split, 4.8, 0.14, 3.2)
  for (let s of [-1, 1]) {
    let down = s === side(i) && i < project.levels.length - 1,
      up = s !== side(i) && i > 0
    for (let [on, z] of [
      [down, -5.8],
      [up, -7.4],
    ]) {
      if (!on) b(concrete, s * 2.42, walking ? 1.4 : 0.22, z, 0.07, walking ? 2.8 : 0.44, 1.6)
      else {
        b(trim, s * 2.32, 0.015, z, 0.1, 0.03, 1.45)
        for (let j = -1; j <= 1; j++) b(trim, s * (1.52 + j * 0.22), 0.02, z, 0.09, 0.035, 0.52)
      }
    }
  }
  // Lift bay, entry bulkhead and a separate one-way ladder.
  b(steel, -1.64, 1.17, -8.12, 1.38, 2.34, 0.16)
  for (let j of [-1, 1]) b('#78908b', -1.64 + j * 0.295, 1.12, -8, 0.56, 2.19, 0.1)
  sign(g, 'LIFT', -1.64, 2.54, -8, 1.04, 0.27)
  b(glow, -1.1, 1.25, -7.93, 0.09, 0.18, 0.07)
  if (!i) door(g, 0, -8.07, project.entry)
  else {
    b(steel, 0, 1.42, -8.1, 1.64, 2.76, 0.19)
    sign(g, 'B' + (i + 1), 0, 1.62, -7.99, 1.3, 0.65)
  }
  for (let j of [-1, 1]) b(trim, 1.62 + j * 0.39, 1.39, -7.97, 0.07, 2.78, 0.09)
  for (let j = 0; j < 9; j++) b(steel, 1.62, 0.2 + j * 0.29, -7.96, 0.83, 0.07, 0.09)
  sign(g, 'EXIT ↑', 1.62, 2.52, -7.87, 1.07, 0.29, '#227d54')
  if (walking) {
    let light = new T.PointLight('#ffe0ab', 5, 6)
    light.position.set(0, 2.47, -6.15)
    g.add(light)
    for (let [x, z] of [
      [side(i) * 1.71, -5.8],
      [-side(i) * 1.71, -7.4],
    ]) {
      if (z === -5.8 ? i < project.levels.length - 1 : i > 0) {
        mesh(g, steel, x, 2.39, z, 0.07, 0.32, 1.2)
        let tag = new T.Group()
        tag.position.set(x, 2.39, z)
        tag.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2
        g.add(tag)
        sign(tag, z === -5.8 ? '↓ B' + (i + 2) : '↑ B' + i, 0, 0, 0.047, 1.15, 0.28)
      }
    }
  }
}
function accessView() {
  defaults(project)
  core.clear()
  outside.visible = surface
  structure.visible = !surface
  structure.position.y = walking ? -level * rise : 0
  if (surface) {
    buildSurface()
    for (let m of scenery) outside.add(m)
    scene.background = walking ? sky : null
  } else {
    for (let m of scenery) land.add(m)
    scene.background = null
    for (let i = Math.max(0, level - 1); i <= Math.min(project.levels.length - 1, level + 1); i++) {
      if (walking || i === level) lobby(i)
      if (i < project.levels.length - 1 && i <= level) stair(i)
    }
    if (!walking) core.position.y = level * rise
  }
  if (walking || surface) core.position.y = 0
}
const sky = new T.Color('#c5ded9')
const soil = land.children.slice(0, 4)
const strata = new T.Group()
scene.add(strata)
function geology() {
  const b = (...a) => mesh(strata, ...a)
  b('#51483e', 0, -1.22, 0.55, 14.5, 1.98, 11.1)
  b('#706256', 0, -0.31, 0.55, 14.58, 0.35, 11.13)
  b('#705c4c', 0, -0.18, 0, 12.26, 0.19, 10.08)
  for (let i = 0; i < 3; i++) {
    const g = new T.Group()
    strata.add(g)
    g.rotation.y = [0, Math.PI / 2, -Math.PI / 2][i]
    let z = i ? 6.58 : 5.55,
      n = i ? 5 : 7
    for (let j = -n; j <= n; j++) {
      let x = j + (i === 1 ? -0.54 : i === 2 ? 0.54 : 0)
      for (let k = 0; k < 3; k++) {
        let color = ['#514942', '#695c50', '#7e7061', '#92816e'][Math.floor(rand() * 2) + k]
        mesh(
          g,
          color,
          x,
          -1.93 + k * 0.77 + rand() * 0.13,
          z + rand() * 0.24,
          0.8,
          0.51 + rand() * 0.24,
          0.72,
          stone,
        ).rotation.y = rand() * 3
      }
      mesh(g, '#b3a28b', x + 0.17, 0.09, z + 0.04, 0.28, 0.19, 0.27, stone)
    }
  }
}
geology()
const grid = new T.Group(),
  terrain = new T.Group()
const banks = new T.Group()
structure.add(grid, terrain, banks)
const earthLayers = [
  [0.36, 0.72, '#695346'],
  [1.18, 0.92, '#806752'],
  [2.02, 0.76, '#8d745f'],
  [2.6, 0.4, '#745e4c'],
]
for (const sign of [-1, 1]) {
  const bank = new T.Group()
  bank.position.x = sign * 1.7
  for (const [y, h, tint] of earthLayers) mesh(bank, tint, 0, y, -5.12, 1.4, h, 0.24)
  banks.add(bank)
}
const rockColors = ['#807265', '#8d7f6f', '#8a7968', '#766b63', '#8b7b6f', '#918170', '#827367']
const batchMat = new T.MeshStandardMaterial({ color: 0xffffff, flatShading: true })
function batch(group, geo, list) {
  if (!list.length) return
  const inst = new T.InstancedMesh(geo, batchMat, list.length),
    temp = new T.Object3D(),
    color = new T.Color()
  list.forEach(([c, x, y, z, w, h, d, a = 0], i) => {
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    temp.rotation.y = a
    temp.updateMatrix()
    inst.setMatrixAt(i, temp.matrix)
    inst.setColorAt(i, color.set(c))
  })
  inst.castShadow = geo !== stone && group !== grid
  inst.receiveShadow = true
  group.add(inst)
}
function terrainView() {
  for (let g of [terrain, grid]) {
    for (let m of g.children) m.dispose()
    g.clear()
  }
  banks.visible = !surface && !walking
  for (const bank of banks.children) bank.userData.fitted = !!edgeAt(Math.sign(bank.position.x) * 0.5, -5, 0)
  if (surface) return
  const { width, depth, half, end } = bounds(L),
    mid = (end - 5) / 2
  strata.scale.set(width / 12, 1, depth / 10)
  strata.position.z = mid
  const blocks = [],
    flecks = [],
    linesList = []
  for (let i = -half; i < half; i++)
    for (let j = -5; j < end; j++) {
      let x = i + 0.5,
        z = j + 0.5
      if (!open(L, i, j)) {
        let n = Math.abs(Math.sin(31.8 * i + j * 87.12 + level + 0.2) * 12183),
          h = walking ? 2.81 : 0.19 + (n % 1) * 0.055
        blocks.push([
          rockColors[Math.floor(n) % 7],
          x,
          h / 2 - 0.065,
          z,
          walking ? 1 : 0.986,
          h + 0.13,
          walking ? 1 : 0.986,
        ])
        if (!walking) {
          for (let k = 0; k < 3; k++) {
            let a = n + k * 2.2,
              r = 0.045 + 0.068 * (a % 1)
            flecks.push([
              k === 0 && n % 5 < 1 ? '#daa866' : k % 2 ? '#b0a18e' : '#645b54',
              x + 0.27 * Math.cos(a),
              h + 0.004,
              z + 0.28 * Math.sin(a),
              r,
              0.018,
              r * 0.56,
              a,
            ])
          }
        }
        continue
      }
      let f = L.paint[[x, z]]
      const soilTone = Math.abs(i * 47 + j * 17 + i * j * 3) % 4
      blocks.push([
        floors[f] || ['#96795c', '#997c60', '#9c8063', '#96785b'][soilTone],
        x,
        -0.06,
        z,
        1,
        0.12,
        1,
      ])
      if (!f)
        for (let k = 0; k < 3; k++) {
          const t = i * 11 + j * 29 + k * 7.3
          flecks.push([
            k ? '#80674f' : '#b59979',
            x + 0.38 * Math.sin(t),
            0.001,
            z + 0.36 * Math.cos(t * 3),
            0.033,
            0.004,
            0.019,
            t,
          ])
        }
      if (f === 'Oak')
        for (let k = 1; k < 5; k++) blocks.push(['#b98a5d', x, 0.001, z - 0.5 + k * 0.2, 1, 0.002, 0.009])
    }
  if (walking) {
    // The landing meets exactly two one-metre cells. All other faces are soil.
    blocks.push(['#7b6552', 0, 2.87, mid, width, 0.14, depth])
    for (const [y, h, tint] of earthLayers) {
      blocks.push([tint, 0, y, end + 0.11, width, h, 0.22])
      for (let sign of [-1, 1])
        blocks.push(
          [tint, sign * (half + 0.11), y, mid, 0.22, h, depth],
          [tint, (sign * (half + 1)) / 2, y, -5.12, half - 1, h, 0.24],
        )
    }
  } else {
    for (let i = -half; i <= half; i++) linesList.push(['#939e94', i, 0.003, mid, 0.019, 0.004, depth])
    for (let j = -5; j <= end; j++) linesList.push(['#939e94', 0, 0.003, j, width, 0.004, 0.019])
    if (!count(L))
      for (let i of [-0.5, 0.5])
        for (let n of [-1, 1])
          blocks.push(['#ffda83', i + n * 0.102, 0.278, -4.5, 0.28, 0.018, 0.066, n * 0.68])
  }
  batch(terrain, cube, blocks)
  batch(terrain, stone, flecks)
  batch(grid, cube, linesList)
}
const groups = {
  Select: [],
  Build: ['Dig', 'Room', 'Wall', 'Door', 'Window', 'Floor', 'Spawn'],
  Furnish: ['Bed', 'Sofa', 'Table', 'Chair', 'Cabinet', 'Stove', 'Bench'],
  Decor: ['Plant', 'Rug', 'Bookshelf', 'Planter'],
  Lights: ['Lamp', 'Ceiling', 'Strip', ...fixtures],
  Systems: equipment,
  Erase: [],
}
groups.Furnish.push(...domestic)
let wallBuild = 'Plaster'
const styles = {
  Door: { frame: 'Wood', wide: false },
  Window: { frame: 'Wood', wide: false, laminated: false },
}
const floors = { Oak: '#d7a978', Slate: '#7e9290', Stone: '#c3c4b6', Clay: '#cd876b', Moss: '#8da678' }
let flowState
let rotors = []
const model = (item, thumb = false, joins = {}, wallItems = []) => buildModel(item, thumb, flowState, rotors, joins, wallItems)
const thumbs = {},
  studio = new T.Scene(),
  lens = new T.OrthographicCamera(-1.25, 1.25, 1, -1, 0.01, 40)
studio.add(hemi.clone(), sun.clone())
R.setSize(192, 154)
function thumb(k) {
  if (thumbs[k]) return thumbs[k]
  let g = model({ k }, true)
  studio.add(g)
  let box = new T.Box3().setFromObject(g),
    mid = box.getCenter(new V())
  lens.position.copy(mid).add(new V(4, 3.1, 7))
  lens.lookAt(mid)
  lens.updateMatrixWorld()
  let bound = new T.Box3().setFromObject(g).applyMatrix4(lens.matrixWorldInverse).getSize(new V())
  lens.zoom = Math.min(2.32 / bound.x, 1.82 / bound.y)
  lens.updateProjectionMatrix()
  R.render(studio, lens)
  studio.remove(g)
  return (thumbs[k] = canvas.toDataURL())
}
Object.values(groups).flat().forEach(thumb)
let section = 'Power',
  pageIndex = 0
const delta = (n) => (n > 0 ? '+' : '') + Number(n.toFixed(1))
let elapsed = 0,
  lastTick = 0,
  previousProject
function meterBar() {
  const r = flowState,
    f = r.floors[level]
  const e = clear('#meters')
  for (let [name, pic, value] of [
    ['Power', Zap, r.draw + '/' + r.load],
    ['Water', Droplet, r.used + '/' + r.need],
    ['Air', Wind, surface ? 'Outside' : f.quality + '%'],
  ]) {
    let b = button(e, name + ' details', pic, () => systems(name), value)
    if (
      (name === 'Power' && r.draw < r.load) ||
      (name === 'Water' && r.used < r.need) ||
      (name === 'Air' && f.area && f.cover < 1 && !surface)
    )
      b.classList.add('limited')
  }
  button(e, 'Live systems', Settings2, () => systems('Power'), 'Live')
}
function floorLink(parent, i, key, report, action) {
  const l = project.levels[i],
    active = !!l[key],
    f = report.floors[i]
  const [label, pic, live, missing] = {
    conduit: ['Conduit', Zap, report.power + report.charge, 'No power'],
    pipe: ['Water pipe', Droplet, report.water + report.tank, 'No supply'],
    duct: ['Air duct', Wind, report.a.Ventilator, 'No airflow'],
  }[key]
  const subtitle = !active
    ? '+ Install'
    : !live
      ? missing
      : key === 'duct' && f.area
        ? Math.round(f.cover * 100) + '% served'
        : 'Connected'
  let b = button(
    parent,
    (active ? 'Remove ' : 'Install ') +
      (key === 'conduit' ? 'power conduit' : label.toLowerCase()) +
      ' B' +
      (i + 1),
    pic,
    () => action(() => (l[key] = !active)),
    '<span>' + label + '<small>' + subtitle + '</small></span>',
    active,
  )
  b.classList.add('linkbox')
  if (active && !live) b.classList.add('standby')
}
function floorReading(f, i) {
  return (
    'B' +
    (i + 1) +
    ' · ' +
    f.draw +
    '/' +
    f.load +
    ' power · ' +
    f.flow +
    '/' +
    f.need +
    ' water · ' +
    f.quality +
    '% air' +
    (f.waiting ? ' · ' + f.waiting + ' waiting' : '')
  )
}
function systems(name = section) {
  section = name
  const s = network(project),
    r = flowState,
    a = r.a,
    f = r.floors[level]
  popup('Shelter systems', '')
  dlg.classList.add('systems')
  const row = () => {
    let e = document.createElement('div')
    e.className = 'row'
    dlg.append(e)
    return e
  }
  let tabs = row()
  for (let key of ['Floors', ...Object.keys(catalog)])
    button(tabs, key, null, () => systems(key), key, key === section)
  const act = (fn) => {
    let scroll = dlg.scrollTop
    record()
    fn()
    refresh()
    systems()
    dlg.scrollTop = scroll
  }
  dlg.insertAdjacentHTML('beforeend', '<small id="tickLabel"></small>')
  clockLabel()
  const floorPanel = (i) => {
    const fl = r.floors[i]
    let header = document.createElement('div')
    header.className = 'floorline'
    header.dataset.floor = i
    header.textContent = floorReading(fl, i)
    dlg.append(header)
    let linkRow = row()
    for (let key of ['conduit', 'pipe', 'duct']) floorLink(linkRow, i, key, r, act)
    const issues = new Set()
    for (let o of project.levels[i].items) {
      let reason = r.status.get(o)
      if (reason && reason !== 'Online' && reason !== 'Off' && reason !== 'Idle')
        issues.add(o.k + ' · ' + reason)
    }
    if (issues.size) {
      let note = document.createElement('small')
      note.textContent = [...issues].join(' / ')
      dlg.append(note)
    }
  }
  if (section === 'Floors') {
    button(dlg, 'Done', null, () => dlg.close(), 'Done')
    project.levels.forEach((_, i) => floorPanel(i))
    return
  }
  floorPanel(level)
  const summary = {
    Power: [
      ['Generation · ' + s.weather, r.power + ' units'],
      ['Served / requested', r.draw + ' / ' + r.load],
      ['Battery', r.charge + ' / ' + r.capacity],
      ['Battery / sec', delta(r.nextCharge - r.charge)],
    ],
    Air: [
      ['Ducted / dug', r.connected + ' / ' + r.area + ' m²'],
      ['Airflow / ducted', r.air + ' / ' + r.connected + ' m²'],
      ['Filtered air', r.filtered + ' m²'],
      ['B' + (level + 1) + ' air target', f.target + '%'],
    ],
    Water: [
      ['Pump + recycled', 6 * a.Pump + ' + ' + r.treated],
      ['Served / requested', r.used + ' / ' + r.need],
      ['Cistern', r.tank + ' / ' + r.tankSize],
      ['Tank / sec', delta(r.nextTank - r.tank)],
    ],
    Food: [
      ['Harvest / 10s', r.yieldFood],
      ['Pantry', Math.min(s.food, r.storage) + ' / ' + r.storage],
    ],
    Security: [
      ['Visitor chime', a.Intercom ? 'On' : 'Off'],
      ['Entry log', a.Console ? 'On' : 'Off'],
    ],
  }
  dlg.insertAdjacentHTML('beforeend', '<div class="floorline">Shelter totals · All floors</div>')
  let stats = document.createElement('div')
  stats.className = 'stats'
  dlg.append(stats)
  for (let [key, value] of summary[section])
    stats.insertAdjacentHTML('beforeend', '<div>' + key + '<strong>' + value + '</strong></div>')
  if (section === 'Power') {
    let weather = row()
    for (let w of ['Sun', 'Wind', 'Night'])
      button(
        weather,
        w,
        null,
        () =>
          act(() => {
            s.weather = w
            s.dynamic = false
          }),
        w,
        !s.dynamic && s.weather === w,
      )
    button(
      weather,
      'Weather rotation',
      null,
      () =>
        act(() => {
          s.dynamic = !s.dynamic
        }),
      'Rotate',
      s.dynamic,
    )
    let sources = row()
    for (let k of ['solar', 'wind'])
      button(
        sources,
        k === 'solar' ? 'Solar array' : 'Wind turbine',
        null,
        () => act(() => (s[k] = !s[k])),
        (k === 'solar' ? 'Solar' : 'Wind') + ' · ' + (s[k] ? r[k] + ' units' : '+ Install'),
        s[k],
      )
    dlg.insertAdjacentHTML('beforeend', '<small>Power priority during shortages</small>')
    const priorities = row()
    for (let priority of ['Water', 'Air', 'Lights'])
      button(
        priorities,
        priority + ' first',
        null,
        () => act(() => (s.priority = priority)),
        priority + ' first',
        (s.priority || 'Water') === priority,
      )
    dlg.insertAdjacentHTML(
      'beforeend',
      '<small>Generators share power. Batteries store surplus and discharge before devices pause. Rotate changes weather every 10 seconds. Supply and demand are shown per 10 seconds.</small>',
    )
  }
  if (section === 'Air') {
    dlg.insertAdjacentHTML(
      'beforeend',
      '<small>Place a ventilator. Floors connect automatically. Airflow is shared by dug area. Full coverage targets 80% air quality. Scrubbers raise the target to 100%. Quality changes by up to 1 point per second.</small>',
    )
  }
  if (section === 'Food' || section === 'Air')
    dlg.insertAdjacentHTML(
      'beforeend',
      '<small>At 80% air quality with full airflow, crops gain 25% yield, rounded up per floor. B' +
        (level + 1) +
        ' bonus · ' +
        (f.harvest - f.crops) +
        (f.harvest - f.crops === 1 ? ' portion' : ' portions') +
        '.</small>',
    )
  if (section === 'Security') {
    let row1 = row()
    for (let k of ['Welcome', 'Private'])
      button(row1, k, null, () => act(() => (s.access = k)), k, (s.access || 'Welcome') === k).disabled =
        !a.Intercom
    button(
      dlg,
      'Ring intercom',
      null,
      () => {
        tone(660, 0.6)
        act(() =>
          logEvent(project, s.access === 'Private' ? 'Visitor · Privacy mode' : 'Visitor · Welcome chime'),
        )
      },
      a.Intercom ? 'Simulate a visitor' : 'Place an intercom to manage visitors',
    ).disabled = !a.Intercom
    if (a.Console)
      dlg.insertAdjacentHTML(
        'beforeend',
        '<small>' + (s.events.length ? s.events.join(' · ') : 'No visits logged yet') + '</small>',
      )
  }
  if (section === 'Water')
    dlg.insertAdjacentHTML(
      'beforeend',
      '<small>Pumps feed all piped floors. Cisterns save unused water. A recycler and purifier return the previous second’s used water. Available to recycle · ' +
        r.waste +
        ' units.</small>',
    )
  let list = document.createElement('div')
  list.className = 'kits'
  dlg.append(list)
  for (let k of catalog[section]) {
    button(
      list,
      'Place ' + k,
      null,
      () => {
        dlg.close()
        if (surface) setFloor(0)
        choose('Systems', k)
        if (!count(L)) say('Dig an area first, then choose Systems')
      },
      '<img src="' +
        thumbs[k] +
        '"><span><b>' +
        k +
        ' · ' +
        a[k] +
        ' active in shelter</b>' +
        notes[k] +
        '</span><strong>+</strong>',
    )
  }
  let controls = row()
  button(controls, 'Done', null, () => dlg.close(), 'Done')
}
function renewables(b) {
  let s = network(project)
  if (s.solar)
    for (let x of [-4.68, -2.85]) {
      for (let z of [-0.35, 1.25]) {
        b(steel, x, 0.57, z, 0.12, 1.15, 0.12)
        b(steel, x, 1.14, z, 1.78, 0.1, 1.5).rotation.x = 0.25
        for (let i = -2; i <= 2; i++)
          for (let j = -1; j <= 1; j++)
            b(
              j ? '#284976' : '#426690',
              x + i * 0.335,
              1.21 - j * 0.114,
              z + j * 0.454,
              0.312,
              0.048,
              0.443,
            ).rotation.x = 0.25
      }
    }
  if (s.wind) {
    b(steel, 4, 0.17, -0.95, 0.86, 0.34, 0.86, cyl)
    b(ivory, 4, 2.16, -0.95, 0.24, 4.22, 0.24, cyl)
    b(steel, 4, 4.27, -0.95, 0.46, 0.43, 0.74)
    for (let i = 0; i < 3; i++) {
      let a = (i * 2 * Math.PI) / 3 + 0.2
      b(ivory, 4 + Math.sin(a) * 0.91, 4.27 + Math.cos(a) * 0.91, -0.52, 0.18, 1.86, 0.09).rotation.z = -a
    }
    b(trim, 4, 4.27, -0.46, 0.19, 0.19, 0.19, stone)
  }
}

const blank = () => ({ levels: [fresh()], spawn: null })
let db,
  storageFault = false,
  atTitle = true
try {
  db = readGame(localStorage)
} catch {
  storageFault = true
  db = readGame({ getItem: () => null })
}
let project = blank(),
  level = 0,
  L = project.levels[0],
  past = [],
  future = [],
  cat = 'Build',
  tool = 'Room',
  rot = 0,
  finish = 'Oak',
  sel,
  moving,
  cut = 1,
  lines = true,
  walking = false,
  paused = false,
  dirty = true
let angle = 0.67,
  target = angle,
  zoom = 1,
  goal = 1,
  pan = new V(),
  yaw = 0,
  pitch = 0,
  height = 0,
  vy = 0,
  keys = {},
  vx = 0,
  vz = 0,
  focus,
  origin,
  drag,
  ghost = new T.Group(),
  roomGhost = new T.Group(),
  roomDraft = null,
  roomResizing = false,
  lastStep = 0,
  top = false
scene.add(ghost, roomGhost)
db.projects.forEach(migrate)
if (!count(L)) tool = 'Dig'

const snap = (n) => Math.floor(n) + 0.5,
  copy = structuredClone
const valid = (o) => fits(L, o, moving)
const canWalk = (x, z) => traversable(L, x, z, { project, level, flight, surface })
const region = (a, b) => footprint(L, tool, a, b)
const edgeAt = (x, z, r) => edgeOn(L, x, z, r)
let menuBack = null
const where = (p) => (p.view?.surface ? 'Surface' : 'B' + ((p.view?.level || 0) + 1))
function capture() {
  if (atTitle) return
  project.view = {
    level,
    surface,
    walking,
    angle,
    zoom,
    top,
    cut,
    lines,
    pan: pan.toArray(),
    elapsed,
    ...(walking
      ? { pos: fp.position.toArray(), yaw, pitch, flight, ground, buildLevel, buildSurfaceMode }
      : {}),
  }
  project.modified = Date.now()
}
function storeGame() {
  if (storageFault) return false
  try {
    localStorage.setItem('haven', JSON.stringify(db))
    return true
  } catch {
    return false
  }
}
function save() {
  capture()
  const ok = storeGame()
  $('#info').innerHTML = ok ? icon(CloudCheck) + 'Autosaved' : 'Save unavailable'
  if (!ok && !atTitle) say('Unable to save locally. Check browser storage.')
  return ok
}
function notice(message) {
  dlg.querySelector('.warning')?.remove()
  const note = document.createElement('p')
  note.className = 'warning'
  note.textContent = message
  note.role = 'alert'
  dlg.prepend(note)
}
function commit(action) {
  const oldSlot = db.slot,
    oldProjects = db.projects.slice(),
    oldSaves = db.saves.slice()
  action()
  if (storeGame()) return true
  db.slot = oldSlot
  db.projects = oldProjects
  db.saves = oldSaves
  notice('Could not save. Check available browser storage. Your current game is still open.')
  return false
}
function launch(slot) {
  clearRoomDraft()
  dlg.close()
  menuBack = null
  atTitle = false
  paused = false
  keys = {}
  drag = origin = sel = moving = focus = flight = null
  past = []
  future = []
  db.slot = slot
  project = db.projects[slot]
  const v = project.view || {}
  level = Math.min(v.level || 0, project.levels.length - 1)
  L = project.levels[level]
  surface = !!v.surface
  walking = !!v.walking
  cat = 'Build'
  tool = count(L) ? 'Room' : 'Dig'
  rot = 0
  pageIndex = 0
  finish = 'Oak'
  section = 'Power'
  zoom = goal = v.zoom || 1
  angle = target = v.angle ?? 0.67
  top = !!v.top
  cut = v.cut ?? 1
  lines = v.lines ?? true
  pan.fromArray(v.pan || [0, 0, 0])
  elapsed = (v.elapsed || 0) % 1
  previousProject = project
  lastTick = performance.now()
  document.body.classList.remove('titleScreen', 'photo')
  $('main').hidden = walking
  $('#walk').hidden = !walking
  $('#prompt').textContent = ''
  if (walking) {
    buildLevel = v.buildLevel ?? level
    buildSurfaceMode = !!v.buildSurfaceMode
    ground = v.ground ?? -level * rise
    flight = v.flight ?? null
    yaw = v.yaw
    pitch = v.pitch
    vy = vx = vz = height = 0
    fp.position.fromArray(v.pos)
    fp.position.y = ground + 1.62
    lock()
  } else document.exitPointerLock?.()
  refresh()
  fade()
  audio()
  if (!storageFault) say(project.name + ' · ' + where(project))
}
function titleScreen() {
  if (!atTitle && !save()) {
    notice('Could not autosave. Free some browser storage before leaving.')
    return
  }
  atTitle = true
  paused = true
  walking = false
  keys = {}
  document.exitPointerLock?.()
  document.body.classList.remove('photo')
  document.body.classList.add('titleScreen')
  $('main').hidden = true
  $('#walk').hidden = true
  $('#toast').textContent = ''
  // Render the title screen from a disposable diorama, separate from saved projects.
  project = blank()
  network(project).solar = true
  network(project).wind = true
  project.entry = { style: 'Hillside', paint: '#366d5f', door: 'Vault' }
  level = 0
  surface = true
  pan.set(0, 0, 0)
  zoom = goal = 1
  angle = target = 0.58
  top = false
  rebuild()
  mainMenu()
}
function menuPage(heading, back, body = '') {
  popup(heading, body)
  dlg.classList.add('menuPage')
  menuBack = back
  dlg.scrollTop = 0
}
function menuItem(label, pic, fn, primary = false, detail = '') {
  const b = button(dlg, label, pic, fn)
  b.className = 'action' + (primary ? ' primary' : '')
  const span = document.createElement('span')
  span.textContent = label
  if (detail) {
    const small = document.createElement('small')
    small.textContent = detail
    span.append(small)
  }
  b.append(span)
  return b
}
function mainMenu() {
  menuPage('', () => {})
  dlg.classList.add('splash')
  dlg.innerHTML = '<div class="identity">' + icon(Layers) + '<span>Haven Below</span></div>'
  const current = db.projects[db.slot]
  if (current) menuItem('Continue', Play, () => launch(db.slot), true, current.name + ' · ' + where(current))
  menuItem('New Game', Plus, newGame, !current)
  menuItem('Load Game', FolderOpen, () => libraryMenu(false)).disabled =
    !db.projects.length && !db.saves.length
  menuItem('Settings', Settings, () => settings(mainMenu))
  menuItem('How to Play', CircleHelp, () => helpMenu(mainMenu))
  if (storageFault) notice('Browser saves could not be read. Saving is disabled to protect your data.')
}
function resumeGame() {
  menuBack = null
  dlg.close()
  paused = false
  keys = {}
  lastTick = performance.now()
  if (walking) resume()
}
function gameMenu() {
  cancelInput()
  paused = true
  keys = {}
  origin = drag = null
  ghost.clear()
  dirty = true
  document.exitPointerLock?.()
  document.body.classList.remove('photo')
  menuPage('Game paused', resumeGame)
  menuItem('Resume', Play, resumeGame, true, project.name + ' · ' + (surface ? 'Surface' : 'B' + (level + 1)))
  if (walking)
    menuItem('Return to Build', Hammer, () => {
      paused = false
      menuBack = null
      leave()
    })
  menuItem('Save Game', Save, () => libraryMenu(true))
  menuItem('Load Game', FolderOpen, () => libraryMenu(false))
  menuItem('New Game', Plus, newGame)
  menuItem('Settings', Settings, () => settings(gameMenu))
  menuItem('How to Play', CircleHelp, () => helpMenu(gameMenu))
  menuItem('Main Menu', House, titleScreen)
}
function rootMenu() {
  if (atTitle) mainMenu()
  else gameMenu()
}
function helpMenu(back) {
  menuPage('How to play', back)
  dlg.insertAdjacentHTML(
    'beforeend',
    '<p><b>Campaigns</b> · Choose Survival or Siege under New Game. Tap Day to assign crew and plan defenses. Select Build to return to your shelter. Furnish → Rooms lets you browse items or search. End day commits your decisions and clears construction undo history.</p><p><b>Build</b> · Drag Dig from the gold markers, then place rooms and furnishings. Dig both gold tiles and choose Wall → Fit entrance for a door and wall. Choose the wall material to add concrete or reinforcement. Use the options above Door or Window to change width, frame and glazing. Dig 12 m² to unlock another basement. On touchscreens, pinch to zoom, slide two fingers to pan or twist to rotate. Tap View for camera controls. On desktop use M to move, V to select, X to erase, G to dig, T for Room, W for Wall, F for Floor and R to rotate. With Erase active, Shift + drag removes an entire area. Right-drag pans and scroll zooms.</p><p><b>Systems</b> · Place a generator, pump and ventilator. Every floor connects automatically. Add batteries and cisterns to buffer shortages. Tap Systems to inspect demand or disconnect a floor.</p><p><b>Explore</b> · Walk with WASD, look with the mouse, interact with E and return with B. On touchscreens, use the left stick to walk and swipe to look. Tap Jump or Interact.</p><p><b>Menu</b> · Press Esc or tap the menu icon. Ctrl / ⌘ + S opens Save Game. Your saves stay in this browser.</p>',
  )
  menuItem('Back', ArrowLeft, back)
}
function nameForm(heading, prompt, initial, confirm, fn, back) {
  menuPage(heading, back, prompt)
  const field = document.createElement('input')
  field.type = 'text'
  field.maxLength = 40
  field.setAttribute('aria-label', 'Name')
  field.value = initial
  field.autocomplete = 'off'
  dlg.append(field)
  const submit = () => {
    const name = field.value.trim()
    if (!name) {
      notice('Choose a name first.')
      field.focus()
      return
    }
    fn(name)
  }
  field.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault()
      submit()
    }
  }
  menuItem(confirm, heading === 'New Game' ? Play : Save, submit, true)
  menuItem('Cancel', ArrowLeft, back)
  field.focus()
  field.select()
}
function newGame() {
  nameForm(
    'New Game',
    'Name your shelter. Your other games will stay in Load Game.',
    uniqueName(db.projects, 'My shelter'),
    'Start Game',
    (name) => {
      if (!atTitle) capture()
      if (commit(() => addGame(db, shelter(choice.mode, choice.layout), name))) {
        launch(db.slot)
        if (project.run) openCrew()
      }
    },
    rootMenu,
  )
  const choice = modeSelector(dlg, button)
}
function describe(p) {
  const size = p.levels.reduce((n, l) => n + count(l), 0)
  const date = p.modified
    ? new Date(p.modified).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : 'Earlier save'
  return where(p) + ' · ' + size + ' m² · ' + date
}
function libraryMenu(writing) {
  const back = () => libraryMenu(writing)
  menuPage(
    writing ? 'Save Game' : 'Load Game',
    rootMenu,
    writing
      ? 'Manual saves keep a separate copy of your shelter.'
      : 'Autosaves resume your game. A manual save opens in a new copy.',
  )
  if (writing)
    menuItem(
      'New Save',
      Plus,
      () =>
        nameForm(
          'Save Game',
          'Choose a name for this checkpoint.',
          uniqueName(db.saves, project.name),
          'Save',
          (name) => writeSave(name),
          back,
        ),
      true,
    )
  menuItem('Back', ArrowLeft, rootMenu)
  function entries(title, list) {
    if (!list.length) return
    const group = document.createElement('h3')
    group.textContent = title
    dlg.append(group)
    for (let p of [...list].sort((a, b) => (b.modified || 0) - (a.modified || 0))) {
      const index = list.indexOf(p),
        manual = list === db.saves
      const line = document.createElement('div')
      line.className = 'saveLine'
      const pick = menuItem(
        p.name,
        manual ? Save : CloudCheck,
        () => {
          if (writing) {
            menuPage('Overwrite save?', back, 'Replace “' + escapeText(p.name) + '” with your current game?')
            menuItem('Overwrite', Save, () => writeSave(p.name, index), true)
            menuItem('Cancel', ArrowLeft, back)
            return
          }
          if (!atTitle) capture()
          if (manual) {
            if (commit(() => addGame(db, p, p.name))) launch(db.slot)
          } else if (
            commit(() => {
              db.slot = index
            })
          )
            launch(index)
        },
        false,
        describe(p),
      )
      line.append(pick)
      if (!writing && (atTitle || manual || index !== db.slot)) {
        button(line, 'Delete ' + p.name, Trash2, () => {
          menuPage('Delete save?', back, 'Permanently delete “' + escapeText(p.name) + '” from this browser?')
          menuItem('Cancel', ArrowLeft, back, true)
          menuItem('Delete save', Trash2, () => {
            if (commit(() => removeSave(db, list, index))) back()
          })
        })
      }
      dlg.append(line)
    }
  }
  if (!writing) entries('Autosaves', db.projects)
  entries('Manual saves', db.saves)
}
function writeSave(name, index = -1) {
  capture()
  if (
    commit(() => {
      const item = checkpoint(project, index < 0 ? uniqueName(db.saves, name) : name)
      if (index < 0) db.saves.unshift(item)
      else db.saves[index] = item
    })
  ) {
    resumeGame()
    say('Game saved · ' + name)
  }
}
function record() {
  past.push(copy(project))
  past.splice(
    0,
    Math.max(
      0,
      past.length - Math.max(2, Math.min(80, Math.floor(3000000 / JSON.stringify(project).length))),
    ),
  )
  future = []
}
function rewind(a, b) {
  if (!a.length) return
  cancelInput()
  b.push(project)
  const run = project.run
  project = db.projects[db.slot] = a.pop()
  if (run) project.run = run
  level = Math.min(level, project.levels.length - 1)
  sel = moving = null
  refresh()
}
let timer
function say(s) {
  $('#toast').textContent = s
  clearTimeout(timer)
  timer = setTimeout(() => ($('#toast').textContent = ''), 2700)
}
let ac, hum
function audio() {
  if (!ac) {
    ac = new AudioContext()
    hum = ac.createGain()
    hum.connect(ac.destination)
    for (let f of [55, 82, 111]) {
      let u = ac.createOscillator()
      u.frequency.value = f
      u.connect(hum)
      u.start()
    }
  }
  hum.gain.setTargetAtTime((db.mute ? 0 : db.vol) * (walking ? 0.00042 : 0.00012), ac.currentTime, 0.15)
}
function tone(f = 480, d = 0.15, v = 0.045, end = f * 1.25) {
  if (!ac || db.mute) return
  let a = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime
  a.frequency.value = f
  a.frequency.exponentialRampToValueAtTime(end, t + d)
  g.gain.value = v
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  a.connect(g).connect(ac.destination)
  a.start()
  a.stop(t + d)
}
document.addEventListener('pointerdown', audio, true)
function view() {
  R.shadowMap.needsUpdate = true
  frameBuilder(cam, L, {
    surface,
    zoom,
    atTitle,
    compact: compact.matches,
    pan,
    angle,
    top,
    innerWidth,
    innerHeight,
  })
  for (const bank of banks.children)
    bank.scale.y = bank.userData.fitted
      ? !cut
        ? 1
        : cut === 2
          ? 0.07
          : Math.cos(angle) < 0
            ? 0.15
            : 1
      : 0.08
  world.children.forEach((g) => {
    let o = g.userData.item
    if (o && edge(o))
      g.scale.y =
        walking || !cut
          ? 1
          : cut == 2
            ? 0.07
            : (o.r % 2 ? Math.sin(angle) * o.x : Math.cos(angle) * o.z) > 0
              ? 0.15
              : 1
  })
  dirty = true
}
const compact = matchMedia('(max-width: 760px), (max-height: 610px), (pointer: coarse)')
const touchUI = () => compact.matches || navigator.maxTouchPoints > 0
function resize() {
  $('#back').textContent = touchUI() ? 'Build' : 'Build · B'
  R.setPixelRatio(Math.min(devicePixelRatio, 1.65))
  R.setSize(innerWidth, innerHeight)
  fp.aspect = innerWidth / innerHeight
  fp.updateProjectionMatrix()
  view()
}
window.onresize = () => {
  // Keep a committed room preview across viewport changes; cancel only active input.
  cancelInput(!!roomDraft)
  resize()
  if (!atTitle && !walking) ui()
}
resize()
let lamps = []
function nearbyLights() {
  if (lamps.length <= 8) return
  let x = walking ? fp.position.x : pan.x,
    z = walking ? fp.position.z : pan.z + (bounds(L).end - 5) / 2
  const dist = (m) => (m.parent.position.x - x) ** 2 + (m.parent.position.z - z) ** 2
  lamps.sort((a, b) => dist(a) - dist(b)).forEach((m, i) => (m.visible = i < 8))
}
function rebuild() {
  connectFloors(project)
  flowState = simulate(project)
  rotors = []
  L = project.levels[level]
  world.clear()
  ghost.clear()
  lamps = []
  for (let o of L.items) {
    let g = model(o, false, counterConnections(o, L.items), L.items)
    world.add(g)
    for (let child of g.children) if (child.isPointLight) lamps.push(child)
  }
  if (project.run && level === 0) {
    const occupied = []
    project.run.jobs.forEach((job,i)=>{
      const person = new T.Group()
      const x = {Guard:0,Rest:-3,Forage:0,Salvage:-3}[job]
      const z = {Guard:-4,Rest:1,Forage:-1,Salvage:-2}[job]
      for(let dz=0;dz<10;dz++) for(let dx=0;dx<12;dx++){
        const a=((x+6+dx)%12)-5.5,b=((z+5+dz)%10)-4.5
        if(!traversable(L,a,b,{project,level:0,flight:null,surface:false}) || occupied.some(o=>o.x===a && o.z===b)) continue
        person.position.set(a,0,b)
        occupied.push(person.position)
        for(const side of [-1,1]){
          mesh(person,steel,side*.12,.29,0,.18,.58,.23)
          mesh(person,colors[i],side*.28,.85,0,.14,.52,.2)
        }
        mesh(person,colors[i],0,.88,0,.46,.68,.32)
        mesh(person,['#b67552','#e6ae81','#905739'][i],0,1.39,0,.38,.42,.36)
        mesh(person,steel,0,1.61,0,.41,.14,.4)
        mesh(person,ivory,0,1.03,.17,.25,.065,.02)
        world.add(person)
        return
      }
    })
  }
  nearbyLights()
  if (project.spawn?.level === level) world.add(model(project.spawn))
  terrainView()
  modeView()
}
function modeView() {
  strata.visible = !walking && !surface
  accessView()
  soil.forEach((m) => (m.visible = false))
  scenery.forEach((m) => (m.visible = surface))
  ghost.clear()
  for (let g of world.children) if (g.userData.item?.k == 'Spawn') g.visible = !walking
  grid.visible = !walking && lines
  hemi.intensity = walking && !surface ? 1.2 : 1.66
  sun.intensity = walking && !surface ? 0.35 : 2.12
  $('#shadow').hidden = walking
  view()
}
function refresh() {
  rebuild()
  save()
  ui()
}
function choose(c, k = groups[c][0] || c) {
  cancelInput()
  pageIndex = Math.floor(Math.max(0, groups[c].indexOf(k)) / 7)
  cat = c
  tool = k
  sel = moving = null
  ghost.clear()
  dirty = true
  ui()
}
const builderShortcuts = {
  KeyV: ['Select', 'Select'],
  KeyX: ['Erase', 'Erase'],
  KeyG: ['Build', 'Dig'],
  KeyT: ['Build', 'Room'],
  KeyW: ['Build', 'Wall'],
  KeyF: ['Build', 'Floor'],
}
const shortcutFor = Object.fromEntries(Object.entries(builderShortcuts).map(([code, [, tool]]) => [tool, code.slice(3)]))
function shortcutHint(b, key) {
  if (key) {
    b.title += ' (' + key + ')'
    b.setAttribute('aria-keyshortcuts', key)
  }
  return b
}
const eraseHelp = 'Click an object to remove it · Shift + drag to erase an area'
function beginMove(o, persistent = true) {
  if (!o || edge(o) || o.k === 'Spawn') return false
  cancelInput()
  if (persistent) {
    cat = 'Select'
    tool = 'Move'
  }
  moving = sel = o
  rot = o.r || 0
  ui()
  return true
}
function moveTool() {
  if (moving) return
  if (!beginMove(sel)) choose('Select', 'Move')
}
function panel(title) {
  popup(title,'')
  dlg.scrollTop = 0
  button(dlg, 'Return to builder', null, () => dlg.close(), title + '<span>Build ×</span>').className = 'return'
}
function openCrew() {
  panel('Crew')
  const online = {}
  for(const [o,state] of flowState.status) if(state==='Online') online[o.k]=true
  operations({dlg,button,p:project,online,save:()=>{rebuild();save()},refresh:()=>{
    past=[]
    future=[]
    refresh()
  },restart:newGame})
}
function ui() {
  meterBar()
  let e = clear('#logo')
  button(e, 'Game menu', Menu, gameMenu, 'Haven Below' + icon(ChevronDown), false, 'brand')
  e = clear('#history')
  button(e, 'Undo', Undo2, () => rewind(past, future)).disabled = !past.length
  button(e, 'Redo', Redo2, () => rewind(future, past)).disabled = !future.length
  e = clear('#right')
  let p = document.createElement('div')
  p.className = 'panel row'
  e.append(p)
  button(
    p,
    'Sound',
    db.mute ? VolumeX : Volume2,
    () => {
      db.mute = !db.mute
      audio()
      save()
      ui()
    },
    '',
    false,
    'sound',
  )
  if (compact.matches)
    button(
      p,
      'Camera controls',
      Eye,
      () => {
        popup('View', 'Pinch to zoom · Slide two fingers to pan · Twist to rotate')
        for (const b of document.querySelectorAll('nav button')) {
          const name = b.getAttribute('aria-label')
          button(
            dlg,
            name,
            null,
            () => {
              dlg.close()
              b.click()
            },
            b.innerHTML + name,
            b.classList.contains('active'),
          )
        }
        button(dlg, 'Done', null, () => dlg.close(), 'Done')
      },
      'View',
    )
  else button(p, 'Settings', Settings, settings)
  if(project.run) button(e,'Crew',null,openCrew,project.run.result?'Report':'Day '+project.run.day,true,'crew')
  button(e, 'Explore', Footprints, enter, 'Explore').className = 'primary'
  e = clear('#level')
  button(e, 'Up a floor', ChevronUp, () => change(-1)).disabled = surface
  button(e, 'Levels', Layers, levelsMenu, surface ? 'Surface' : 'Level B' + (level + 1))
  let add = !surface && level + 1 === project.levels.length
  button(
    e,
    add ? 'Unlock next basement' : 'Down a floor',
    add ? (ready(project) ? LockOpen : Lock) : ChevronDown,
    () => change(1),
  ).disabled = add && level + 1 >= MAX_LEVELS
  button(e, 'Customize entrance', Box, design, 'Entrance')
  document.body.classList.toggle('surface', surface)
  let digUI = clear('#earth')
  digUI.hidden = surface
  if (!surface) {
    let { width, depth } = bounds(L),
      n = count(L),
      deep = level + 1 === project.levels.length
    button(
      digUI,
      'Expand floor',
      Expand,
      grow,
      width + ' × ' + depth + ' m' + (L.growth < MAX_GROWTH ? ' · Expand' : ' · Max'),
    ).disabled = L.growth === MAX_GROWTH
    if (deep && level + 1 < MAX_LEVELS)
      button(
        digUI,
        'Unlock B' + (level + 2),
        ready(project) ? LockOpen : Lock,
        nextFloor,
        ready(project) ? 'Unlock B' + (level + 2) : 'B' + (level + 2) + ' · ' + n + ' / 12 m²',
        ready(project),
      )
    else button(digUI, 'Excavated area', Pickaxe, () => choose('Build', 'Dig'), n + ' m² dug')
  }
  e = clear('aside')
  Object.keys(groups).forEach((c, i) =>
    shortcutHint(button(
      e,
      c,
      [MousePointer2, Hammer, Sofa, Leaf, Lightbulb, Settings2, Eraser][i],
      () => (c === 'Systems' ? systems() : choose(c)),
      c,
      cat == c,
    ), shortcutFor[c]),
  )
  e = clear('nav')
  for (let list of [
    [
      ['Zoom in', Plus, () => magnify(1.2)],
      ['Zoom out', Minus, () => magnify(0.83)],
      [
        'Center',
        Scan,
        () => {
          pan.set(0, 0, 0)
          goal = 1
          target = 0.67
          top = false
          view()
        },
      ],
    ],
    [
      ['Rotate left', RotateCcw, () => (target -= Math.PI / 2)],
      ['Rotate right', RotateCw, () => (target += Math.PI / 2)],
      [
        'Top view',
        ArrowUp,
        () => {
          top = !top
          view()
          ui()
        },
        top,
      ],
    ],
    [
      [
        'Grid',
        Grid2x2,
        () => {
          lines = !lines
          rebuild()
          ui()
        },
        lines,
      ],
      [
        'Wall cutaway',
        Box,
        () => {
          cut = (cut + 1) % 3
          view()
          ui()
          say(['Full walls', 'Cutaway', 'Low walls'][cut])
        },
        !!cut,
      ],
    ],
  ]) {
    let d = document.createElement('div')
    d.className = 'panel col'
    e.append(d)
    for (let [name, i, fn, a] of list) button(d, name, i, fn, '', a)
  }
  let scrollX = $('footer').scrollLeft
  e = clear('footer')
  e.hidden = !groups[cat].length
  if (cat === 'Furnish') button(e,'Browse by room',Layers,()=>{
    panel('Furnish by room')
    browse(dlg,button,groups,thumbs,choose)
  },'Rooms')
  let visible = groups[cat]
  if (cat === 'Systems') {
    visible = Object.values(catalog).find((k) => k.includes(tool)) || catalog.Power
    button(e, 'Systems panel', Settings2, () => systems(), 'Overview')
  }
  if (visible.length > 7) {
    const catalogue = visible,
      pages = Math.ceil(catalogue.length / 7)
    button(
      e,
      'Next furniture page',
      Layers,
      () => {
        pageIndex = (pageIndex + 1) % pages
        tool = catalogue[pageIndex * 7]
        sel = moving = null
        ghost.clear()
        dirty = true
        ui()
      },
      'More ' + (pageIndex + 1) + '/' + pages,
    )
    visible = visible.slice(pageIndex * 7, pageIndex * 7 + 7)
  }
  for (let k of visible)
    shortcutHint(button(e, k, null, () => choose(cat, k), '<img src="' + thumbs[k] + '">' + k, k === tool), shortcutFor[k])
  e.scrollLeft = scrollX
  const active = e.querySelector('.active')
  if (
    active &&
    (active.offsetLeft < scrollX || active.offsetLeft + active.offsetWidth > scrollX + e.clientWidth)
  )
    e.scrollLeft = active.offsetLeft - e.clientWidth / 2 + active.offsetWidth / 2
  e = clear('#edit')
  if (cat === 'Select' && !sel && !surface)
    shortcutHint(button(e, 'Move tool', Move, moveTool, touchUI() ? 'Move' : 'Move · M', tool === 'Move'), 'M')
  if (roomDraft && tool === 'Room' && !surface) {
    const label = document.createElement('span')
    label.dataset.roomDraft = ''
    label.id = 'room-dimensions'
    label.textContent = roomDimensions(roomDraft)
    e.append(label)
    const build = button(e, 'Confirm room', Hammer, confirmRoom, 'Build room')
    build.dataset.roomDraft = ''
    build.className = 'primary'
    build.disabled = !!regionError(L, 'Room', roomDraft)
    const cancel = button(e, 'Cancel room', null, () => { clearRoomDraft(); ui() }, 'Cancel')
    cancel.dataset.roomDraft = ''
  }
  if (tool == 'Dig') {
    let { half, end, width, depth } = bounds(L)
    button(
      e,
      'Dig entire floor',
      Pickaxe,
      () => excavate(-half, -5, half, end),
      'Dig all · ' + (width * depth - count(L)) + ' m²',
    ).disabled = count(L) === width * depth
  }
  const opening = sel?.k || tool
  if (opening === 'Door' || opening === 'Window') {
    const opts = sel ? openingStyle(sel) : styles[opening]
    const label = opts.wide ? (opening === 'Door' ? 'Double' : 'Wide') : 'Single'
    button(
      e,
      'Opening options',
      Settings2,
      () => {
        const draft = { ...opts }
        const show = () => {
          popup(
            opening + ' options',
            'Choose the width and frame. Wide openings use two adjacent wall sections.',
          )
          function options(title, key, list) {
            const heading = document.createElement('h4')
            heading.textContent = title
            dlg.append(heading)
            const row = document.createElement('div')
            row.className = 'row'
            dlg.append(row)
            for (const [text, value] of list)
              button(
                row,
                text,
                null,
                () => {
                  draft[key] = value
                  show()
                },
                text,
                draft[key] === value,
              )
          }
          options('Width', 'wide', [
            ['Single · 1 m', false],
            [opening === 'Door' ? 'Double · 2 m' : 'Wide · 2 m', true],
          ])
          options(opening === 'Door' ? 'Door & frame' : 'Frame', 'frame', [
            ['Wood', 'Wood'],
            ['Reinforced steel', 'Steel'],
          ])
          if (opening === 'Window')
            options('Glass', 'laminated', [
              ['Clear', false],
              ['Reinforced glass', true],
            ])
          button(
            dlg,
            'Apply',
            null,
            () => {
              dlg.close()
              if (sel) fitOpening(sel, opening, draft, sel)
              else {
                styles[opening] = draft
                ui()
              }
            },
            'Apply',
            true,
          )
          button(dlg, 'Cancel', null, () => dlg.close(), 'Cancel')
        }
        show()
      },
      label + ' · ' + opts.frame + (opts.laminated ? ' · Reinforced' : ''),
    )
    if (!sel && opts.wide && open(L, -0.5, -4.5) && open(L, 0.5, -4.5))
      button(e, 'Fit entrance', Hammer, () => fitWideAtLanding(opening, opts), 'Fit entrance')
  }
  if (tool === 'Wall' || tool === 'Room' || sel?.k === 'Wall') {
    const chosen = sel?.build || (sel ? 'Plaster' : wallBuild)
    button(
      e,
      'Wall material',
      Layers,
      () => {
        popup(
          'Wall material',
          sel
            ? 'Change this section, including its frame.'
            : 'Choose a finish before drawing. Trace an existing wall to upgrade it.',
          tool === 'Room' && !!roomDraft,
        )
        for (const type of ['Plaster', 'Concrete', 'Reinforced'])
          button(
            dlg,
            type,
            Box,
            () => {
              dlg.close()
              if (sel) {
                record()
                sel.build = type
                delete sel.c
                refresh()
              } else {
                wallBuild = type
                ui()
              }
            },
            type === 'Reinforced' ? 'Reinforced concrete' : type,
            type === chosen,
          )
        button(dlg, 'Cancel', null, () => dlg.close(), 'Cancel')
      },
      chosen,
    )
    if (tool === 'Wall' && open(L, -0.5, -4.5) && open(L, 0.5, -4.5))
      button(e, 'Fit entrance', Hammer, fitEntrance, 'Fit entrance')
  }
  if (tool == 'Floor')
    for (let f in floors)
      button(
        e,
        f,
        null,
        () => {
          finish = f
          ui()
        },
        f,
        f === finish,
      ).style.borderBottom = '5px solid ' + floors[f]
  if (sel) {
    if (!edge(sel)) e.append(sel.k)
    if (sel.k !== 'Spawn') {
      if (!edge(sel)) {
        shortcutHint(button(e, 'Move', Move, () => beginMove(sel, tool === 'Move')), 'M')
        shortcutHint(button(e, 'Rotate', RotateCw, rotate), 'R')
      }
      let color = document.createElement('input')
      color.type = 'color'
      color.value = sel.c || '#78a18d'
      color.onchange = () => {
        record()
        sel.c = color.value
        refresh()
      }
      e.append(color)
      if (toggleable(sel))
        button(e, 'Toggle', Lightbulb, () => {
          record()
          toggle(sel)
        })
    }
    button(e, 'Delete', Trash2, () => remove(sel))
  } else if ((dims[tool] && !['Wall', 'Window', 'Door'].includes(tool)) || tool == 'Rug')
    shortcutHint(button(e, 'Rotate', RotateCw, rotate, 'Rotate · R'), 'R')
  $('#hint').textContent = moving
    ? 'Click a new position · Esc cancels'
    : {
        Dig: 'Drag to dig · Start at the gold entrance markers',
        Room: 'Drag on the grid to build a room',
        Wall: 'Drag along a grid line · Tap a seam to fill one section',
        Door: 'Click a wall · Choose Single or Double',
        Window: 'Click a wall · Choose width, frame and glass',
        Floor: 'Drag to paint the floor',
        Select: 'Select an object to edit it · M to move',
        Move: 'Click an object to move it',
        Erase: touchUI() ? 'Tap an object to remove it' : eraseHelp,
        Spawn: 'Click a clear spot in your starting room',
      }[tool] || 'Click to place · R to rotate'

  if (tool === 'Dig' && count(L)) $('#hint').textContent = 'Drag to dig · ' + count(L) + ' m² excavated'
  if (cat === 'Systems') $('#hint').textContent = tool + ' · Click to place · R to rotate'
  if (!sel && wallMounted({ k: tool })) $('#hint').textContent = 'Click a solid wall to mount · Snaps automatically'
  if (!surface && !count(L) && tool !== 'Dig')
    $('#hint').textContent = 'Choose Build → Dig to clear space first'
  if (sel && !moving && tool !== 'Move' && flowState.status.has(sel))
    $('#hint').textContent = sel.k + ' · ' + flowState.status.get(sel)
  if (touchUI()) {
    const hint = $('#hint')
    hint.textContent = moving
      ? 'Tap to move · Select to cancel'
      : hint.textContent.replace('Click', 'Tap').replace('R to rotate', 'tap Rotate to turn')
    if (hint.textContent.startsWith('Drag to dig · Start')) hint.textContent = 'Drag to dig · Pinch to zoom'
    const turn = e.querySelector('[aria-label="Rotate"]')
    if (turn && !sel) turn.innerHTML = icon(RotateCw) + 'Rotate'
  }
  if (tool === 'Room' && touchUI() && !surface && (roomDraft || count(L)))
    $('#hint').textContent = roomDraft ? roomHint(roomDraft) : 'Tap or hold and drag to plan a room'
  if (surface) $('#hint').textContent = 'Customize the entrance or select B1 to build underground'
}
function setFloor(i) {
  cancelInput()
  surface = i < 0
  level = Math.max(i, 0)
  sel = moving = null
  pan.set(0, 0, 0)
  zoom = goal = 1
  if (!surface && !count(project.levels[level])) {
    cat = 'Build'
    tool = 'Dig'
  }
  refresh()
  say(surface ? 'Surface' : 'Level B' + (level + 1))
}
function change(d) {
  const i = surface ? 0 : level + d
  if (i >= project.levels.length) return nextFloor()
  setFloor(i)
}
function nextFloor() {
  let n = project.levels.length
  if (n >= MAX_LEVELS) return say('B100 is the deepest level')
  if (!ready(project)) {
    if (level !== n - 1 || surface) setFloor(n - 1)
    choose('Build', 'Dig')
    return say(
      'Dig ' + (GOAL - count(project.levels.at(-1))) + ' more m² on B' + n + ' to unlock B' + (n + 1),
    )
  }
  record()
  unlock(project)
  setFloor(n)
}
function grow() {
  if (L.growth >= MAX_GROWTH) return say('Maximum floor size reached')
  clearRoomDraft()
  record()
  expand(L)
  pan.set(0, 0, 0)
  zoom = goal = 1
  cat = 'Build'
  tool = 'Dig'
  sel = moving = null
  refresh()
  say('Expanded to ' + bounds(L).width + ' × ' + bounds(L).depth + ' m')
}
function excavate(x, z, u, v) {
  if (covered(L, x, z, u, v)) return say('Already excavated')
  let was = ready(project)
  record()
  let added = dig(L, x, z, u, v)
  tone(155, 0.32, 0.09, 57)
  refresh()
  say(
    !was && ready(project) ? 'B' + (project.levels.length + 1) + ' ready to unlock' : added + ' m² excavated',
  )
}
function levelsMenu() {
  let n = project.levels.length
  popup(
    'Levels · ' + n + ' / ' + MAX_LEVELS,
    'Dig ' +
      GOAL +
      ' m² on the deepest level to unlock the next basement. Stairs and elevator stops connect automatically.',
  )
  if (!surface)
    button(
      dlg,
      'Expand floor',
      Expand,
      () => {
        dlg.close()
        grow()
      },
      'Expand · ' + bounds(L).width + ' × ' + bounds(L).depth + ' m',
    ).disabled = L.growth === MAX_GROWTH
  if (n < MAX_LEVELS)
    button(
      dlg,
      'Unlock basement',
      ready(project) ? LockOpen : Lock,
      () => {
        dlg.close()
        nextFloor()
      },
      ready(project)
        ? 'Unlock B' + (n + 1)
        : 'B' + (n + 1) + ' locked · ' + count(project.levels.at(-1)) + ' / 12 m²',
      ready(project),
    )
  button(
    dlg,
    'Surface',
    ArrowUp,
    () => {
      dlg.close()
      setFloor(-1)
    },
    'Surface',
    surface,
  )
  project.levels.forEach((l, i) =>
    button(
      dlg,
      'B' + (i + 1),
      Layers,
      () => {
        dlg.close()
        setFloor(i)
      },
      'B' + (i + 1) + '  ·  ' + count(l) + ' / ' + bounds(l).width * bounds(l).depth + ' m²',
      !surface && level === i,
    ),
  )
  button(dlg, 'Done', null, () => dlg.close(), 'Done')
}
function design() {
  if (!surface) {
    setFloor(-1)
  }
  popup('Main entrance', 'One surface entrance leads to B1. The green escape hatch opens from below only.')
  dlg.classList.add('design')
  const e = project.entry
  for (let [key, title, choices] of [
    ['style', 'Entrance', ['Bunker', 'Hillside', 'Manhole']],
    ['door', 'Inner door', ['Steel', 'Reinforced', 'Vault']],
    ['paint', 'Finish', ['#437565', '#48576d', '#af5533', '#cba453', '#823f51']],
  ]) {
    let h = document.createElement('h4')
    h.textContent = title
    dlg.append(h)
    let row = document.createElement('div')
    row.className = 'row'
    dlg.append(row)
    for (let value of choices) {
      let b = button(
        row,
        value,
        null,
        () => {
          record()
          e[key] = value
          refresh()
          design()
        },
        key === 'paint' ? '' : value,
        e[key] === value,
      )
      if (key === 'paint') {
        b.style.background = value
        if (e[key] === value) b.textContent = '✓'
      }
    }
  }
  button(dlg, 'Done', null, () => dlg.close(), 'Done').className = 'primary'
  button(
    dlg,
    'Build B1',
    Layers,
    () => {
      dlg.close()
      change(1)
    },
    'Build B1',
  )
}
function magnify(f) {
  goal = clamp(goal * f, 0.55, 5)
}
function popup(title, body, preserveRoom = false) {
  cancelInput(preserveRoom)
  menuBack = null
  dlg.classList.remove('ops', 'design', 'systems', 'menuPage', 'splash')
  dlg.innerHTML = '<h2>' + title + '</h2><p>' + body + '</p>'
  if (!dlg.open) dlg.showModal()
}
function settings(back = null) {
  const done =
    typeof back === 'function'
      ? back
      : () => {
          dlg.close()
          if (!atTitle) ui()
        }
  menuPage('Settings', done, 'Movement and sound preferences apply to all shelters.')
  for (let [k, name, max, min] of [
    ['speed', 'Walk speed', 6, 1],
    ['sense', 'Look sensitivity', 6, 1],
    ['vol', 'Ambience', 100, 0],
  ]) {
    let l = document.createElement('label')
    l.innerHTML = name + '<input type=range min=' + min + ' max=' + max + ' value=' + db[k] + '>'
    l.lastChild.oninput = (e) => {
      db[k] = +e.target.value
      audio()
      save()
    }
    dlg.append(l)
  }
  button(
    dlg,
    'Sound effects',
    null,
    () => {
      db.mute = !db.mute
      audio()
      save()
      settings(back)
    },
    db.mute ? 'Enable audio' : 'Mute all audio',
  )
  menuItem('Done', ArrowLeft, done, true)
}
function remove(o) {
  if (!o) return
  record()
  if (o === project.spawn) project.spawn = null
  else {
    L.items.splice(L.items.indexOf(o), 1)
    if (edge(o)) removeUnsupportedMounts(L)
  }
  sel = moving = null
  refresh()
}
function areaErasePlan(p) {
  return erasePlan(L, origin, p, project.spawn?.level === level ? project.spawn : null)
}
function eraseArea(p) {
  const plan = areaErasePlan(p)
  if (!plan.items.length && !plan.paint.length && !plan.spawn) return say('Nothing to erase here')
  record()
  const items = new Set(plan.items)
  L.items = L.items.filter(o => !items.has(o))
  for (const key of plan.paint) delete L.paint[key]
  if (plan.spawn) project.spawn = null
  sel = moving = null
  refresh()
  say('Area erased · Undo to restore')
}
function rotate() {
  if (sel && !edge(sel) && sel.k != 'Spawn' && !moving) {
    const next = fitRotation(L, sel)
    if (!next) return say(wallMounted(sel) ? 'Needs a clear supporting wall' : 'Rotation blocked · Try Move')
    record()
    const adjusted = next.x !== sel.x || next.z !== sel.z
    Object.assign(sel, next)
    refresh()
    if (adjusted) say('Rotated · Adjusted to fit')
  } else rot = (rot + 1) % 4
}
function point(e) {
  ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, cam)
  return ray.ray.intersectPlane(new T.Plane(new V(0, 1, 0), tool === 'Dig' ? -0.22 : 0), new V())
}
function hit() {
  // Undo and other edits rebuild meshes synchronously. Picking may occur before
  // the next rendered frame, so ensure new positions and wall scales are current.
  world.updateMatrixWorld(true)
  return ray.intersectObjects(world.children, true).find((h) => h.object.parent.userData.item)?.object.parent
    .userData.item
}

function fitOpening(o, k, config, p) {
  const { item, error } = replaceOpening(L, o, k, config, p, record)
  if (error) return say(error)
  if (sel === o) sel = item
  removeUnsupportedMounts(L)
  refresh()
}
function fitWideAtLanding(k, config) {
  const plan = { k, x: 0, z: -5, r: 0, build: wallBuild, ...config }
  const old = [-0.5, 0.5].map((x) => edgeAt(x, -5, 0)).filter(Boolean)
  if (old.some((o) => o.k !== 'Wall')) return say('Select the existing opening to edit it')
  if (!valid(plan) || L.items.some((o) => edge(o) && o.r % 2 && o.x === 0 && o.z === -4.5))
    return say('Clear both entrance tiles first')
  record()
  L.items = L.items.filter((o) => !old.includes(o))
  L.items.push(plan)
  removeUnsupportedMounts(L)
  refresh()
}
function fitEntrance() {
  const plan = entrancePlan(L)
  if (!plan.length) return say('Entrance filled · Tap Door on a wall to change it')
  if (!plan.every(valid)) return say('Clear the entrance first')
  record()
  for (const o of plan) L.items.push({ ...o, build: wallBuild })
  refresh()
  say('Entrance fitted · ' + wallBuild)
}
function place(p, plan = null) {
  if (tool === 'Dig') {
    let { x, z, u, v } = region(origin, p)
    return excavate(x, z, u, v)
  }
  let o = hit(),
    placed
  if (!count(L) && !['Select', 'Move', 'Erase'].includes(tool)) return say('Use Dig to clear the soil first')
  if (moving || !['Room', 'Wall', 'Floor', 'Select', 'Move', 'Erase', 'Door', 'Window', 'Spawn'].includes(tool)) {
    let item = { ...(moving || { k: tool }), x: Math.round(p.x * 4) / 4, z: Math.round(p.z * 4) / 4, r: rot }
    if (wallMounted(item)) {
      item = snapMounted(L, item, p, o, moving)
      if (!item) return say('Choose a clear solid wall wide enough for this item')
    }
    item = snapCounter(L, item, p, moving)
    if (!lightClearance(L, item, moving)) return say('A light is already here')
    if (!valid(item)) return say('Choose clear, excavated floor space')
    record()
    if (moving) {
      Object.assign(moving, item)
      moving = null
    } else {
      L.items.push(item)
      placed = item
    }
  } else if (tool === 'Move') {
    if (!beginMove(o)) say('Choose a movable object')
    return
  } else if (tool == 'Select') {
    sel = o
    ui()
    return
  } else if (tool == 'Erase') return remove(o)
  else if (tool == 'Spawn') {
    if (!open(L, p.x, p.z) || !canWalk(p.x, p.z)) return say('Choose a clear spot')
    record()
    project.spawn = { k: 'Spawn', level, x: p.x, z: p.z }
  } else if (['Door', 'Window'].includes(tool)) return fitOpening(o, tool, styles[tool], p)
  else {
    const draft = plan || region(origin, p)
    const { x, z, u, v, arr } = draft
    const error = regionError(L, tool, draft)
    if (error) return say(error)
    record()
    if (tool != 'Wall')
      for (let i = x; i < u; i++) for (let j = z; j < v; j++) L.paint[[i + 0.5, j + 0.5]] = finish
    if (tool != 'Floor')
      for (let a of arr) {
        let b = edgeAt(a.x, a.z, a.r)
        if (!b) L.items.push({ ...a, build: wallBuild })
        else if (tool === 'Wall') {
          b.build = wallBuild
          delete b.c
        } else if (a.k === 'Door' && b.k === 'Wall') b.k = a.k
      }
    if (tool !== 'Floor') removeUnsupportedMounts(L)
  }
  tone(295, 0.25)
  refresh()
  if (placed && flowState.status.has(placed)) say(placed.k + ' · ' + flowState.status.get(placed))
}
const preview = new T.MeshBasicMaterial({
  color: 0x61d299,
  transparent: true,
  opacity: 0.46,
  depthWrite: false,
})
const invalidRoomPreview = new T.MeshBasicMaterial({
  color: 0xd86455, transparent: true, opacity: 0.46, depthWrite: false,
})
const erasePreview = new T.MeshBasicMaterial({
  color: 0xd86455, transparent: true, opacity: 0.3, depthWrite: false, depthTest: false,
})
function drawEraseArea(p) {
  const plan = areaErasePlan(p)
  ghost.clear()
  const { x, z, u, v } = plan
  const overlay = mesh(ghost, erasePreview, (x + u) / 2, 0.08, (z + v) / 2, u - x, 0.04, v - z)
  overlay.renderOrder = 20
  // Also mark whole objects whose footprint intersects the rectangle, including
  // fixtures whose supporting wall is selected.
  for (const o of plan.items) {
    const [w, d] = size(o)
    mesh(ghost, erasePreview, o.x, 0.13, o.z, w, 0.06, d).renderOrder = 21
  }
  if (plan.spawn)
    mesh(ghost, erasePreview, project.spawn.x, 0.13, project.spawn.z, 0.5, 0.06, 0.5).renderOrder = 21
  $('#hint').textContent = roomDimensions(plan) + ' · ' + (plan.items.length + Number(plan.spawn)) +
    ' objects · ' + plan.paint.length + ' floor tiles · Release to erase · Esc cancels'
  dirty = true
}
const roomHandle = new T.MeshBasicMaterial({ color: 0xefffea, depthTest: false })
function roomDimensions(p) {
  return (p.u - p.x) + ' × ' + (p.v - p.z) + ' m'
}
function roomHint(p) {
  return roomDimensions(p) + ' · ' + (regionError(L, 'Room', p) || 'Drag a corner or tap to resize')
}
function drawRoomDraft(p) {
  roomGhost.clear()
  dirty = true
  if (!p) {
    if (tool === 'Room' && !surface) $('#hint').textContent = count(L) ? 'Tap or hold and drag to plan a room' : 'Choose Build → Dig to clear space first'
    return
  }
  const material = regionError(L, 'Room', p) ? invalidRoomPreview : preview
  mesh(roomGhost, material, (p.x + p.u) / 2, 0.065, (p.z + p.v) / 2, p.u - p.x, 0.04, p.v - p.z)
  for (const a of p.arr) {
    const [w, d] = size(a)
    mesh(roomGhost, material, a.x, 0.15, a.z, w, 0.24, d)
  }
  for (const corner of roomCorners(p)) {
    const handle = mesh(roomGhost, roomHandle, corner.x, 0.24, corner.z, 0.44, 0.12, 0.44)
    handle.renderOrder = 10
  }
  $('#hint').textContent = roomHint(p)
  const label = $('#room-dimensions')
  if (label) label.textContent = roomDimensions(p)
}
function clearRoomDraft() {
  roomDraft = null
  roomResizing = false
  roomGhost.clear()
  for (const el of document.querySelectorAll('[data-room-draft]')) el.remove()
  dirty = true
}
function confirmRoom() {
  if (!roomDraft || tool !== 'Room' || surface || walking || drag) return
  const error = regionError(L, 'Room', roomDraft)
  if (error) return say(error)
  const plan = roomDraft
  clearRoomDraft()
  place(null, plan)
  say('Room built · ' + roomDimensions(plan))
}
canvas.oncontextmenu = (e) => e.preventDefault()
const fingers = new Map(),
  stick = $('#stick')
let refreshAfterDrag = false,
  pinch = null,
  look = null,
  thumbId = null,
  axis = { x: 0, y: 0 },
  turn = 0
function neutral() {
  thumbId = null
  axis = { x: 0, y: 0 }
  stick.firstElementChild.style.transform = ''
}
function cancelInput(preserveRoom = false) {
  if (drag === 'erase-area') $('#hint').textContent = eraseHelp
  if (preserveRoom) {
    roomResizing = false
    drawRoomDraft(roomDraft)
  } else clearRoomDraft()
  neutral()
  look = pinch = drag = origin = null
  fingers.clear()
  ghost.clear()
  dirty = true
}
function steer(e) {
  if (e.pointerId !== thumbId) return
  const r = stick.getBoundingClientRect(),
    radius = r.width * 0.33
  axis = stickVector(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, radius)
  stick.firstElementChild.style.transform = 'translate(' + axis.x * radius + 'px,' + axis.y * radius + 'px)'
}
stick.onpointerdown = (e) => {
  if (thumbId !== null || paused) return
  thumbId = e.pointerId
  stick.setPointerCapture(thumbId)
  steer(e)
}
stick.onpointermove = steer
stick.onlostpointercapture =
  stick.onpointerup =
  stick.onpointercancel =
    (e) => {
      if (thumbId === e.pointerId) neutral()
    }
$('#jump').onclick = () => {
  if (!paused && height === 0) vy = 3.4
}
function aimBy(x, y) {
  yaw -= x * db.sense * 0.0012
  pitch = clamp(pitch - y * db.sense * 0.0012, -1.5, 1.5)
}
function navigate() {
  const next = pair([...fingers.values()]),
    anchor = point(pinch)
  zoom = goal = clamp((zoom * next.span) / pinch.span, 0.55, 5)
  turn += twist(pinch.angle, next.angle)
  if (Math.abs(turn) > 0.1) {
    angle = target = angle + turn
    turn = 0
  }
  view()
  pan.add(anchor.sub(point(next)))
  view()
  pinch = next
}
canvas.onpointerdown = (e) => {
  if (atTitle || paused || dlg.open) return
  const touch = e.pointerType === 'touch'
  if (walking) {
    if (touch) {
      if (!look) {
        canvas.setPointerCapture(e.pointerId)
        look = e
      }
    } else if (!document.pointerLockElement) lock()
    return
  }
  canvas.setPointerCapture(e.pointerId)
  if (touch) {
    fingers.set(e.pointerId, e)
    if (fingers.size > 1) {
      origin = null
      drag = 'camera'
      drawRoomDraft(roomDraft)
      ghost.clear()
      dirty = true
      pinch = pair([...fingers.values()])
      turn = 0
      return
    }
  }
  if (surface && e.button === 0 && !keys.Space) {
    if (touch) drag = 'entrance'
    else design()
    return
  }
  origin = point(e)
  drag = e.button !== 0 || keys.Space ? 'pan' : 'draw'
  if (drag === 'draw' && (Math.abs(origin.x) > bounds(L).half + 0.06 || origin.z < -5.06 || origin.z > bounds(L).end + 0.06))
    drag = hit() && ['Select', 'Move', 'Erase', 'Door', 'Window'].includes(tool) ? 'draw' : 'pan'
  if (!touch && tool === 'Erase' && e.shiftKey && e.button === 0 && drag === 'draw' && !surface) {
    drag = 'erase-area'
    drawEraseArea(origin)
  } else if (touch && tool === 'Room' && drag === 'draw' && !surface) {
    drag = 'room'
    roomResizing = !!roomDraft
    const p = origin
    if (roomDraft) origin = roomResizeAnchor(roomDraft, p)
    drawRoomDraft(touchRoomPlan(L, origin, p, roomResizing))
  }
}
canvas.onpointermove = (e) => {
  if (atTitle || paused || dlg.open) return
  if (walking) {
    if (e.pointerType === 'touch') {
      if (look?.pointerId === e.pointerId) {
        aimBy(e.clientX - look.clientX, e.clientY - look.clientY)
        look = e
      }
    } else if (document.pointerLockElement || e.buttons) aimBy(e.movementX, e.movementY)
    return
  }
  if (e.pointerType === 'touch') {
    if (!fingers.has(e.pointerId)) return
    if (drag === 'camera') {
      fingers.set(e.pointerId, e)
      if (fingers.size === 2) navigate()
      return
    }
    const start = fingers.get(e.pointerId)
    if (drag === 'entrance' && Math.hypot(start.clientX - e.clientX, start.clientY - e.clientY) > 9) {
      origin = point(start)
      drag = 'pan'
    }
  }
  if (surface && drag !== 'pan') return
  let p = point(e)
  if (drag === 'erase-area') {
    drawEraseArea(p)
    return
  }
  if (drag === 'room') {
    drawRoomDraft(touchRoomPlan(L, origin, p, roomResizing))
    return
  }
  ghost.clear()
  dirty = true
  if (drag == 'pan') {
    pan.add(origin.clone().sub(p))
    view()
    return
  }
  if (!origin && (Math.abs(p.x) > bounds(L).half || p.z < -5 || p.z > bounds(L).end)) return
  let { x, z, u, v, arr } = region(origin || p, p)
  if (['Dig', 'Room', 'Wall', 'Floor'].includes(tool)) {
    if (tool == 'Wall') {
      for (let a of arr) mesh(ghost, preview, a.x, 0.1, a.z, ...[size(a)[0], 0.2, size(a)[1]])
    } else mesh(ghost, preview, (x + u) / 2, tool === 'Dig' ? 0.27 : 0.03, (z + v) / 2, u - x, 0.04, v - z)
  } else if (moving || !['Select', 'Move', 'Erase', 'Door', 'Window'].includes(tool)) {
    let item = { ...(moving || { k: tool }), r: rot, x: Math.round(p.x * 4) / 4, z: Math.round(p.z * 4) / 4 }
    if (wallMounted(item)) {
      item = snapMounted(L, item, p, hit(), moving)
      if (!item) return
    }
    item = snapCounter(L, item, p, moving)
    let g = model(item, false, counterConnections(item, L.items, moving))
    g.children.filter((m) => m.isMesh).forEach((m) => (m.material = preview))
    ghost.add(g)
  }
}
function finishPointer(e, cancel = false) {
  if (look?.pointerId === e.pointerId) look = null
  if (walking) return
  if (e.pointerType === 'touch') {
    if (!fingers.delete(e.pointerId)) return
    if (fingers.size) {
      pinch = fingers.size === 2 ? pair([...fingers.values()]) : null
      turn = 0
      return
    }
  }
  const roomGesture = drag === 'room'
  const eraseGesture = drag === 'erase-area'
  if (!cancel && !dlg.open && !atTitle && !paused) {
    if (eraseGesture && tool === 'Erase' && !surface) eraseArea(point(e))
    else if (roomGesture) roomDraft = touchRoomPlan(L, origin, point(e), roomResizing)
    else if (drag === 'draw') {
      clearRoomDraft()
      place(point(e))
    }
    else if (drag === 'entrance') design()
  }
  pinch = drag = origin = null
  roomResizing = false
  ghost.clear()
  if (roomGesture || roomDraft) {
    drawRoomDraft(roomDraft)
    ui()
  } else if (eraseGesture) ui()
  dirty = true
}
canvas.onpointerup = (e) => finishPointer(e)
canvas.onpointercancel = (e) => finishPointer(e, true)
canvas.onlostpointercapture = (e) => {
  if (fingers.has(e.pointerId) || look?.pointerId === e.pointerId || drag === 'erase-area') finishPointer(e, true)
}
canvas.onpointerleave = () => {
  ghost.clear()
  dirty = true
}
canvas.onwheel = (e) => {
  if (!walking) magnify(e.deltaY > 0 ? 0.9 : 1.11)
}
const toggleable = (o) => isDevice(o.k) || o.k === 'Door'
function toggle(o) {
  if (o.k == 'Door' && o.on && walking && overlap(o, { x: fp.position.x, z: fp.position.z, k: 'Chair' }))
    return say('Step away from the doorway')
  o.on = o.k === 'Door' ? !o.on : !switched(o)
  tone(o.on ? 170 : 310, 0.41, 0.07, o.on ? 440 : 120)
  refresh()
}
function lock() {
  if (touchUI()) return
  try {
    canvas.requestPointerLock?.()?.catch(() => {})
  } catch {}
}
function resume() {
  paused = false
  lock()
}
function pause() {
  if (walking && !paused) gameMenu()
}
document.onpointerlockchange = () => {
  if (!document.pointerLockElement && walking && !paused) pause()
}
dlg.oncancel = (e) => {
  if (menuBack) {
    e.preventDefault()
    menuBack()
    return
  }
  if (walking) {
    e.preventDefault()
    dlg.close()
    resume()
  }
}
function spawn(s) {
  let a = [s, { x: 0, z: -5.68 }]
  for (let j = -4.5; j < bounds(L).end; j++)
    for (let i = -bounds(L).half + 0.5; i < bounds(L).half; i++) a.push({ x: i, z: j })
  let q = a.find((p) => p && canWalk(p.x, p.z))
  if (!q) return false
  fp.position.set(q.x, 1.62, q.z)
  yaw = q.z < 0 ? Math.PI : 0
  pitch = -0.16
  height = vy = vx = vz = 0
  return true
}
function fade() {
  canvas.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 360 })
}
let buildLevel, buildSurfaceMode
function enter() {
  clearRoomDraft()
  keys = {}
  buildLevel = level
  buildSurfaceMode = surface
  flight = null
  level = surface ? 0 : (project.spawn?.level ?? 0)
  L = project.levels[level]
  if (
    !spawn(
      surface
        ? { x: 0, z: -1.7 }
        : project.spawn || {
            x: L.items.find((o) => o.k === 'Door' && o.z === -5 && Math.abs(o.x) < 1)?.x ?? 0,
            z: -6.65,
          },
    )
  ) {
    level = buildLevel
    L = project.levels[level]
    return say('Clear some space for walking')
  }
  if (surface) yaw = 0
  ground = -rise * level
  fp.position.y = ground + 1.62
  focus = null
  walking = true
  paused = false
  $('main').hidden = true
  $('#walk').hidden = false
  save()
  rebuild()
  audio()
  fade()
  lock()
  say(
    touchUI()
      ? 'Left stick to walk · Swipe to look'
      : surface
        ? 'Approach the entrance · E to enter'
        : 'WASD to walk · E to interact · B to build',
  )
}
function leave() {
  cancelInput()
  walking = false
  dlg.close()
  document.exitPointerLock?.()
  surface = buildSurfaceMode
  flight = null
  level = buildLevel
  keys = {}
  $('main').hidden = false
  $('#walk').hidden = true
  $('#toast').textContent = ''
  document.body.classList.remove('photo')
  refresh()
  audio()
  fade()
}
function travel(i, exit = false) {
  if (surface || i < 0) {
    logEvent(project, exit ? 'Hatch exit' : surface ? 'B1 arrival' : 'Main exit')
    if (surface && flowState.a.Intercom && network(project).access !== 'Private') tone(755, 0.7)
    save()
  }
  surface = i < 0
  level = Math.max(i, 0)
  ground = -rise * level
  flight = null
  keys = {}
  focus = null
  fp.position.set(exit ? 4.6 : 0, ground + 1.62, surface ? (exit ? 2.55 : -1.8) : -6.68)
  yaw = surface && exit ? 0.52 : Math.PI
  pitch = -0.13
  vx = vz = vy = height = 0
  rebuild()
  fade()
  tone(270, 0.45)
  say(
    exit
      ? 'Surface · Return through the main entrance'
      : surface
        ? 'Surface'
        : 'B' + (level + 1) + ' · Landing',
  )
}
function liftMenu() {
  cancelInput()
  paused = true
  keys = {}
  document.exitPointerLock?.()
  popup('Elevator', 'Select a basement. Surface access is through B1.')
  project.levels.forEach((_, i) =>
    button(
      dlg,
      'Go to B' + (i + 1),
      Layers,
      () => {
        dlg.close()
        travel(i)
        resume()
      },
      'B' + (i + 1) + (i === level ? ' · Here' : ''),
      i === level,
    ),
  )
  button(
    dlg,
    'Cancel',
    null,
    () => {
      dlg.close()
      resume()
    },
    'Cancel',
  )
}
const descriptions = {
  ...notes,
  Cabinet: 'Four drawers with brass pulls',
  Bed: 'Timber frame with a woven throw',
  Chair: 'Upholstered timber chair',
  Table: 'Dining table for four',
  Bookshelf: 'A collection of well-loved books',
  Sofa: 'Two seats with linen cushions',
  Plant: 'A shade-loving fern',
  Bench: 'Workshop with tool storage',
  Planter: 'A small indoor garden',
  Rug: 'Woven wool with a striped border',
  Window: 'Interior observation glass',
}
function interact() {
  if (!focus) return
  if (project.run && !project.run.result && ['Billiards Table', 'Dart Board'].includes(focus.k)) {
    const gain = takeBreak(project.run)
    if (gain) save()
    say(gain ? 'Crew break · +' + gain + ' morale' : 'Crew rested · Come back tomorrow')
  } else if (focus.k === 'Lift') liftMenu()
  else if (focus.k === 'Exit') travel(-1, true)
  else if (focus.k === 'Entry') travel(surface ? 0 : -1)
  else if (focus.k === 'Piano') {
    tone([330, 392, 440, 523][Math.floor(Math.random() * 4)], 1, 0.06, 395)
  } else if (toggleable(focus)) {
    toggle(focus)
    say(focus.k + ' · ' + (flowState.status.get(focus) || (focus.on ? 'Open' : 'Closed')))
  } else if (focus.k === 'Window')
    say(openingStyle(focus).frame + ' frame · ' + (focus.laminated ? 'Reinforced glass' : 'Clear glass'))
  else say(focus.k + ' · ' + (descriptions[focus.k] || notes[focus.k] || 'Furniture'))
}
window.onkeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS' && !atTitle) {
    e.preventDefault()
    if (!dlg.open) {
      gameMenu()
      libraryMenu(true)
    }
    return
  }
  if (dlg.open || atTitle) return
  keys[e.code] = 1
  if (e.repeat) return
  if (e.code == 'KeyH') document.body.classList.toggle('photo')
  if (walking) {
    if (e.code == 'ArrowLeft') yaw += Math.PI / 4
    if (e.code == 'ArrowRight') yaw -= Math.PI / 4
    if (e.code == 'KeyB') leave()
    if (e.code == 'Escape') {
      e.preventDefault()
      pause()
    }
    if (e.code == 'KeyE') interact()
    if (e.code == 'Space' && height === 0) vy = 3.4
  } else {
    if (e.code == 'Escape') {
      e.preventDefault()
      if (roomDraft || drag === 'room' || drag === 'erase-area') {
        cancelInput()
        ui()
      } else if (moving || drag) {
        origin = drag = null
        choose('Select')
      } else gameMenu()
    }
    if (!surface && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName) && !e.target?.isContentEditable) {
      if (e.code === 'KeyM') {
        e.preventDefault()
        moveTool()
      } else if (Object.hasOwn(builderShortcuts, e.code)) {
        e.preventDefault()
        choose(...builderShortcuts[e.code])
      }
    }
    if (e.code == 'KeyR') rotate()
    if (e.code == 'KeyQ') target -= Math.PI / 2
    if (e.code == 'KeyE') target += Math.PI / 2
    if (e.code == 'Delete' && sel) remove(sel)
    if ((e.ctrlKey || e.metaKey) && e.code == 'KeyZ') {
      e.preventDefault()
      e.shiftKey ? rewind(future, past) : rewind(past, future)
    }
  }
}
window.onkeyup = (e) => delete keys[e.code]
window.onblur = () => {
  cancelInput()
  keys = {}
  if (walking) pause()
}
function step(dt, time) {
  let a = axis.x + (keys.KeyD || 0) - (keys.KeyA || 0),
    b = axis.y + (keys.KeyS || 0) - (keys.KeyW || 0),
    s = (db.speed * (keys.ShiftLeft || keys.ShiftRight ? 1.55 : 1)) / Math.max(1, Math.hypot(a, b)),
    p = fp.position
  let mix = 1 - Math.exp(-dt * 14)
  vx += ((a * Math.cos(yaw) + b * Math.sin(yaw)) * s - vx) * mix
  vz += ((b * Math.cos(yaw) - a * Math.sin(yaw)) * s - vz) * mix
  let old = p.clone()
  for (let i = 0; i < 4; i++) {
    for (let axis of ['x', 'z']) {
      let x = p.x + (axis === 'x' ? (vx * dt) / 4 : 0),
        z = p.z + (axis === 'z' ? (vz * dt) / 4 : 0)
      if (!canWalk(x, z)) continue
      if (!surface && z <= -5.24) {
        let next = moveHall(x, z, level, flight, project.levels.length)
        if (!next || Math.abs(next.y - ground) > 0.15) continue
        flight = next.flight
        ground = next.y
        if (next.floor !== level) {
          level = next.floor
          rebuild()
          say('B' + (level + 1) + ' · Landing')
        }
      }
      p.x = x
      p.z = z
    }
  }
  if (!height && p.distanceTo(old) > 0.005 && time - lastStep > 1350 / s) {
    tone(
      { Oak: 134, Slate: 238, Moss: 85, Clay: 165 }[L.paint[[snap(p.x), snap(p.z)]]] || 195,
      0.12,
      0.06,
      50,
    )
    lastStep = time
  }
  vy -= dt * 12
  height = Math.max(0, height + vy * dt)
  if (!height) vy = 0
  p.y = ground + 1.62 + height
  fp.rotation.set(pitch, yaw, 0, 'YXZ')
  fp.updateMatrixWorld()
  ray.setFromCamera({ x: 0, y: 0 }, fp)
  let h = ray.intersectObjects(
    world.children.filter((g) => g.visible),
    true,
  )[0]
  focus = h && h.distance < 3.25 ? h.object.parent.userData.item : null
  if (focus?.k == 'Wall') focus = null
  if (surface || (p.z < -5.25 && focus?.z !== -5)) focus = null
  let lookup = ''
  if (surface && Math.hypot(p.x, p.z + 4.2) < 3.1 && Math.cos(yaw) > 0.32) {
    focus = { k: 'Entry' }
    lookup = 'Enter B1 · ' + project.entry.style
  } else if (surface && Math.hypot(p.x - 4.6, p.z - 3.7) < 1.45) lookup = 'Emergency hatch · Exit only'
  else if (!surface && p.z < -5.28 && Math.abs(p.x) < 2.4 && Math.cos(yaw) > 0.4) {
    let aim = p.x - Math.tan(yaw) * (8 + p.z)
    if (Math.abs(aim + 1.64) < 0.76) {
      focus = { k: 'Lift' }
      lookup = 'Elevator'
    } else if (Math.abs(aim - 1.62) < 0.7) {
      focus = { k: 'Exit' }
      lookup = 'Emergency exit to surface'
    } else if (!level && Math.abs(aim) < 0.88) {
      focus = { k: 'Entry' }
      lookup = 'Exit through ' + project.entry.door.toLowerCase() + ' door'
    }
  }
  let hint =
    focus?.k === 'Piano'
      ? 'E · Play piano'
      : lookup
        ? (focus ? 'E · ' : '') + lookup
        : focus
          ? 'E · ' +
            (toggleable(focus)
              ? focus.k == 'Door'
                ? focus.on
                  ? 'Close '
                  : 'Open '
                : 'Toggle '
              : 'Inspect ') +
            focus.k
          : ''
  if (focus?.k === 'Window')
    hint =
      'E · ' +
      (focus.wide ? 'Wide window' : 'Window') +
      ' · ' +
      (focus.laminated ? 'Reinforced glass' : 'Clear glass')
  if (focus && flowState.status.has(focus)) {
    hint += ' · ' + flowState.status.get(focus)
    if (focus.k === 'Battery') hint += ' · ' + flowState.charge + '/' + flowState.capacity + ' stored'
    if (focus.k === 'Cistern') hint += ' · ' + flowState.tank + '/' + flowState.tankSize + ' stored'
    if (focus.k === 'Ventilator' || focus.k === 'Scrubber')
      hint += ' · B' + (level + 1) + ' air ' + flowState.floors[level].quality + '%'
  }
  if (touchUI()) {
    hint = hint.replace(/^E · /, '')
    $('#use').classList.toggle('ready', !!focus)
  }
  if ($('#prompt').textContent !== hint) $('#prompt').textContent = hint
}
function clockLabel() {
  const el = $('#tickLabel'),
    r = flowState
  if (!el) return
  el.textContent =
    'Live · Supply vs demand per 10s · Power ' +
    r.power +
    ' / ' +
    r.load +
    ' · Water ' +
    r.water +
    ' / ' +
    r.need
}
function advance(time) {
  if (atTitle) return
  if (project !== previousProject) {
    elapsed = 0
    previousProject = project
    lastTick = time
  }
  const seconds = clamp((time - lastTick) / 1000, 0, 1)
  lastTick = time
  if (document.hidden || paused || (dlg.open && !dlg.classList.contains('systems'))) return
  elapsed += seconds
  if (elapsed < 1) return
  elapsed -= 1
  const old = flowState,
    before = old.floors[level].waiting,
    food = network(project).food,
    weather = network(project).weather
  cycle(project)
  flowState = simulate(project)
  const r = flowState
  const changed =
    r.power !== old.power ||
    r.water !== old.water ||
    r.charge !== old.charge ||
    r.tank !== old.tank ||
    [...r.status].some(([o, value]) => old.status.get(o) !== value)
  if (changed || refreshAfterDrag) {
    refreshAfterDrag = !!drag
    if (!drag) rebuild()
  }
  if (!network(project).progress) save()
  if (walking && !surface && flowState.floors[level].waiting !== before) {
    const n = flowState.floors[level].waiting
    say('B' + (level + 1) + ' · ' + (n ? n + ' devices waiting for utilities' : 'Utilities restored'))
  }
  if (!walking) {
    if (changed || old.floors[level].quality !== r.floors[level].quality) meterBar()
    if (sel && tool !== 'Move' && flowState.status.has(sel) && !moving)
      $('#hint').textContent = sel.k + ' · ' + flowState.status.get(sel)
  }
  if (dlg.open) {
    // Keep touch targets and scroll position stable while air quality settles.
    if (
      !changed &&
      weather === network(project).weather &&
      food === network(project).food &&
      old.yieldFood === r.yieldFood &&
      old.waste === r.waste
    ) {
      for (const line of dlg.querySelectorAll('[data-floor]')) {
        const i = +line.dataset.floor
        if (old.floors[i].quality !== r.floors[i].quality) line.textContent = floorReading(r.floors[i], i)
      }
      return
    }
    const focused = document.activeElement?.getAttribute('aria-label')
    const scroll = dlg.scrollTop
    systems()
    if (focused)
      Array.from(dlg.querySelectorAll('button'))
        .find((b) => b.getAttribute('aria-label') === focused)
        ?.focus({ preventScroll: true })
    dlg.scrollTop = scroll
  }
}
document.addEventListener('visibilitychange', () => (lastTick = performance.now()))
let last = 0
function frame(time) {
  let dt = Math.min(0.05, (time - last) / 1000)
  last = time
  advance(time)
  if (
    rotors.length &&
    !surface &&
    !paused &&
    !dlg.open &&
    Math.floor(time / 85) !== Math.floor((time - dt * 1000) / 85)
  ) {
    for (let blade of rotors) blade.rotation.z = blade.userData.phase + time * 0.003
    dirty = true
  }
  if (walking && !paused) {
    let x = fp.position.x,
      y = fp.position.y,
      z = fp.position.z,
      rx = fp.rotation.x,
      ry = fp.rotation.y
    step(dt, time)
    if (
      Math.abs(x - fp.position.x) +
        Math.abs(y - fp.position.y) +
        Math.abs(z - fp.position.z) +
        Math.abs(rx - pitch) +
        Math.abs(ry - yaw) >
      0.00001
    )
      dirty = true
  }
  if (!atTitle && !walking && Math.abs(angle - target) + Math.abs(goal - zoom) > 0.0001) {
    let f = 1 - Math.exp(-dt * 12)
    angle += (target - angle) * f
    zoom += (goal - zoom) * f
    view()
  }
  if (dirty) {
    nearbyLights()
    R.render(scene, walking ? fp : cam)
    dirty = false
  }
  requestAnimationFrame(frame)
}
$('#back').onclick = leave
addEventListener('pagehide', () => {
  if (!atTitle) save()
})
document.addEventListener('visibilitychange', () => {
  if (!atTitle && document.hidden) save()
})
titleScreen()
frame(0)

$('#use').onclick = interact
$('#pause').onclick = pause
