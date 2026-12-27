# One More Plate

A short, first-person horror game set in Kairi Bend, Uttarakhand, on a wet July night in 2008. You are Kabir. Your grandmother's house has been sold and you have one night to pack it up. The last taxi has just driven away. Someone is waiting for a second helping.

**Play** — On GitHub, open [the playable build](dist/One-More-Plate.html), click **Download raw file**, then open the downloaded HTML in desktop Chrome or Edge with hardware acceleration and WebGL 2 enabled. No server or internet connection is needed. The first click starts the audio. Contains sudden sounds, brief lighting changes, bereavement and a pursuit sequence.

## The second sitting · v0.3

Tune in for the last over of the cricket match. Watch the rain with Ma on the other end of a text conversation. Carry dinner to the table and wash up. By the time you can hear somebody eating, you should be standing at the sink.

The new chapter includes two listening scenes, a tapping game through the kitchen hatch, three CCTV feeds and a masked visitor who searches the house. Each of the three decisions leads to a playable escape. [Read the full story](STORY.md) for spoilers.

Use headphones for the footsteps. Listen for a heavy shuffle after each heel strike. Try turning away from a sound and back again to locate it. Sprinting can give you away. The torch makes you easier to see.

## Gameplay preview

![The first playable scene, looking up the path to No. 6 in the rain](docs/screenshots/arrival.png)

<details>
<summary>Earlier build · the gate through the security camera</summary>

![Three visitors at the gate on camera one](docs/screenshots/gate-camera.png)

</details>

## Controls

| Input | Action |
| --- | --- |
| WASD / Shift | Walk / hurry |
| Mouse / arrow keys | Look around. Drag with the left button if the pointer is free. |
| E | Interact with the item under the centre dot |
| Hold R | Listen at the front door or kitchen hatch when prompted |
| Hold E | Turn the sticking gate key during the escape |
| M | Read messages from Ma |
| H | Ask for a direction to the current objective |
| F | Toggle torch |
| P | Pause or resume |
| 0–9 | Enter digits when inspecting a lock |
| 1–3 / arrows | Switch CCTV feeds. Press E to return. |
| Hold Space | Quiet your breathing when the visitor approaches the wardrobe. |
| Hold Q | Zoom in to inspect the scene. |

Look down to interact with a tabletop. The wardrobe encounter has an immediate retry. The final decision happens in the world. Checkpoints cover arrival, dinner, the investigation, the wardrobe encounter, the final choice and the getaway. This version uses a fresh save slot. Earlier saves stay separate. Continue restores the last checkpoint in the same browser if local storage is available. The candle puzzle restarts when reloading a checkpoint. Starting a new night or finishing an ending clears that slot.

## Graphics

Auto adjusts the internal resolution while you play. Select Low or High from the title or pause menu for a fixed resolution cap. In matched 832 × 468 browser views, batching and reduced geometry changed the kitchen from 38 to 22 draw calls and the yard from 66 to 24. These counts describe render work. Frame rate depends on your hardware and browser.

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
- `src/chapters.js` holds the listening scenes, extra objectives, sound direction and pursuit helpers.
- `src/visitor.js` builds and animates the visitor. `src/held.js` renders hands and carried props.
- `src/batch.js` combines geometry that shares lighting and movement.
- `src/locations.js` builds the lane, courtyard, taxi, cameras’ surroundings and cellar.
- `src/night.js` defines the witness marks, ritual, movement boundaries and pursuit route search.
- `src/house.js` constructs the rooms, furnishings, visitor, weather and light sources.
- `src/surfaces.js` draws the wallpaper, wood, rug, sky and framed landscapes.
- `src/story.js` holds the objectives, texts, endings and collision bounds.
- `src/sound.js` synthesizes rain, phone, impacts and footsteps with Web Audio.
- `STORY.md` contains the full treatment and spoilers.

This is a desktop browser prototype with stylised 3D characters. Muffled sounds accompany subtitled dialogue. The visitor searches likely places, investigates running and follows the last place he saw or heard you. The hospital and ending scenes are told through text. Mobile controls are not included.
