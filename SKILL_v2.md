---
name: universal-documentary-video
description: Script-first documentary and explainer video skill built on Remotion, React Three Fiber, Piper/external TTS, procedural sound design and underscore, bespoke character design references, and automated technical QA with advisory visual metrics. Selects people, places, objects, diagrams, charts, maps, and 3D according to each beat rather than a fixed genre mix. Outputs 1920x1080 30fps H.264.
---

# Universal Documentary & Explainer Video Skill (v2.2 — Script-First & Character-Ready)

> **Self-Driving Workspace Rule:** Everything runs from this directory (containing `package.json`, `AGENTS.md`, `CLAUDE.md`, `scripts/`, `src/`, `public/`, and `examples/`). Before a new video, inspect the script-relevant references—`examples/character_design_reference/` for bespoke character craft, `examples/caesar_demo/` and `examples/voyager_demo/` for their distinct finished treatments—without treating any one as the default look or visual mix. Then run `python3 scripts/new_project.py --title "..."` to reset only working scenes and deliverables while keeping the engine and references intact.

---

## 0. First-Time Environment Check (Self-Contained Inside Working Folder)

All local Python dependencies (`./.venv/`), Node/Remotion browser (`./node_modules/`), Piper voices, VO cache, bundles, temp profiles, and shader caches (`./.cache/`) stay strictly inside this working directory so deleting the folder removes all runtime dependencies and caches cleanly with zero leftovers (outside pre-existing OS tools like `ffmpeg` / Linux Chromium libs).

If `./.venv/`, `node_modules/`, or Piper voices are not yet installed, run (or let `build_video.py` trigger automatically):

```bash
bash ./setup.sh          # Sets up ./.venv, ./node_modules, headless browser, and ./.cache/voices (ryan, lessac)
# Optional: bash ./setup.sh --all-voices   # Pre-downloads all 6 documentary voices
```

---

## 1. Script-First Visual Direction (No Default Genre or Quota)

**The script is the visual director.** Before coding, turn every spoken beat into a shot plan: what the viewer should see, why that image is the clearest/emotional way to tell this line, how it changes over time, and whether a person, place, object, action, diagram, map, data graphic, archival-style image, or 3D reveal best serves it. Do not decide in advance that this video is “a charts video,” “a character video,” or “a motion-graphics video.” Do not fill a quota of charts, characters, 3D shots, or layers. Use each only when the line earns it.

| Story need in this beat | Good visual choices (examples, not quotas) |
|---|---|
| A person’s decision, conflict, reaction, or lived experience | A bespoke, recognizable character acting in a specific place; stage a close-up or two-shot when emotion matters. Use the Jensen/Chris character reference for craft quality, then design new people for this story. |
| A mechanism, process, or invisible system | Physical object/action, a clear bespoke diagram, or a targeted 3D reveal. Keep labels attached to the world, not boxed into a slide. |
| A real quantitative claim or comparison | A legible chart, map, timeline, or split-screen **only if the script has data/spatial comparison to show**; never invent a chart-shaped beat merely to add visual activity. |
| A place, journey, event, or atmosphere | A designed environment, map, moving route, environmental action, or character within the location. |
| A key thesis, turn, or pause | A purposeful title/quote card or an image that lets the line land; cards are not filler. |

**Balance means responsiveness, not equal percentages.** Let the whole script determine the mix. A human story may be mostly character scenes; a technical explainer may use diagrams; a data investigation may need charts and maps. Within any one video, vary the visual form when the narrative changes, and avoid repeating a mode just for convenience. A recurring human whose choices drive the story should remain visually present where the script calls for them—do not replace them with an avatar icon, generic profile bust, anonymous silhouette, or unrelated chart.

Hybrid 2D/3D is an available tool, not a requirement. Use `@remotion/three` only where spatial depth adds meaning. The Voyager example is a reference for one science/space mix, **not the default visual recipe for every topic**. The character design reference is a required calibration target whenever a named or recurring character is important to the story; it demonstrates the level of bespoke identity and acting expected, not a character to reuse literally.
---

## 2. Execution Modes: Autopilot vs. Director Gates

