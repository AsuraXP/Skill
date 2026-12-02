# Two Minutes, Then You Can Quit — 60-second character film

Requested deliverable: a new one-minute film that uses the skill's character rig, with fresh script and acting. Constraint from the brief: **no charts, graphs, maps, plots or data diagrams** — the film is carried entirely by the character.

Narration language: English (US). Voice: Edge TTS `en-US-BrianMultilingualNeural` ("brian"), synthesized on the render runner.

## Script and beat timing

| Beat | Frames | Time | Narration | What Maya does |
| --- | --- | --- | --- | --- |
| `deal_night` | 300 | 0:00–0:10 | "Maya has a thing to do. She has had it for eleven days now. So she makes a deal with herself." | Sits at her night desk, phone glow on her face, a fat pile of untouched paper beside a cold mug. Deadpan, then panic, then resolve. |
| `two_minutes` | 375 | 0:10–0:22.5 | "Two minutes. Not to finish it. Not to do it well. Just to start. And she's allowed to quit when the timer rings." | Lifts a small coral cube timer, twists the dial, holds it up. A shrug closes the deal. |
| `first_minute` | 420 | 0:22.5–0:36.5 | "The first minute is ugly. The second one is worse. Then the timer rings... and she doesn't stop." | Close on her hands: notebook open, pen scratching one stubborn line. Panic, settle, ring, keep going. |
| `hard_part` | 330 | 0:36.5–0:47.5 | "Because starting was the hard part. The task was never the monster. The waiting was." | Shoves the phone across the desk and keeps writing, smiling; camera pulls back to the room. |
| `give_two` | 375 | 0:47.5–1:00 | "Give it two minutes. That's the whole deal. Then you can quit — and honestly, you probably won't." | Turns to camera, holds up two fingers, then shrugs. |

Total: 1800 frames = 60.0 s at 30 fps, 1920×1080, H.264/AAC.

## Character

Maya — an illustrator and night owl, built on `UniversalCharacter` with bespoke slots:

- `customTorso`: open fern cardigan over a cream tee, ribbed hem, three buttons, enamel star pin.
- `customHeadgear`: coral over-ear headphones with an ink band over her low bun.
- Base identity: round glasses, warm skin tone, low bun, ink outline.
- `customHandProp` changes per beat: phone → cube timer → notebook and pen → two fingers.

A production character sheet is rendered from the `CharacterSheet` composition into `deliverables/character_sheet.png` on every build. It is a working reference, not part of the film.

## Visual rule: character only

- No charts, graphs, plots, maps, schematics, timelines, dashboards or numeric overlays anywhere in the film.
- Sets are limited to an implied room: night wall, window, pendant lamp, desk, mug, paper pile, pencil. Props are physical objects the character handles.
- The timer face is a physical prop with tick marks and a hand; it is not a data graphic and carries no statistics.
- Frame-driven only: camera drift, blinking, breathing, mouth shapes from the project's own `loudnessPerFrame`, prop jitter and a phone slide. No `Math.random`, timers, or CSS animation.

## Claims and rights

- Fictional narrative, not reporting: no statistics, quotations, or historical claims. The only recorded source is the user's brief.
- All artwork, wardrobe, props, beds, SFX and underscore are generated in-repo or drawn procedurally. No third-party images, fonts, or music.
- Narration is a synthetic Microsoft Edge TTS stock voice; no real person's voice or likeness is imitated. Maya is a designed fictional character.
- Captions are produced as `deliverables/subtitles.srt`. Motion is slow and non-strobing.

## Notes

- Duration headroom is deliberate: `allowPause` keeps the acting holds, while `--auto-pace` can still extend a beat if the synthesized line runs longer than planned.
- Technical QA from the build is a technical signal only; it is not editorial approval.
