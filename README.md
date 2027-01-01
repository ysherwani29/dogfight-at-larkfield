# Dogfight at Larkfield

Tiny model fighter planes dogfight through a family house. It runs in the
browser with no build step and no server.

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

Download or clone this repository and open `index.html` in a browser with WebGL.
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

To change the house, edit `tools/plan.js` (walls, doors, windows and stairs),
`tools/rooms.js` (what stands where) or `tools/furn.js` (the furniture), then run
`sh tools/make.sh`. It needs only Node.js. Lengths are in feet.

If you move walls or rename rooms, check the missions in `game.js` and the
outside of the house in `world.js`, which refer to them.

## About

The house is invented. The game is a tribute to *Airfix Dogfighter* (2000). It is
not affiliated with or endorsed by Airfix or the makers of that game, and contains
none of its code, artwork, sound or text.

## License

[MIT](LICENSE). three.js has its own copyright notice: see [THIRD-PARTY.md](THIRD-PARTY.md).
