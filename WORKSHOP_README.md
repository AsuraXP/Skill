# Universal Documentary Workshop

This archive is a source-and-deliverables bundle for three related but distinct projects:

1. **`universal-documentary-skill/`** — the active script-first production skill and reusable Remotion toolkit. Its built-in references include the bespoke character-design method, Caesar history treatment, and Voyager science treatment.
2. **`voyager-showcase/`** — the complete Voyager 1 showcase project, with source, research/shot plan, audio/QA tooling, and the rendered output.
3. **`nvidia-character-3d-benchmark/`** — the Nvidia/Jensen character and targeted-3D benchmark project with its source and benchmark renders.
4. **`source-material/SKILL.original.md`** — the original uploaded craft specification preserved for provenance. The active skill is the updated `universal-documentary-skill/SKILL.md`.

## Creative direction

Visual choices follow the script beat by beat. There is no required chart, character, 2D/3D, or shot-formula quota. Use charts to explain actual evidence; use bespoke, recognizable characters when named or recurring people matter to the story. The included character reference demonstrates craft and identity design—not a default cast. Each showcase is an example of choices made for its own script, not a universal balance template.

## Rebuild commands

From each project directory after installing dependencies:

```bash
# Skill starter
bash ./setup.sh
npm run typecheck
npm run build:video

# Independent Caesar reference, from the skill project root
npm run build:caesar

# Voyager showcase (in voyager-showcase/)
bash ./setup.sh
npm run typecheck
npm run build:video

# Nvidia/character/3D benchmark (in nvidia-character-3d-benchmark/)
npm ci
npm run typecheck
npm run render:character-sheet
npm run render:nvidia
npm run render:3d
```

The build scripts restore shared starter audio/timing/QA files after a separate Caesar build. The Voyager reference is also bundleable from the skill folder via `examples/voyager_demo/index.ts`; its full source project and production build live in `voyager-showcase/`.

## Validation completed

- `npm run typecheck` passed for all three projects, including the bundled character, Caesar, and Voyager source references.
- `npm audit --omit=dev --audit-level=moderate` reported zero vulnerabilities in the three projects.
- Skill starter: 7.60s, 1920×1080/30 fps H.264 + AAC stereo; strict post-render QA reported zero warnings (−14.2 LUFS, −1.4 dBFS true peak).
- Voyager showcase: 16.63s, 1920×1080/30 fps H.264 + AAC stereo; strict post-render QA reported zero warnings (−14.2 LUFS, −1.6 dBFS true peak, A/V delta 0.0003s).
- Caesar showcase: 20.13s, 1920×1080/30 fps H.264 + AAC stereo; strict plan, DOM layout, and post-render QA passed with zero warnings (−14.3 LUFS, −1.4 dBFS true peak). QA notes call for a human look at an intentional late hold and edge-reaching split-screen graphics.
- Nvidia benchmark: character sheet, 10.01s H.264/AAC 2D benchmark, and 4.00s H.264 3D showpiece renders are included. The benchmark source tree type-checks; these short benchmark renders were not put through the documentary engine's strict post-render QA pipeline.

Automated checks establish technical integrity, not editorial approval. Review the storyboard and motion strip against the narration before treating any creative work as final.

## Archive contents and exclusions

Both ZIPs exclude generated dependencies and caches (`node_modules/`, `.venv/`, `.cache/`, browser binaries, temporary renders, and Python bytecode). They include source, manifests/lockfiles, documentation, audio assets, and retained deliverables. `universal-documentary-skill.zip` is for installing the skill; `universal-documentary-workshop.zip` is the complete source/reference library.