- **Autopilot Mode (default — zero blocking prompts or pauses):**
  1. **Never pause on interactive user prompts** unless the user explicitly asks for step-by-step review or custom voice casting — default to offline Piper TTS (`ryan`, `lessac`, `joe`, `amy`, `alan`, `jenny`) and deterministic code/SVG/3D.
  2. Calibrate from the bundled references that match the task: inspect `examples/character_design_reference/` for bespoke character identity/acting when people matter; inspect `examples/caesar_demo/` for character-led historical staging; inspect `examples/voyager_demo/` for its specific science/space diagrams and 3D. These are distinct references, not a house style to apply wholesale.
  3. Fact-check claims, dates, and numbers via web search/fetch and record `sources` inside `src/audio_plan.json`.
  4. Reset `src/scenes/` and `deliverables/` cleanly via `python3 scripts/new_project.py --title "..."`.
  5. Complete the **Script-First Visual Design Contract** (Section 3) before coding. Include a beat-by-beat visual plan with `visualMode`, `framing`, `visualBrief`, `characters` (stable IDs or `[]`), `subject/action`, `emotional purpose`, and motion. Design any recurring characters before scene coding; do not decide the visual mix from the toolkit or audit rules.
  6. Author `src/audio_plan.json` with `visualMode`, `framing`, `is3D`, `speechOffsetSec`, optional per-beat `lengthScale` (0.72–2.0 when deliberate pacing needs it), `ambientBed`, `underscore`, `sfxCues`, `sources`; write bespoke scenes wired dynamically via `getBeatTiming(...)` (`src/utils/timings.ts`) + `src/MainVideo.tsx` reading beat durations from the plan.
  7. Run `python3 scripts/build_video.py MainVideo src/audio_plan.json`. Fix real build, runtime, readability, synchronization, or craft failures. Do not add arbitrary shapes, charts, parallax layers, or 3D parts just to silence a mechanical warning; if a heuristic conflicts with the planned shot, preserve the story and document why.
  8. Inspect `deliverables/storyboard_contact_sheet.png` and `deliverables/motion_strip_5fps.png` against the script/shot plan. Ask of every beat: “Does this image tell this exact line? Does the person/object read clearly? Is the visual mix following the story?” Redesign generic avatars, missing story characters, repeated chart/slide treatments, and any image that feels like filler. Only then deliver `final_video.mp4` and `subtitles.srt`.

- **Director Gates Mode (only when requested or for long multi-minute reviews):**
  - **Gate 1 — Narrative Spine & Beat Plan:** Verified facts, pacing structure, and per-beat visual concepts (location, framing, motion, 2D vs. 3D choice).
  - **Gate 2 — Style / Cast / Key Visual Proof:** Character sheet or 2–3 style frames.
  - **Gate 3 — Storyboard Contact Sheet & Motion Strip:** Rhythm, legibility, and diversity review before final delivery.

---

## 3. Pre-Production Craftsmanship Contract ("Rack Your Brain")

Answer these five design questions from scratch for **each beat** — never copy a beat order or room layout from a previous video:

1. **Crisp Spoken Script & Tight Cut Cadence:**
   - Write **short, spoken sentences** (median **6–10 words**, active voice, present tense for scenes, concrete human-scale numbers: *"Dimmer than a fridge bulb, across one light-day"*, not bloated 25-word textbook paragraphs).
   - Keep individual visual beats tight (**`2.0s–4.2s`** average cut cadence; `145–175 WPM`; never string together slow `7s+` static beats).
   - Reserve `BlackTextCard` (`isCard: true`, `>= 42f`) sparingly (`~1` per `20–30s`) only for genuine twist/anchor lines — never overuse black cards as filler.
2. **Story-Led Visual Variety (No Mechanical Quotas):**
   - Do not repeat a shot simply because it is the easiest template. Vary scale, angle, subject, and visual form when the script changes idea, place, emotion, or evidence.
   - Consecutive beats may intentionally share a composition when they form one continuous scene, reaction, or visual argument. Variety serves clarity and rhythm; it is not a checkbox.
   - Select from people acting, designed locations, objects, diagrams, maps, data visuals, archival-style compositions, and 3D as the script warrants. Charts are for meaningful data; characters are for human story, decisions, or presence—not decorative cameos.
3. **Motion with Story Intent:**
   - Choose what moves, when it moves, and when it holds based on the line and emotional beat: a character gesture, a signal path, an environmental change, a camera move, or a deliberate still reaction can all be right.
   - Do not force visible motion into every half of every shot. Avoid accidental dead frames, but let suspense, a close-up, a reveal, or a reaction breathe when the script earns a hold.
