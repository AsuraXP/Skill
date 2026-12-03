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

The character rig in `src/rig/StickCharacter.tsx` informed the optional `skill/examples/character_design_reference/` sample. It is not a required style or character treatment; use it only if it suits the brief, and check permissions before depicting a real person's likeness. Shipped renders are benchmark artifacts, not universal templates.

This is a source-and-reference project, separate from the standalone production skill. Its `deliverables/` folder intentionally contains the benchmark MP4s and contact sheets; generated dependencies (`node_modules/`, `.cache/`, `.venv/`) are not included in the workshop archive.
