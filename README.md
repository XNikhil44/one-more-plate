# One More Plate

A short, first-person horror game set in Kairi Bend, Uttarakhand, on a wet July night in 2008. You are Kabir. Your grandmother's house has been sold and you have one night to pack it up. The last taxi has just driven away. Someone is waiting for a second helping.

**Play** — On GitHub, open [the playable build](dist/One-More-Plate.html), click **Download raw file**, then open the downloaded HTML in desktop Chrome or Edge with hardware acceleration and WebGL 2 enabled. No server or internet connection is needed. The first click starts the audio. Contains sudden sounds, brief lighting changes, bereavement and a pursuit sequence.

## Behind the glass · v0.13

Listen for shoes on gravel. Watch the edges of the gate. Inside, keep your eyes on the same pane as you crouch.

| Practice from the title screen | What to try |
| --- | --- |
| **F3** or `#gate` | Look at the mask, shine the torch with **F**, or walk closer. Watch the opposite post after the footsteps die away. |
| **F4** or `#window` | Leave the torch off. Hold **C** as the beam crosses the room. Lean with **Z** or **X** to look past the woodwork. |

These previews leave your checkpoint alone. Use **P** and choose **Title screen** to return. **F2** shows frame time and FPS on your own machine.

![One face and a hand appear just inside the gatepost](docs/screenshots/gate-peek.jpg)
![The masked visitor watches through the wet glass](docs/screenshots/window-peek.jpg)

- One articulated visitor leans out, braces a hand and shifts his gaze. You can interrupt the peek by looking at him. The upstairs recording has its own timing.
- The dining room window has a recessed opening. The frame, glass, visitor and valley occupy different depths. Listen for the footsteps to stop before the light sweeps past.
- At the table the stencil marks each filled ring and the next empty spot. Used offerings leave the menu. **Read notes** returns to the plate when you close the journal. [See the last placement (spoiler)](docs/screenshots/plate-rings.jpg).

### Rendering checks

Three consecutive frames were sampled after a warm-up render in Chromium with software WebGL, Auto graphics at 384 × 216, shadows on. Both builds used the same poses and simulated 60 Hz input. The counters measure rendering work. Hardware FPS will vary.

| View | Draw calls in v0.12 | Draw calls in v0.13 | Triangles in v0.12 | Triangles in v0.13 |
| --- | ---: | ---: | ---: | ---: |
| Return to No. 6, looking at the gate | 63 | 25 | 29,204 | 25,292 |
| Wardrobe objective, looking into the moving beam | 44, 21, 21 | 24, 24, 24 | 50,762, 18,904, 18,904 | 19,176, 19,176, 19,176 |

The 3D visitor costs three more draws than the flat image on a quiet window frame. The moving beam now uses one wide shadow map until a caster changes. Large static meshes skip off-camera sections without splitting them into more draws. Shadow passes still include off-camera casters.

## Door 14 · v0.12

Choose **Start the night** to play from Lower Road. Watch the window above the shutter, then answer it with **E**. On the stairs, stop for a moment and listen. At the green door, **E** opens it and takes you through in one motion.

![The iron gate and the lights of No. 6 appear through Door 14](docs/screenshots/door-14.jpg)

- Lower Road uses the same acceleration model as the house. Short collision steps keep sprints from skipping through narrow obstacles.
- The shop, street and stairwell render separately. Conversations retain their paused background. The security monitor refreshes at up to 24 frames per second while the game continues to check inputs, cues and exposure time on every tick.
- **F2** reports the game loop rate. Use **P** for graphics options. Existing story saves and the F6, F7 and F8 practice shortcuts still work.

### Rendering measurements

The table compares triangles submitted for one frame at matching camera positions in Chromium with software WebGL, using the Auto setting. Figures come from Three.js renderer counters at 240 × 135. Actual frame rate depends on hardware and scene. The new doorway briefly draws both scenes while it opens.

| Camera | v0.11 | v0.12 |
| --- | ---: | ---: |
| Lower Road entrance | 39,836 | 27,146 |
| Store counter | 39,510 | 9,930 |
| Stair landing | 33,156 | 8,324 |
| Hall | 41,678 | 35,162 |
| Kitchen | 35,892 | 31,158 |
| Bedroom | 27,032 | 22,622 |
| Iron gate | 29,152 | 25,054 |
| Cellar | 7,394 | 7,394 |

The entrance uses 35 draw calls, up from 32 with the original single batch. The counter uses 10, down from 21. The new groups allow the renderer to skip unseen areas.

## Kundi · Lower Road · v0.11

Choose **Start the night** for the new route. Continue resumes your saved chapter. The family house, upstairs surveillance desk, Night Kitchen ritual and escape are still part of the same night.

