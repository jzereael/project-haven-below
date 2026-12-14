# Haven Below art bible

## Visual reference

Use the original hosted version 8 and the furnished test shelter in `e2e/fixtures/site-v8.json` as reference. The world is a low-poly architectural diorama. The same rooms, object proportions and finishes must hold up from the overhead builder and from eye level.

The original source generates the entire model library, terrain, entrance, material palette, signage, catalog previews and ambient sounds. There are no external model or texture packs to fetch. Keep the original geometry and colors during migration.

## Palette and materials

| Role | Existing color or treatment |
| --- | --- |
| Interface | Deep green `#226352`, ink `#253f39`, warm translucent panels `#fffef6f7` |
| Structure | Pale plaster `#e5d6b9`, concrete `#a7aaa3`, reinforced `#828e90`, steel `#344744` |
| Timber and fabric | Wood `#aa7049`, oak `#d5a46d`, ivory `#f6ebce`, upholstered teal `#679d89` |
| Floor finishes | Oak `#d7a978`, Slate `#7e9290`, Stone `#c3c4b6`, Clay `#cd876b`, Moss `#8da678` |
| Glass | Clear `#95c2ce` at 0.27 opacity. Reinforced `#659ca3` at 0.47 with thicker panes and visible supports. |
| Readable details | Warm trim `#f7b64e`, gold hardware `#eca746`, practical glow `#ffea9a` |

## Modeling constraints

- Use metre-scale geometry. Keep pivots at floor height. Local X is wall length, Y is height and Z is thickness. A quarter turn exchanges X and Z for collision and drawing.
- A standard wall is 1 × 2.8 × 0.14 metres. The floor interval is 3 metres. Preserve continuous jambs, the lintel and glass framing. Opening a door removes its blocking leaf while leaving a selectable portal.
- Share unit boxes, low-sided cylinders, cones and faceted stone through `src/render/primitives.js`. Use the existing flat-shaded material cache. Keep transforms and per-item identity on the group.
- Preserve seed 7 and the order of procedural terrain calls. Terrain rocks, greenery, soil bands and exposed earth indicate depth. Builder cutaway shortens occluding sections. Exploration restores full height.
- Colors, doors, glazing, equipment switches and power state must affect both the world and inspection. Do not encode gameplay by color alone. Keep the text readouts.
- The catalog uses the same mesh builder with thumbnail mode, a 192 × 154 studio and an orthographic lens. Thumbnails omit dynamic point lights. The world keeps the nearest eight item lights visible.

Both gaming rigs use a 1.8 × 0.9 m desk, shared RGB tower and peripherals. The curved variant uses a 50-inch 32:9 faceted 1500R display. The 65-inch television uses a 1.6 × 0.55 m console; the 85-inch version mounts to contiguous solid walls. Kitchen base, corner and bar modules use 1 m widths for edge-to-edge layouts. Compatible neighbours close body/plinth gaps automatically and bars add connected returns within the existing footprint; no join geometry is serialized. Upper cupboards snap to walls and can overlap compatible low furniture. Steel bunks preserve the timber variant. Recoloring changes finishes, not screen content. Screens and RGB details respond to power.

The kitchen appliance set uses the same metre-scale 1 m cabinet modules, 0.75 m depths and 0.97 m worktop height. The extractor hood is supported by solid walls. Island and breakfast-counter variants use 1 × 1 m footprints. Stainless finishes, dark glazing, brass pulls, sage cabinetry and warm indicators follow the existing palette. Procedural kitchen meshes live in `src/render/kitchen.js` and use the shared primitive cache.

Living-room furniture uses shared procedural primitives in `src/render/living.js`: sage upholstery, timber feet, warm metallic fittings, low tables and dark electronics. Sectional modules use one-metre widths and derive visible joining details from adjacent geometry rather than stored state. Gaming and office chairs use five-spoke caster bases.

## Interface and visual review

Preserve the serif identity, Trebuchet-style controls, Lucide outline icons, subtle shadows, rounded warm panels and safe-area insets. On compact screens the lower catalog scrolls and the View dialog carries camera controls. In short landscape, the category strip moves to the left. Confirm the center of each visible control is tappable.

Review the title, a dug room with openings, the furnished shelter, lit interiors and the surface. Inspect portrait at 390 × 844, landscape at 844 × 390 and desktop at 1440 × 900. Check sight lines, door clearance, visible light states, text clipping and floor controls. Use actual gameplay captures as evidence.

## Household collection

`src/render/home.js` adds ceramic bathroom fixtures with chrome fittings, a stylized reflective-look wall mirror, a ringed dart board, a timber billiards table with felt and six pocket markers, and matching bedroom/dining furniture. Use registered metre-scale footprints and shared primitives. Actual reflection rendering and playable recreation minigames are deferred.
