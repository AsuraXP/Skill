# Jensen / Chris Character & 3D Benchmark

A reproducible Remotion benchmark project used to develop the bespoke illustrated-character and targeted-3D craft demonstrated in this workshop. It contains source, character sheet, shot plan, layered diner set, 3D showpiece scene, and the rendered benchmark outputs in `deliverables/`.

## Install and render

```bash
npm ci
npm run typecheck
npm run studio
npm run render:character-sheet
npm run render:nvidia
npm run render:3d
```

The Remotion compositions are registered from `src/index.ts`:
- `CharacterSheet` — still with four character views, expression/pose studies, and hero-object design.
- `DocTestVideo` — 10-second Jensen/Chris narrative test.
- `Showpiece3DShot` — 4-second camera move through the diner and 3D hero object.

The character rig in `src/rig/StickCharacter.tsx` is the source reference for the packaged `universal-documentary-skill/examples/character_design_reference/`. For a new topic, adapt its design method and author a new character identity; do not reuse Jensen/Chris unless the story is about them. The shipped renders are reference artifacts, not universal visual templates.

This is a source-and-reference project, separate from the standalone production skill. Its `deliverables/` folder intentionally contains the benchmark MP4s and contact sheets; generated dependencies (`node_modules/`, `.cache/`, `.venv/`) are not included in the workshop archive.