![Walking from the taxi rank towards Bend Stores](docs/screenshots/lower-road.jpg)

- Walk with **WASD**. Turn with the mouse, drag the view, or use arrow keys. Press **E** near the counter. Click a reply or use **1** and **2**.
- Check **M** for the drawing. Outside, **Q** takes a sip. Watch the window above the shutter. **H** gives a hint, including an alternative to reading the flashes.
- Inside the gate, **M** goes back to messages and **Q** zooms. **P** pauses and opens graphics, sound and movement settings.
- During the rescue, the kitchen triggers a childhood memory. Listen before you let go. There’s no timer in the memory.

![Talking to Iqbal](docs/screenshots/iqbal.jpg)

![The signal above Block B](docs/screenshots/santra.jpg)

[Read Lower Road in Hinglish](docs/kundi/LOWER-ROAD.md), the [20-scene director’s draft](docs/kundi/README.md) or the [research and direction notes](docs/kundi/DIRECTION.md). All three reveal the ending. The playable adaptation has a different opening and a shorter rescue than the longer script. The 24–28 minute estimate is a script target. No timed first-play study has been run for this build.

## Three pushes · v0.10

Choose **Try the hunt** or press **F6** on the title screen. You can also open the game with `#hunt`. The search starts in the bedroom and leaves your story checkpoint alone.

- Walk towards the bedroom door and press **E** to shut it. Stay close, face it and hold **Space**. When the handle moves, keep both palms on the door through three pushes. Wait for the visitor to let go before you move.
- You can hold him off once during the search and once during the rescue. Releasing early during a push lets him force the door. A successful defence buys a few seconds to change hiding places.
- Hold **R** to focus on footsteps. The caption gives you a room, approximate distance and direction relative to where you are looking. Try throwing a coin with **G** and turning to follow him by ear.
- Open **P** to adjust mouse sensitivity or reduce camera motion. **F2** shows frame rate, frame time, internal resolution and graphics preset during play. Your control preferences are saved locally when browser storage is available.

Auto now adjusts resolution during CCTV playback too. The game reuses static shadows, groups panels that share a texture, animates rain on the GPU and uses simpler meshes for the distant figures at the gate. The visitor reuses a grid of walkable floor space while doors respond to live movement.

## The last camera · v0.9

**Press F7 on the title screen** to start on the upstairs landing. The same practice scene opens with `#watch`. The practice ends when you put away the tickets, and leaves your story save alone.

- On the landing, face the green screen on the writing desk. Press **E**, then use **1**, **2**, **3** to watch the cameras. Give each picture a moment to clear. If you leave early, the channels you finished stay checked.
- Listen after you leave the desk. There is room to crouch behind the wooden railing with **C**. The torch can give you away.
- In the full story, watch the dining room curtains when the handle stops rattling. Outside, keep an eye on the gate when you turn back from searching the garden.
- The telephone patch panel is now on the same desk as the monitor. The hall table still holds the last box.

The house skips hidden furniture behind closed doors and reuses light slots between floors. Auto adjusts resolution more slowly when raising quality. The moving torch casts shadows on High. Movement uses time-based acceleration and braking, with less camera roll.

## Hazri · v0.8

There is one ending. The last part of the night is a rescue. Earlier decisions change the evidence you find and what you must do before you can reach your brother.

**Try the finale** or **F8** starts at the open cellar ledger with Kabir’s signature on the receipt. This is a playable practice chapter. Your story checkpoint stays untouched through capture, retries and success. The old `#endings` link and the new `#finale` link both open practice.

- Hold the right mouse button over an interior door and drag down to open it or up to close. Release at any angle. Move gently to keep it quiet. **E** still works.
- Lean around corners with **Z** and **X**. Hold **C** to crouch. During the rescue, hold **R** to locate footsteps and use **G** to throw a coin.
- Examine the evidence by dragging and rubbing the brass or use the on-screen buttons. If you get stuck in the house, press **H**.
- At the gate stay on the lock while Neel helps you. One last action waits at the hospital.

## Do Chammach

At dawn Ma slides a glass of tea towards an empty bench. Seven hours earlier, only one person was supposed to be home for dinner.

![Ward 3 at dawn](docs/screenshots/ward.png)

[Read the 18-scene Hinglish screenplay](SCREENPLAY.md) or [the English story outline](STORY.md). Both reveal the ending. For the complete route choose **Start the night**. This replaces the current checkpoint.

