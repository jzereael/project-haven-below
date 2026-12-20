# Implemented game design

## Build a shelter

Haven Below is a browser sandbox. A new project opens on undug B1 with a landing, a surface entrance and two gold markers at its threshold. Drag to excavate a rectangle or use **Dig all**. **Room** lays the chosen floor finish, perimeter sections and a doorway. On desktop, tapping a single room cell expands the plan to a 4 × 3 footprint and dragging builds immediately. On touch, tap to preview a 4 × 3 room, or hold and drag for a custom footprint. A persistent green outline, four corner handles and metre dimensions remain until Build room or Cancel. Drag any corner or tap near a corner to resize; invalid plans are red and cannot be confirmed. Pinch navigation and cancelled gestures never construct a room. Confirmation is one undoable edit; drafts are transient and are not saved. **Wall** draws individual sections or a run. **Floor** changes the finish on excavated ground. **Spawn** sets the starting position for exploration.

A basement begins at 12 × 10 metres. Five expansions can increase it to 32 × 30. Excavate 12 m² on the deepest floor to unlock the next one. Play can reach B100. Returning via the level picker preserves each floor. The surface has one main entrance, customizable as Bunker, Hillside or Manhole, a selectable finish and an inner door. The emergency hatch allows exit from below.

## Edges and objects

Walls support plaster, concrete and reinforced construction. Openings fit on existing wall sections. A single spans one metre and a double door or wide window spans two. The second segment must be a wall along the same axis. A crossing corner or another opening can block a wide edit. Narrowing restores a wall. Door frames use wood or reinforced steel. Windows offer clear and reinforced glazing. A closed door blocks movement. Windows remain solid.

The furniture catalog includes beds, seating, cabinetry, kitchen appliances, a desk, bunks, a wardrobe, bath fixtures, a piano, an aquarium, dual-monitor and 50-inch curved gaming rigs, a 65-inch console TV, a wall-mounted 85-inch TV, steel bunks, modular base/corner/upper/tall cupboards and bar counters, corners, stools and back bars. Each rig consumes 2 fictional power units per ten seconds; each TV consumes 1. Displays darken when switched off or unpowered. Mounted items snap to solid walls and are removed if their supporting wall is demolished or converted to an opening; undo restores both. Straight and corner modules snap to compatible nearby pieces and visually join along touching edges. Joins update after move, rotation, removal and load; manual corner cupboards preserve their larger footprint. Different furniture families never auto-join. Decor includes plants, rugs and bookshelves. Lights include floor, ceiling, strip, hanging and decorative fixtures. Select an item to move, rotate, recolor, switch or remove it where those operations apply. Quarter-metre placement, footprint rotation, overlap, excavated coverage and the entrance path constrain placement. Selected furniture rotates 90 degrees at its current center when possible. If blocked, the builder searches nearby exact contact positions within one metre and chooses the nearest valid fit without crossing walls. Mounted items retain wall support. Rotation and any position correction are one undoable edit; a fully blocked turn leaves the item unchanged. Decorative and overhead items have different collision rules. Undo and redo retain a bounded history for the active session. **Erase** removes one clicked item, or hold Shift and drag on desktop to preview a red rectangular selection. Release to erase all intersecting items, affected wall-mounted fixtures, painted floor finishes and the active-floor spawn marker inside the rectangle. The excavation, access geometry and other floors remain intact. Escape or cancellation discards the preview. A whole area erase creates one undo entry; empty selections create none. **Move** can be selected with M or the Move tool under Select. Pick a movable item, then click a valid destination. Existing objects retain their properties and placement constraints.

## Modular kitchen appliances

The kitchen range, microwave counter, dishwasher, island and breakfast counter share the modular kitchen snap family. Base worktops align at 0.97 m. The built-in oven is a tall cabinet, and the range hood snaps to solid wall support above compatible low furniture. The range and oven use two fictional power units; microwave and hood use one; dishwasher uses one power and one water. All five start switched off, draw only when enabled and supplied, and display their operating state. These are simulated utility loads, not cooking, dishwashing or food-production mechanics.

## Household interiors and recreation

Wall Toilet, Wall Sink, Vanity Sink, Wall Mirror and Dart Board attach to solid wall support using their own depth-based offsets. The mirror may overlap a sink or vanity vertically; floor fixtures remain subject to normal collisions. Bathroom plumbing devices default off and each uses one fictional water unit while enabled. Single Bed, Bedside Table, Dresser and Dining Chair complement the existing double Bed, Wardrobe, Desk and Table. A billiards table includes felt, six pockets, balls and a cue. Mirrors use stylized glass, and the recreation furniture is decorative at this stage; no billiards or darts minigames yet. Existing saves and original freestanding Sink are unchanged.

## Modular living room

Sectional seats, corners and chaise modules snap to adjacent compatible seating. Side arms disappear at connected straight edges and return after removal; explicit corner modules provide perpendicular backrests. Coffee and side tables, gaming and office chairs, floor-standing home theatre speakers and a game-console cabinet are placeable and recolorable. The speaker and console draw one fictional power unit each when enabled. Entertainment playback and sitting animations are not simulated.

## Services

Live simulation advances in one-second increments. The panel reports rates per ten seconds. New floors connect to shared services. Individual conduit, pipe and duct links can be disconnected. The player can prioritize water, air or lights when demand exceeds production.

| System | Implemented behavior |
| --- | --- |
| Electricity | Solar and wind output varies with weather. Geothermal produces 8 and the fictional core produces 16. Each battery buffers 12. Switched-off devices stop drawing. |
| Water | A powered pump supplies 6 water for 2 power. A cistern stores 18. A recycler recovers previous use and a purifier returns treated water to the network. |
| Air | A ventilator covers 120 m² across connected space. A scrubber needs circulation. Full coverage targets 80% quality, rising to 100% with filtration. Disconnected dug space trends toward 30%. |
| Food | Hydroponics needs 3 power and 2 water for 4 greens. Orchard needs 4 power and 3 water for 3 fruit. Full ventilation with at least 80% quality adds a rounded-up 25% floor bonus. A pantry holds 20 portions. |
| Entry | An intercom enables a chime and a visitor simulation. A powered console records the last five arrivals and exits. |

These are fictional balancing values. Shortages can interrupt production and recovering supplies can restart it. A two-rack farm with one orchard needs 7 water, so one pump cannot sustain it indefinitely. The test shelter has two pumps.

## Controls and persistence

| Activity | Desktop | Touch |
| --- | --- | --- |
| Build | V Select, M Move, X Erase, G Dig, T Room, W Wall, F Floor, R Rotate. With Erase active, Shift + drag selects an area. Esc cancels. | Tap the catalog, then tap or drag the terrain. Select → Move to reposition an item. Use Rotate where offered. |
| Camera | Wheel zooms, right-drag pans, Q and E turn. View controls center, cut walls and toggle grid or overhead view. | Pinch zooms, two fingers pan and twist rotates. View opens camera controls. |
| Explore | WASD walks, Shift runs, mouse looks, Space jumps, E interacts, B returns. | Left stick walks, swipe looks. Jump, Interact and Build are onscreen. |
| Navigation | Use stairs or operate the lift. Approach the entry or exit and interact. | Use the same world paths and Interact. |
| Menu | Escape pauses. Ctrl or Command with S opens Save Game. H hides the HUD. | Use the menu icon or Pause. |

Autosave records the current project. Manual saves are separate snapshots. **Load Game** opens a manual snapshot as a new working copy. Existing slots can be named, selected and deleted. Settings include movement speed, look sensitivity, ambience and mute. All persistence stays in the browser.
