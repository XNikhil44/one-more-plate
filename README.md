# One More Plate

A short, first-person horror game set in Kairi Bend, Uttarakhand, on a wet July night in 2008. You are Kabir. Your grandmother's house has been sold and you have one night to pack it up. Start with dinner.

**Play** — On GitHub, open [the playable build](dist/One-More-Plate.html), click **Download raw file**, then open the downloaded HTML in desktop Chrome or Edge with hardware acceleration and WebGL 2 enabled. No server or internet connection is needed. The first click starts the audio. Contains sudden sounds, brief lighting changes, bereavement and a pursuit sequence.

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

Look down to interact with a tabletop. The wardrobe encounter has an immediate retry. The final decision happens in the world. Restarting clears the session.

## Build and test

Use Node.js 22 or newer. From the source directory run

```sh
npm ci
npm test
npm run build
```

Open the generated HTML in dist. No CDN, downloaded models, external fonts, telemetry or audio files are used. The build embeds the Three.js license. The npm tests check passageways, collision clearance and story data.

## Repository contents

- `src/main.js` handles movement, interaction, encounter timing, UI and progression.
- `src/house.js` constructs the rooms, furnishings, visitor, weather and light sources.
- `src/surfaces.js` draws the wallpaper, wood, rug, sky and framed landscapes.
- `src/story.js` holds the objectives, texts, endings and collision bounds.
- `src/sound.js` synthesizes rain, phone, impacts and footsteps with Web Audio.
- `STORY.md` contains the full treatment and spoilers.

This is a desktop prototype. Dialogue uses subtitles. The intruder follows a scripted route. The exteriors and hospital are described in text. There is no persistent save or mobile control scheme.
