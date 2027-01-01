# Dogfight at Larkfield

Tiny model fighter planes dogfight through a family house. It runs in the
browser with no build step and no server.

**[Play it in your browser](https://ysherwani.com/dogfight-at-larkfield/)** or
[put your own house in it](#put-your-own-house-in-it).

![The title screen](docs/title.jpg)

- A furnished four-floor house with a cellar, a garage, an attic, a backyard
  with a pool, and a front yard
- 15 missions, eight for the Allies and seven for the Axis, plus an endless skirmish
- Ornaments to smash, windows to fly through, doors to shoot open, tanks in the
  kitchen, U-boats in the bathtub and a Zeppelin over the road
- Keyboard, mouse and touch controls

| | |
|---|---|
| ![The living room](docs/living-room.jpg) | ![The dining room](docs/dining-room.jpg) |

## Play

The quickest way is [ysherwani.com/dogfight-at-larkfield](https://ysherwani.com/dogfight-at-larkfield/).

To run your own copy, download or clone this repository and open `index.html` in a
browser with WebGL.
To host it, put the folder on any static web host, such as GitHub Pages.

## Controls

These are the original keys. WASD and mouse controls are in the Controls box,
along with difficulty, sensitivity and picture quality.

| Action | Key |
|---|---|
| Climb, dive, bank | Arrow keys |
| Faster, slower | D, C |
| Guns | Space |
| Second weapon | Z |
| Next second weapon | X, or 1 to 8 to pick |
| Camera: chase, cockpit, bomb | V or F1 |
| Look behind | Left Shift |
| Pause and mission info | Esc, P or Tab |
| Sound | M |

On a phone or tablet, touch controls appear on the screen.

## The code

| File | What it holds |
|---|---|
| `index.html` | The page, its screens and styles |
| `game.js` | Flight, weapons, enemies, missions, sound and menus |
| `world.js` | Doors, windows, the yards, collisions and route finding |
| `models.js` | Planes, tanks, ships, bases and pickups |
| `look.js` | Surfaces and shading |
| `house.js` | The house, packed. Generated, so change `tools/` instead |
| `three.min.js` | three.js r160 |

## Put your own house in it

You need [Node.js](https://nodejs.org), a tape measure and some patience. You can
do it by hand, or film your rooms and have an AI assistant such as Claude do most
of the typing.

> **Think before you share it.** Your version will contain your real floor plan.
> Keep the repository private unless you are happy for strangers to see it.

### 1. Measure and film

- Walk slowly through every room with your phone. Catch each door, window and
  staircase.
- Measure a few walls, the ceiling heights, and the widths of the doors and
  windows. All lengths in the code are in feet.
- Sketch each floor on squared paper with the backyard at the top. `x` runs left to
  right, `y` runs from the backyard (0) down to the road, and `z` is height. The back left corner of the house
  is `x = 0, y = 0`.

### 2. Draw the walls, doors and windows

Everything structural is in `tools/plan.js`. A floor has a height for its floor and
its ceiling, and a list of rooms. Here is a complete small house:

```js
const floors = [
  { id: 'ground', level: 9, ceiling: 18.4, rooms: [
    R('living', 'Living Room', [0, 0, 20, 16]), // left, back, right, front
    R('kitchen', 'Kitchen', [20, 0, 36, 16]),
    R('hall', 'Hall', [0, 16, 36, 28])] }
];
const openings = [
  // floor, kind, axis, where the wall stands, from, to, height
  O('ground', 'arch', 'y', 20, 5, 10, 7.8),
  O('ground', 'door', 'x', 16, 8, 11.2, 7.2, { id: 'living_door', hinge: 'from', into: [0, -1] }),
  O('ground', 'door', 'x', 16, 26, 29.2, 7.2, { id: 'kitchen_door', hinge: 'from', into: [0, -1] }),
  O('ground', 'door', 'x', 28, 18.9, 22.3, 7.3, { id: 'front', hinge: 'from', into: [0, -1], look: 'lights', out: true }),
  O('ground', 'window', 'x', 0, 4, 12, 7.6, { lo: 2.4 }),
  O('ground', 'window', 'y', 36, 4, 10, 7.6, { lo: 2.4 })
];
```

- **Rooms.** Rooms that touch share a wall. A room that isn't a rectangle takes a
  list of corners instead: `[[0, 0], [12, 0], [12, 8], [6, 8], [6, 14], [0, 14]]`.
  Walls must run along `x` or `y`, so there are no slanted or curved ones.
- **Openings.** An `'x'` wall runs left to right and stands at a `y` position. A
  `'y'` wall runs back to front and stands at an `x` position. The kinds are
  `door`, `arch`, `window` and `roller` (a garage door).
- **Doors.** `hinge` is the end the hinges are on, `'from'` or `'to'`. `into` is the
  way the door swings: `[0, -1]` is towards the backyard and `[1, 0]` is to the
  right. Outside doors need `out: true`.
- **Windows.** `lo` is the height of the sill above the floor.
- **Size.** The house can be up to 48 feet wide, 33 deep and 42 high. For a bigger
  one, raise `NX`, `NY` and `NZ` in `tools/build.js`. They count steps of a quarter
  of a foot. Past 52 feet, lower the `1200` there and in the code that reads it.
- **Ground level.** The lawn is at 8.4, so keep the main floor at about 9.

It saves work to keep the room ids that are already there, such as `living` and
`kitchen`, and change only the names. The missions find rooms by id.

### 3. Paint and furnish the rooms

- **Walls and floors.** Each room id needs an entry in `STYLE` in `tools/shell.js`:
  wallpaper, tiles or panels, the floor, the ceiling and the trim. Copy the entry of
  a similar room.
- **Furniture.** `tools/rooms.js` says what stands where. For example, this puts a
  blue sofa 6.2 feet wide against the left wall of the living room above:

  ```js
  at(0.2, 8, 9, 3, () => F.sofa(6.2, 0x3a6ea5));
  ```

  The numbers are `x`, `y`, the height of the floor, and the way it faces: 0 the
  road, 1 left, 2 the backyard, 3 right. The point is the middle of the back of the
  piece. Walls are 0.2 feet thick on each side, hence 0.2 and not 0.
- **New pieces.** All the furniture is in `tools/furn.js`. Write your own there from
  boxes, rods and padded blocks.
- **Lamps.** Give every room a `pendant`, `globeLamp` or other lamp, as they light it.

Furniture does not follow the walls. If you move a wall, move what stood against it.

### 4. Build it and fly around

```sh
sh tools/make.sh
```

Then reload `index.html`. Compare the game with your videos, room by room, and fix
what is off. If the page stays on the loading screen, the browser's console says why.
The usual reason is that the code still asks for a room you removed.

### 5. Fix what was made for this house

If you keep the outline of the house, its stairs and its room ids, you can skip most of
this. If not, these parts assume the original layout:

| Where | What to change |
|---|---|
| `tools/shell.js`, from `// the flat roof` to the last `return` | The roofs, the attic and the three staircases. Remove what you don't have, and take `rail` and `post` out of the `return` if they are gone. The stairs are placed by `stairs` and `wells` in `tools/plan.js` and climb towards the backyard |
| `tools/shell.js`, the `skin(...)` calls just above that | The outside walls, one call for each side: axis, position, direction, from, to, bottom, top, `'brick'` or `'render'` |
| `tools/rooms.js`, `tub` on the last lines | Where the bath water is, for the U-boats. Without a bath, return `{ tub: null }` and remove the mission that uses it |
| `world.js`, `[22, 25, 14]` and `V3(22, 25, 14)` | A point in open air inside the house: `x`, `y`, height. Planes can only fly to places they can reach from here |
| `world.js`, `outside('backyard'` and the two after it | The edges of the yards and the space over the roof |
| `world.js`, from `// ---------- outside` | The lawn, chimney, porch, pool, cellar steps, fence and road. `FX0`, `FX1`, `FY0` and `FY1` are the edges of the house |
| `game.js`, `const MISSIONS` | The missions. Each room in quotes, such as `'kids'`, is a room id. Change the briefings to match |
| `game.js`, every `W.byId.` and `'landing'` | Rooms used outside the missions, such as the one behind the title screen |

Start small: get the house to load with one or two missions, then add the rest.

### Or hand it to an AI assistant

Give it this repository and your videos, photos or sketch, and start with something like:

> This is a game set in an invented house. Replace the house with mine, using the
> videos and measurements I've given you. Follow "Put your own house in it" in the
> README. First write `tools/plan.js` and show me a floor plan of each level so I can
> check the doors, windows and stairs. Then do the walls, the furniture and the
> outside, run `sh tools/make.sh`, and compare each room with my videos. Last, change
> the missions to fit my rooms, and check that each one starts and can be finished.
> Ask me about anything the videos don't show.

Check the plan yourself before it goes further. Door and wall positions are the
easiest things to get wrong.

## About

The house is invented. The game is a tribute to *Airfix Dogfighter* (2000). It is
not affiliated with or endorsed by Airfix or the makers of that game, and contains
none of its code, artwork, sound or text.

## License

[MIT](LICENSE). three.js has its own copyright notice: see [THIRD-PARTY.md](THIRD-PARTY.md).