4. **Topic-Native Color & Typography:**
   - Derive a focused **3–4 color editorial palette** + one saturated hero accent (`#8FD23F`, `#38BDF8`, `#F5C43D`, `#E8A838`) + crisp `#111111` / `#090D16` `4px–4.5px` ink outlines + font hierarchy (`Barlow Condensed`, `EditorialSerif`, `TechMono`, `Caveat`, `Patrick Hand`, `Permanent Marker`).
   - Avoid overexposed `#FFFFFF` full-screen rooms (`mean luma < 205` on visual beats) so linework, glow accents, and typography stay crisp.
5. **Story-Native Opening & Finale:**
   - Open directly in motion with the subject & thesis object (`frame 0`, no logos or slow fades), and design a closing shot that echoes or pays off the opening image.

---

## 3.5 Craft Standards (Apply Selectively; Serve the Shot)

The Nvidia/Jensen benchmark demonstrates the intended level of authored character design, acting, staging, and visual finish. `examples/character_design_reference/` now packages that reference so agents can actually inspect it. Voyager and Caesar demonstrate other valid directions. **Do not copy a reference's genre balance into a new film.** A beautiful shot can be sparse, intimate, character-led, or diagrammatic; detail is not a requirement to decorate every pixel.

1. **Choose the visual subject before decoration:** Every beat should have one clear primary subject or action that expresses that line. Design the face, pose, prop, environment, composition, and motion around that subject. Avoid generic rounded caption boxes, irrelevant charts, and shapes added only to inflate detail counts.

2. **Characters are designed story assets, not avatar icons:** When a named/recurring person or human interaction is important, create a character sheet before scene coding. Specify identity cues (face/hair/glasses or other signature traits), silhouette, wardrobe layers/materials, palette, proportions, poses, expressions, and at least front/three-quarter/side views. Keep those cues consistent in every appearance. Use the bundled Jensen/Chris example as an *art-direction and craft reference*, then create new characters appropriate to the new story. Do not use a default profile icon, anonymous silhouette, or generic `UniversalCharacter` unchanged as the finished hero character. The generic rig is a block-in/toolkit starting point only; customize it substantially or build a dedicated rig/cutout. Stage the character doing something in a story-specific environment; use close-ups, reactions, and two-shots where the script earns them. Do not put characters into beats where they add no story value.

3. **Graphics are evidence, not filler:** Use charts only to show actual quantitative evidence; maps for geography or routes; timelines for chronological claims; diagrams for mechanisms; labels only when they clarify the image. Prefer a person, object, location, physical action, or visual metaphor when that tells the line better. Never paraphrase the whole narration as on-screen text. No target percentage for characters vs. graphics exists—the beat plan and script determine the mix.

4. **Environments and depth are optional tools:** Pattern, drawn light, atmosphere, parallax, foreground framing, and vignette can enrich a shot when they support its mood or readability. Do not force four layers, a vignette, or camera drift onto every shot. A designed close-up, clean diagram, deliberate negative space, or locked-off emotional moment can be the right choice.

5. **Use 3D only when depth earns it:** For a 3D reveal, build an intentional object/environment with useful lighting, surface detail, and a deterministic camera path. The old `>=8 parts`/`3-point lighting` recipe is a reference for complex hero assemblies—not a universal requirement for every 3D beat. Never add parts solely to pass a count.

6. **Motion must have intent:** Animate the subject, camera, evidence, or environment when it clarifies action or maintains life. A meaningful hold or still reaction can be intentional; don't add meaningless oscillation to every element just to make motion metrics pass.

---

## 4. Modular Toolkit Reference (`src/`)

### A. 2D Camera, Motion Primitives, Typography & Overlays
- `src/utils/color.ts` — `darkenHex`, `lightenHex`, `hexToRgba`
- `src/utils/motion.ts` — `progressInRange`, `springPop`, `easeOutCubic`, `countUp`, `stagger`, `pulseWave`, `lerp`
- `src/utils/timings.ts` — `getBeatTiming(beatId)` + `beatProgress(localFrame, beatId)` reading live beat lengths and `speechStartLocalFrame` from `src/timings.json`
- `src/camera/CameraRig.tsx` — `evalCamera` (`creep`, `creepPunch`, `settle`, `lockedDrift`) + `ParallaxLayer` (`depthFactor`, optional `blurPx`)
- `src/ui/Overlays.tsx` — `VignetteOverlay`, `BlackTextCard` (`>= 42f / 1.4s` minimum hold, auto-fits long copy), `ChapterCard`, `PendulumStamp`, `TitleOverlay`
- `src/primitives/DocumentaryPrimitives.tsx` — `AnimatedBarChart`, `AnimatedLineChart` (supports decimal `decimals` + smart edge-safe value label), `TimelineTrack`, `DocumentQuoteCard` (animated highlighter sweep), and `TransitionWipe` (`wipeRight`, `splitShutter`, `crossFade`)
- `src/fonts.ts` — embedded base64 TTFs (`Barlow Condensed`, `Patrick Hand`, `Caveat`, `Permanent Marker`) + local `staticFile('fonts/...')` faces (`EditorialSerif`, `TechMono`) in `public/fonts/`.