- The choice you make at the drawer beside the sink changes a clue in the cold store. Watch what happens when you wash up.
- Upstairs, the washroom points to Ma’s bedside drawer. Decide how closely to look before you take the page to the landing.
- After the search, head to the basement. Aim at individual utensils and press **E** once for each tap. The subtitles show your progress. **H** gives an additional hint near the shelf.
- The two spoons from dinner belong together. Listen for the cook before going back to the kitchen.

## Upstairs at No. 6

Press **E** to open the front door and walk through with **W**. The view and movement carry through the doorway. You can step back onto the porch until you bolt the door. Turn around once you are inside and use E to secure it. Hold **C** when opening doors for a slower, quieter swing. If a door stops against you, give it room.

![The two-storey house in the rain](docs/screenshots/monsoon.png)

After dinner, turn off the tap in the kitchen. The stairs are to the left of the dining room window as you face it. Follow the sound to the washroom. Check the upstairs bedroom and the landing desk before heading back down. Press H for directions. Older checkpoints at the hunt or later skip this part of the night.

## The Second Sitting

The unplugged radio has one more broadcast. Follow it back out into the rain, investigate three hiding places in any order, evade a scanning light, reconnect the house exchange and perform a counter-ritual at the table. Your signature determines whether you need to wash off the debt. The target is about 20 minutes on a first visit. Actual time varies with exploration and puzzles. Press P for elapsed playtime, including reading time. The clock stops while paused or in a hidden tab.

![Looking through the open door from the porch](docs/screenshots/porch.png)

![Looking down the stairs from the landing](docs/screenshots/landing.png)

<details>
<summary>See the new rooms · contains a puzzle clue</summary>

![Upstairs bedroom](docs/screenshots/upstairs.png)

![A message on the washroom mirror](docs/screenshots/washroom.png)

</details>

<details>
<summary>Ritual screenshot · contains a puzzle spoiler</summary>

![The completed offering at the candlelit table](docs/screenshots/ritual.png)

</details>

## The search

Select **Try the hunt** on the title screen to practise the encounter without writing to your story save. The search starts in the bedroom. Listen for shoes on the boards, then try either route.

- **Hide.** Break the visitor’s line of sight before you enter the wardrobe. If he sees you climb inside at close range, he can catch you.
- **Stay mobile.** Use the two coins from the tin to draw him away. He can hear a coin land even through a closed door. Sneak around the furniture and stay out of sight until the phone rings and he leaves.

Bedroom and kitchen doors swing toward the dining room. Step back if you block the swing. Holding C makes the door move more quietly. The visitor can open it himself. Rugs muffle footsteps. Light, distance and cover affect whether he spots you.

### The night at No. 6

Tune in for the last over of the cricket match. Watch the rain with Ma on the other end of a text conversation. Carry dinner to the table and wash up. By the time you can hear somebody eating, you should be standing at the sink.

The night includes three listening scenes, a tapping game through the kitchen hatch, three CCTV feeds and a masked visitor who searches the house. The last chase begins in the kitchen once you free Neel. [Read the full story](STORY.md) for spoilers.

Use headphones for the footsteps. Listen for a heavy shuffle after each heel strike. Try turning away from a sound and back again to locate it. Sprinting can give you away. The torch makes you easier to see.

## Earlier screenshots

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
| F2 | Toggle the performance display |
| F6 | Practise the hunt from the title screen |
| F7 | Practise the upstairs CCTV encounter from the title screen |
| F8 | Try the finale from the title screen |
| Z / X | Lean to either side |
| Right mouse drag | Open or close an interior door partway |
| E | Interact with the item under the centre dot |
| Hold R | Listen at the front door, hatch or window when prompted. Track footsteps during the search and rescue. |
| Hold E | Wash the receipt, lift the grate or turn the key |
| Hold C | Crouch, sneak and operate a room door quietly with E |
| G | During a search or rescue, toss a coin in the direction you are facing. You have two. |
| M | Read messages from Ma |
| J | During the ritual chapter, check the clues and inscriptions you have collected |
| H | Ask for a direction to the current objective |
| F | Toggle torch |
| P | Pause, adjust controls or resume |
| 0–9 | Enter digits when inspecting a lock |
| 1–3 / arrows | Switch CCTV feeds. Press E to return. |
| Hold Space | Brace a closed room door or quiet your breathing in the wardrobe. |
| Hold Q | Zoom in to inspect the scene. |

Look down to interact with a tabletop. The wardrobe encounter has an immediate retry. The game saves your progress upstairs as you find clues. Checkpoints cover arrival, dinner, the investigation, the wardrobe encounter, the rescue, the getaway and the hospital. Version 0.10 reuses the earlier slot. Old ending selections resume at the ledger. Old saves without a spoon choice default to the straight spoon. Try the hunt leaves that slot alone. Continue restores the last checkpoint in the same browser if local storage is available. The jar, completed rhythm and each candle save separately. Leaving the cellar or reloading during the six taps resets that rhythm. Starting a new night or finishing the main story clears that slot.

