# One More Plate

A short, first-person horror game set in Kairi Bend, Uttarakhand, on a wet July night in 2008. You are Kabir. Your grandmother's house has been sold and you have one night to pack it up. The last taxi has just driven away. Someone is waiting for a second helping.

**Play** — On GitHub, open [the playable build](dist/One-More-Plate.html), click **Download raw file**, then open the downloaded HTML in desktop Chrome or Edge with hardware acceleration and WebGL 2 enabled. No server or internet connection is needed. The first click starts the audio. Contains sudden sounds, brief lighting changes, bereavement and a pursuit sequence.

## The night shift update · v0.2

Start outside No. 6. The gate opens onto a wet verandah. Read the collection notice before going in, then find out why the cameras are still running. Three decisions can end the night. The story document contains spoilers.

## Gameplay preview

![The first playable scene, looking up the path to No. 6 in the rain](docs/screenshots/arrival.png)

<details>
<summary>See the same gate through the security camera later that night</summary>

![Three visitors at the gate on camera one](docs/screenshots/gate-camera.png)

</details>

## Controls

| Input | Action |
| --- | --- |
| WASD / Shift | Walk / hurry |
| Mouse / arrow keys | Look around. Drag with the left button if the pointer is free. |
| E | Interact with the item under the centre dot |
| M | Read messages from Ma |
| H | Ask for a direction to the current objective |
| F | Toggle torch |
| P | Pause or resume |
| 0–9 | Enter digits when inspecting a lock |
| 1–3 / arrows | Switch CCTV feeds. Press E to return. |
| Hold Space | Quiet your breathing when the visitor approaches the wardrobe. |
| Hold Q | Zoom in to inspect the scene. |

Look down to interact with a tabletop. The wardrobe encounter has an immediate retry. The final decision happens in the world. The game saves at the front door, after the call, before the encounter and before the final choice. Continue restores the last checkpoint in the same browser if local storage is available. The candle puzzle restarts when reloading a checkpoint. Starting a new night or finishing an ending clears that slot.

## Build and test

Use Node.js 22 or newer. From the source directory run

```sh
npm ci
npm test
npm run build
```

Open the generated HTML in dist. No CDN, downloaded models, external fonts, telemetry or audio files are used. The build embeds the Three.js license. The npm tests check passageways, collision clearance, visitor navigation, ritual order, breathing and story data.

## Repository contents

- `src/main.js` handles movement, interaction, encounter timing, UI and progression.
- `src/locations.js` builds the lane, courtyard, taxi, cameras’ surroundings and cellar.
- `src/night.js` defines the witness marks, ritual, movement boundaries and pursuit route search.
- `src/house.js` constructs the rooms, furnishings, visitor, weather and light sources.
- `src/surfaces.js` draws the wallpaper, wood, rug, sky and framed landscapes.
- `src/story.js` holds the objectives, texts, endings and collision bounds.
- `src/sound.js` synthesizes rain, phone, impacts and footsteps with Web Audio.
- `STORY.md` contains the full treatment and spoilers.

This is a desktop prototype. Dialogue uses subtitles. The visitor approaches on a set route, then pursues Kabir around obstacles. Running alerts him and the torch increases detection range. The taxi conversation, hospital and endings are told through text. Mobile controls are not included.