### B. Characters: Designed Assets, Not a Generic Avatar Default
- `examples/character_design_reference/` is the bundled Jensen/Chris style calibration: dedicated illustrated rig + character sheet with identity cues, multi-view consistency, facial acting, layered wardrobe, gesture, shading, and lighting. Adapt the **craft method** to new story-specific people; do not reuse the people unless the subject is actually Jensen/Chris.
- `src/rig/UniversalCharacter.tsx` is a generic block-in/helper rig, **not the expected finished hero-character look**. It can support extras or a quick block-in. For named/recurring story characters, create a project-specific bespoke rig or cutout and sheet; keep face/hair/signature cues, silhouette, wardrobe, palette, and acting consistent across scenes.
- The helper supports base silhouettes/outfits and custom `customTorso`, `customHeadgear`, and `customHandProp` slots, plus `pose`, expressions, dry-voice `loudnessPerFrame` lip-sync, and natural blinks. These slots are starting points—not proof that a character has been designed. A character sheet and visual review are still required when a person matters to the script.

### C. Targeted 3D Depth (`src/three/ThreeHelpers.tsx` via `@remotion/three`)
Use 3D **strategically where spatial depth adds real storytelling value**:
- **Great uses for 3D:** Pushing a camera through an architectural opening, orbiting a multi-part 3D machine/molecule/chip/spacecraft/terrain model, flying across layered depth planes, revealing internal geometry.
- **Poor uses for 3D:** Rapid 1–2s talking cuts, flat charts, kinetic text cards (keep these in 2D SVG/CSS — 2D renders ~`3x` faster).
- **3D Technical Safety Rules (not a visual recipe):**
  1. Use `<SafeThreeCanvas>` and deterministic frame-driven animation; tag actual 3D beats with `"is3D": true` so the renderer selects safe concurrency/WebGL settings.
  2. Choose a locked, orbiting, or spline camera to serve the shot. If using `<SplineCameraRig>`, drive it deterministically with normalized progress `t` in `[0..1]`.
  3. Design doorways, camera paths, and occlusion for the actual scene; the old `2.4 m` opening / `0.9 m` camera-clearance figures are example starting points, not universal constraints.
  4. Use custom textures and toolkit helpers (`<InkedBox>`, `<ParabolicDish>`, `<OrbitRing3D>`, `ProceduralTerrain3D`, `Starfield3D`) only when they match the subject and art direction. Never add primitives to hit a part count.
  5. Render Three.js via `--gl=swangle` and resource-appropriate concurrency. `scripts/build_video.py` selects chunk sizes based on the actual render profile.

---

## 5. Flexible Voice, Sound Design & Lip-Sync

- **Offline Piper Cast (default):** `ryan`, `lessac`, `joe`, `amy`, `alan`, `jenny` — cached deterministically inside this working folder in `${PIPER_CACHE_DIR:-./.cache/vo_cache}` with models stored in `${PIPER_VOICES_DIR:-./.cache/voices}` (auto-downloaded on demand without consuming `/tmp` RAM or leaving global home-directory caches).
- **Custom / Non-English Voices:** Synthesize WAVs into `src/audio/` and wire via `externalVoiceWav` in `src/audio_plan.json`.
- **SFX & Soundscapes:**
  - Procedural SFX (`whoosh`, `click`, `typewriter`, `thud`, `chime`, `riser`, `sub_drop`, `ui_pop`, `paper_flip`, `water_splash`, `metallic_ring`, `telemetry_ping`, `radar_sweep`, `lock_chord`, `custom_wav`) with stereo `pan` (`-1..1`).
  - Contiguous `ambientBed` (`room_tone`, `wind_open`, `water_flow`, `city_rain`, `crowd_murmur`, `electronic_hum`, `fire_crackle`, `none`) + procedural `underscore` (`none`, `tension_pulse`, `wonder_pad`, `investigative_pluck`, `driving_tech`) merged across matching beats and smoothly cosine-crossfaded (`0.42s`) on changes, sidechain-ducked ~6 dB under speech, and EBU R128 mastered to `-14.2 LUFS` / `-1.2 dBFS`.
  - Character `loudnessPerFrame` is always computed from **dry narration only** (`src/timings.json`).

