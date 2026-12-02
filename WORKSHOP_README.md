# Skill Workshop

The canonical archive contains related projects, packaged under their distinct names:

1. **`skill/`** — the style-neutral Video Production Skill and optional Remotion toolkit, with starter scenes and optional Caesar, Voyager, and character-design references.
2. **`voyager-showcase/`** — a complete Voyager 1 project and render.
3. **`nvidia-character-3d-benchmark/`** — Nvidia/character/targeted-3D benchmark source and renders.

The superseded uploaded instruction file is not part of the workshop package. The active guidance is in `skill/SKILL.md`, `skill/AGENT.md`, and `skill/AGENTS.md`.

## How the skill is meant to work

Start from the user's requested deliverable and style. The skill does not assume a video, voiceover, character-led treatment, chart, 3D, music, or fixed pacing. Examples and engine defaults are optional. The Remotion renderer defaults to 1920x1080/30fps, but reads canvas dimensions and fps from the audio plan. Voice defaults are Edge TTS Brian for male narration and Kokoro `af_heart` for female narration; Piper remains an explicit optional choice. Set and verify the requested language and format.

Factual projects should track claims to sources, retain uncertainty and counterevidence, credit assets, and check third-party licenses, likeness/voice permissions, and accessibility needs. Technical QA is not fact-checking, legal clearance, or creative approval.

## Build commands

```bash
# Optional Remotion skill toolkit
cd skill
bash ./setup.sh
npm run typecheck
# Only after confirming an existing project's data should be archived:
python3 scripts/new_project.py --title "Project title" --archive-existing
python3 scripts/build_video.py MainVideo src/audio_plan.json

# Voyager showcase
cd ../voyager-showcase
bash ./setup.sh
npm run typecheck
npm run build:video

# Nvidia/character/3D benchmark
cd ../nvidia-character-3d-benchmark
npm ci
npm run typecheck
npm run render:character-sheet
npm run render:nvidia
npm run render:3d
```

The full ZIP is the canonical distribution. To create a separate, smaller skill ZIP, run `python3 package_workshop.py --include-skill-zip` from the workspace root; it writes `skill.zip` and is not stored alongside the full archive to avoid duplicate files.

## Validation notes

The retained skill starter, Voyager, and Caesar renders passed their recorded technical checks when originally built; this revision did not rerender them. In this revision, 20 focused safety/integration tests passed, including voice routing, provider selection, language matching, and a mocked parity check confirming the auditor and audio generator use the same cached WAV and duration, as well as guarded resets, verified backups, preserving old renders, advisory QA behavior, and preventing silent English narration for non-English plans. Python/shell syntax and project JSON were checked. A live TTS synthesis was not run because Edge TTS/Kokoro/Piper are not installed in this environment; setup and network/model requirements are documented in `skill/README.md`. A fresh npm typecheck or full render was not run because the required npm package (`zustand`) was not available in the offline cache. The Nvidia benchmark source's earlier typecheck result is documented in its project notes. None of these checks establishes editorial approval.

The archive omits generated dependencies/caches, local project backups, scratch logs, and loose duplicate renders. Source, lockfiles, instructions, assets, and intended project deliverables are included. `MANIFEST.json` lists each packaged file with byte size and SHA-256 digest.
