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

All you need is to film your house on your phone and give the videos to Claude.
It does the modeling.

1. **Film your house.** Walk slowly through every room. Catch each door, window and
   staircase.
2. **Give Claude the videos and this repository**, and ask:

   > Replace the house in this game with mine, using my videos. Follow
   > `docs/modeling-a-house.md`. Show me a floor plan of each level before you build
   > it, and ask me about anything the videos don't show.

3. **Fly around and say what's off.** Claude fixes it, and you go again until it feels
   like your house.

Your version will contain your real floor plan, so keep it private unless you are
happy for strangers to see it.

To do it by hand, or to see what Claude will change, read
[docs/modeling-a-house.md](docs/modeling-a-house.md).

## About

The house is invented. The game is a tribute to *Airfix Dogfighter* (2000). It is
not affiliated with or endorsed by Airfix or the makers of that game, and contains
none of its code, artwork, sound or text.

## License

[MIT](LICENSE). three.js has its own copyright notice: see [THIRD-PARTY.md](THIRD-PARTY.md).