---

## 6. Build, Technical QA & Creative Review

```bash
python3 scripts/build_video.py MainVideo src/audio_plan.json
```

The pipeline has four automated **technical/reliability** gates. They do not select the visual style or certify that the film is compelling; the agent must separately review the shot plan, character sheets, storyboard, and motion strip against the script.

1. **Plan, wiring, and deterministic-safety audit (`scripts/audit_plan.py`):** Checks timings, audio cues, `visualMode`/`framing`, required per-beat `visualBrief` and `characters` metadata, wiring, and offline/deterministic Remotion rules. Mechanical composition metrics (primitive counts, vignette/parallax presence, repeated framing, 3D part/light/texture cues) are advisory notes—not pass/fail targets. The checker must never pressure the agent to add unrelated graphics, force a chart/character, or change a story-motivated shot.
2. **Audio mix, mastering, and captions (`scripts/generate_audio_and_sfx.py`):** Reuses cached VO or `externalVoiceWav`, mixes SFX, ambience, and underscore, masters, updates `src/timings.json`, and writes subtitles.
3. **Pre-render DOM/WebGL check (`scripts/audit_layout.cjs --strict`):** Catches runtime errors, blank/unmounted scenes, font load failures, micro-text, clipping, overlaps, duplicate spoken captions, and excessive text density.
4. **Post-render media/technical check (`scripts/audit_render.py --strict`):** Checks stream specs, sync, audio/clipping, black flashes, and missing/invalid frames; records motion, edge-density, contrast, and repeated-frame measurements as advisory `notes` rather than creative pass/fail thresholds. It creates storyboard/motion-sheet artifacts. These numeric proxies catch technical defects; **they cannot rate story, character design, emotional acting, or visual balance**.

**Required human-style creative pass:** Compare each storyboard frame and motion-strip beat to its narration and planned `visualBrief`. Confirm that story-important people actually appear as distinctive, consistent, acting characters; graphics explain real evidence/mechanisms instead of taking over by default; the mix changes only when the script warrants it; and no shot is padded to appease a numeric metric. Revise and rerender weak beats even when every automated report is green.

---

## 7. Scaling, GitHub Actions Parallel Render & Reference Examples

- **Automatic Hardware Scaling:** `scripts/build_video.py` inspects host CPU cores and RAM automatically (`<= 3 GB` sandboxes use `240f` 2D @ `--concurrency=2` and `75f` 3D @ `--concurrency=1 --gl=swangle`; `>= 6 GB` CI/workstations scale up to `300f` 2D @ `--concurrency=4` and `120f` 3D @ `--concurrency=2`).
- **Parallel Cloud Rendering (`.github/workflows/render-video.yml`):**
  - Push `src/` changes or trigger `workflow_dispatch` to fan out across 3 CI stages:
    1. `prepare`: runs `audit_plan.py --auto-pace --strict`, `generate_audio_and_sfx.py`, single `remotion bundle`, `audit_layout.cjs --strict`, and emits a cost-weighted matrix (`--prepare-ci`).
    2. `render`: fans out up to `max_jobs` parallel `ubuntu-latest` runners (`--render-ci-job N`).
    3. `finalize`: stitches chunks, muxes `audio_mix.wav`, runs `audit_render.py --strict` (`--stitch-ci`), and uploads `video-deliverables` (`final_video.mp4`, `subtitles.srt`, `qa_report.json`, `storyboard_contact_sheet*.png`).
- **Reference Examples (Read-Only, Distinct Purposes):**
  - `examples/character_design_reference/` — Jensen/Chris character craft + character sheet; adapt the design method, not those identities.
  - `examples/voyager_demo/` — one hybrid science/space treatment; not a universal ratio of graphics/3D.
  - `examples/caesar_demo/` — one character-led history treatment; another distinct option.