## Graphics

Auto adapts to slow frames, uses a local dusk sky and retains wet highlights and ripples. High adds the live planar reflection and doubles the outdoor shadow map width from 1024 to 2048. Low caps rendering at 800 pixels wide and drops reflections and shadow maps. High caps the internal width at 1920 pixels and adds half-resolution ambient occlusion, shallow ground mist with light shafts, and a subtle colour grade. The lighting effects pause at the open doorway so they cannot outline the join between the two rooms. The opening itself uses the same depth buffer on both sides.

High optionally streams [Belfast Sunset Pure Sky, Poly Haven](https://polyhaven.com/a/belfast_sunset_puresky) (CC0) for the sky and reflections. A built-in gradient and environment map keep the game playable offline. The rain, reflections on the road and spray from the taxi tyres adapt the lighting to Kairi Bend.

### Rendering comparison

These are single-frame WebGL submission counts for matching camera positions in Auto at 384 × 216 in Chromium using software WebGL. They include secondary renders and shadow updates in the sampled frame. Counts can change with the camera and shadow cache. These measurements describe rendering work, not frame rate.

| View | Draw calls 0.6 → 0.7 | Triangles 0.6 → 0.7 |
| --- | ---: | ---: |
| Dining room | 133 → 112 | 117,626 → 97,338 |
| Upstairs bedroom | 57 → 19 | 56,744 → 11,990 |
| Porch, opening the door | 155 → 118 | 214,418 → 116,148 |
| Yard, looking towards the gate | 88 → 40 | 107,706 → 36,072 |

The cost of the additional cellar props is excluded from this comparison. The upstairs rooms and lower floor can now be hidden independently. The stairs stay visible from below. Looking away from the open entrance skips the second scene when the entire doorway leaves the camera view.

## Build and test

Use Node.js 22 or newer. From the source directory run

```sh
npm ci
npm test
npm run build
```

Open the generated HTML in dist. The three audio files in assets are embedded at build time. Only the optional High-mode sky needs a network connection. The build embeds the Three.js license. The npm tests check passageways, collision clearance, visitor navigation, ritual order, breathing and story data.

## Repository contents

- `src/main.js` handles movement, interaction, encounter timing, UI and progression.
- `src/stealth.js` handles swing clearance, sight, sound transmission, hearing range and leg poses.
- `src/chapters.js` holds the listening scenes, extra objectives, sound direction and pursuit helpers.
- `src/visitor.js` builds and animates the visitor. `src/held.js` renders hands and carried props.
- `src/batch.js` combines geometry that shares lighting and movement.
- `src/locations.js` builds the lane, courtyard, taxi, cameras’ surroundings and cellar.
- `src/night.js` defines the witness marks, ritual, movement boundaries and pursuit route search.
- `src/stalker.js` controls the gate and window encounters, the plaster mask, hand placement and gaze.
- `src/house.js` constructs the rooms, furnishings, visitor, weather and light sources.
- `src/surfaces.js` draws the wallpaper, wood, rug, sky and framed landscapes.
- `src/dawn.js` builds the hospital shot. `src/sitting.js` contains the dinner clue and the rhythm. `src/hazri.js` handles the rescue rules and recovery of older saves. `src/evidence.js` controls the school tag.
- `src/story.js` holds the objectives, texts, the epilogue and collision bounds.
- `src/rites.js` contains relay clues, offerings, the sweeping beam test and music cues.
- `src/upper.js` builds the upper storey. `src/storey.js` defines its walking surfaces, room boundaries and clues.
- `src/lighting.js` handles surface roughness, sky lighting, taxi finishes and contact shadows. `src/film.js` handles High-mode post-processing.
- `src/threshold.js` renders the view through the open door from the player’s eye. `src/monsoon.js` handles the wet path, reflected light and splashes.
- `src/score.js` fades between three movements of an original score, filters rain indoors and plays the scare impact. The audio in `assets/` was generated for this game with Sound. `src/sound.js` synthesizes spatial footsteps, phone, hinges and other details with Web Audio.
- `STORY.md` contains the full treatment and spoilers.

This is a desktop browser prototype with stylised 3D characters. Muffled sounds accompany subtitled dialogue. The visitor follows a patrol, investigates sounds, then looks for the last place he saw you. His search and the final chase are separate sequences. The hospital uses a staged 3D shot, a short serving animation and text. Some scenes in the screenplay are condensed into messages or narration. Decorative furniture and most cabinets remain static. Mobile controls are not included.
