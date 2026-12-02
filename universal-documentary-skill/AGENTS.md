# Agent Operating Instructions — Universal Documentary & Explainer Video Engine

When the user gives you a video topic, script, brief, or idea, make the film end-to-end using `SKILL.md`. Default to Autopilot unless the user asks to review stages. **The script—not the toolkit, example, or QA thresholds—decides what appears on screen.**

## Non-Negotiable Creative Direction

1. **Write a beat-by-beat shot plan before coding.** For each narration beat, record: exact line/claim; primary subject/action; visual form (person, place, object, action, diagram, chart, map, archive-style composition, title, or 3D); emotional/story purpose; framing; motion; transition. Explain why that visual best tells that line. Do not preselect a dominant format or fill a quota.
2. **Balance follows the script, not equal percentages.** Use a character when the story is about a person, decision, interaction, or lived event; use evidence graphics when the narration presents real data; use a diagram for a mechanism; use place/action/environment for scene and context. Mix forms when the script changes subject. No irrelevant chart or decorative character cameo.
3. **When people matter, design real bespoke characters.** Before coding scenes, create a character sheet with distinctive facial/hair/accessory cues, wardrobe, palette, silhouette, expressions, poses, and front/three-quarter/side views. Use `examples/character_design_reference/` as a craft reference for the Jensen/Chris level of specificity and acting, then create story-appropriate new characters and maintain their identity consistently. The bundled generic `UniversalCharacter` is a block-in/toolkit only: do not deliver it unchanged as the hero, and never substitute a Facebook/profile avatar, anonymous silhouette, or generic bust when the script requires an actual character. Do not insert characters when they do not serve the story.
4. **Reference examples are different styles, not one template.** Inspect the character reference for bespoke character craft, `examples/caesar_demo/` for one character-led history treatment, `examples/voyager_demo/` for one space/science treatment, and the starter scenes for engine usage. Never copy a reference's visual ratio, subject, or beat order wholesale.
5. **No forced polish recipe.** Parallax, charts, 3D, vignettes, texture, and constant motion are optional craft tools. Use only where the shot benefits. A purposeful close-up, negative space, still reaction, or clear unboxed chart can be finished and intentional. Never add shapes or camera movement just to satisfy a primitive count.

## Production Workflow

1. Check local environment; if needed run `bash ./setup.sh`. Dependencies, voices, and caches stay within this folder.
2. Inspect the relevant examples listed above.
3. Research and fact-check claims; record sources in `src/audio_plan.json`.
4. Reset only the working scenes/deliverables with `python3 scripts/new_project.py --title "<Topic>"`.
5. Write the script, visual direction, and shot plan first. Design character sheets where appropriate. Then author `src/audio_plan.json` with each beat's `visualMode`, `framing`, `is3D`, timing, audio bed, underscore, and SFX cues.
6. Build bespoke scenes in `src/scenes/`, using dynamic beat timing through `getBeatTiming(...)`. Follow Remotion determinism/offline rules and keep the audio/render pipeline intact.
7. Run `python3 scripts/build_video.py MainVideo src/audio_plan.json`. Fix real errors: broken wiring, runtime failures, illegible/clipped text, missing required character/subject, poor pacing, audio sync, blank output, etc. Do not distort a planned shot to silence a heuristic; review and document intentional exceptions.
8. Inspect `deliverables/storyboard_contact_sheet.png` and `deliverables/motion_strip_5fps.png` against the script and shot plan. Specifically verify (a) characters called for by the story are visible, distinctive, acting, and consistent; (b) charts/diagrams appear only when they explain the line; (c) no single visual mode dominates merely because it was easiest; (d) the actual opening, middle, and ending tell the intended story. Rebuild weak beats before delivery.
9. Deliver `deliverables/final_video.mp4`, `deliverables/subtitles.srt`, and the QA/contact-sheet artifacts.

## Rendering Choice

- Local render for short/light projects; use the build script's automatic profiles.
- For long/heavy projects or connected GitHub CI, run local plan/audio/layout preflight, then the `.github/workflows/render-video.yml` prepare → render → stitch pipeline. Never claim a video is creatively approved solely because automated QA passes.

## Technical Safety

Keep all Python/Node/voice/cache dependencies inside this project. Use deterministic frame math (no `Math.random`, wall-clock reads, timers, CSS animation, or remote assets); use `<SafeThreeCanvas>` for Three.js; drive scene timing from the audio plan. Strict QA is a technical safety net, **not an art director**. When a numeric heuristic conflicts with story intent, inspect the rendered frames, keep the story-led choice, and document the reason rather than padding a scene with irrelevant graphics.
