# Video Production Skill

A style-neutral video-production skill and optional Remotion video-production toolkit. Follow the user's requested output: research, script, outline, critique, or rendered film. The repository examples, templates, and engine defaults are optional aids—not a house style.

## Agent instructions

- `AGENT.md` is the concise cross-platform starting point.
- `AGENTS.md` contains the detailed workflow.
- `SKILL.md` explains research, creative, ethical, technical, and review principles.

## Optional Remotion quick start

```bash
bash ./setup.sh
# Optional: install the Piper runtime and download the bundled English sample voices
bash ./setup.sh --voices
npm run typecheck
```

Only for a requested video deliverable:

```bash
python3 scripts/build_video.py MainVideo src/audio_plan.json
```

Narration defaults to Edge TTS `en-US-BrianMultilingualNeural` for male voice selection; choose `voice: "female"` (Kokoro `af_heart`) for female narration. Edge TTS synthesizes online and caches WAVs locally. Kokoro is optional and downloads its model weights on first use. Piper remains an explicit optional local choice, e.g. `voice: "piper:ryan"` (legacy Piper names such as `ryan` remain accepted). The default composition is 1920x1080 at 30fps. Its root reads `width`, `height`, and `fps` from `src/audio_plan.json`, so confirm the brief and the selected scenes/assets before changing them. Set the plan `language` to match the narration. Provider dependencies/network requirements: Edge TTS requires internet at synthesis time; Kokoro requires `bash ./setup.sh --kokoro` and network access for package/model downloads; Piper requires `bash ./setup.sh --piper`, and optional model packs can be downloaded with `--voices` or `--all-voices`. You can always use a suitable licensed localized voice or a user-authorized `externalVoiceWav` for unsupported languages.

### Safe project reset

`new_project.py` refuses by default if it detects a plan, scene files, audio, or deliverables. It does not overwrite on refusal. After confirming the user wants a new project, make a verified backup and initialize the workspace with:

```bash
python3 scripts/new_project.py --title "Project title" --archive-existing
```

The timestamped backup is placed under `.project-backups/`. Keep it unless the user approves its removal. To avoid replacing a current render, use a separate project copy when you want parallel work.

The build script keeps the last successful MP4 and matching captions in place until the staged replacement pair passes QA; it archives prior reports and outputs before regenerating them. Automatic pacing changes are opt-in with `--auto-pace`; inspect the updated plan afterward. Heuristic warnings are advisory by default; `--fail-on-warnings` opts into treating them as build failures.

## QA and editorial review

`npm run typecheck` covers production files under `src/`; optional snapshots under `examples/` are intentionally excluded. Run the safety/regression tests for project resets, backup preservation, warning policy, and language handling:

```bash
python3 -m unittest discover -s tests -v
```

The optional Remotion project audits are:

```bash
python3 scripts/audit_plan.py src/audio_plan.json --strict
node scripts/audit_layout.cjs MainVideo src/audio_plan.json --strict
python3 scripts/audit_render.py deliverables/final_video.mp4 src/audio_plan.json --strict
```

Strict mode fails on structural/runtime/confirmed technical errors. Creative or perceptual warnings—including pacing, framing, text density, loudness targets, and visual metrics—remain advisory. `--fail-on-warnings` is an explicit opt-in. Review the real video against the brief, research/rights notes, captions, sound, and accessibility needs. Passing QA is not factual, legal, or editorial approval.

## Repository layout

- `scripts/` — guarded project reset, plan/audio/layout/render audits, and build/CI tools.
- `src/` — Remotion engine, composition, plan, components, timing, camera, audio, and 2D/3D utilities.
- `public/` — local fonts and generated audio resources.
- `examples/` — optional projects and render references with distinct purposes; none is a default style.

`docs/claim-and-rights-ledger-template.csv` is an optional research/asset-tracking starter. Third-party assets, likenesses, voices, and quotations require appropriate source tracking and usage permissions. Refer to `SKILL.md` for research, rights, accessibility, and review guidance.
