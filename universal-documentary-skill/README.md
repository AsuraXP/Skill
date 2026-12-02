# Universal Documentary & Explainer Video Engine

A self-contained, agent-driven **script-first documentary and explainer video workspace** built on Remotion, React Three Fiber, Piper TTS, procedural soundscapes/underscore, and automated technical QA. It supports character-led scenes, designed environments, objects/action, diagrams, maps, data visuals, and targeted 3D; **the script—not a fixed template—chooses the mix**.

`AGENTS.md`, `CLAUDE.md`, and `SKILL.md` guide agents through research, shot planning, character design when people matter, scene production, audio, QA, and rendering a **1920x1080 30fps H.264 MP4 + SRT**. Automated checks catch technical failures but are not proof of creative quality; the agent must review the storyboard and motion strip against the script.

## Two Deliverables

- **`universal-documentary-skill.zip`** — the self-contained skill/engine folder with starter scenes and bundled character, Caesar, and Voyager references. Use this when you need the actual skill installed in a coding-agent workspace.
- **`universal-documentary-workshop.zip`** — the complete workshop archive: the skill folder plus full Nvidia/Jensen benchmark source and renders, the complete Voyager showcase project and renders, the original craft specification, and the Caesar render. Use this for the full source/reference library.

---

## 1. Quick One-Time Setup

```bash
cd universal-documentary-skill
bash ./setup.sh
npm run typecheck
```

*(Sets up a folder-isolated `./.venv/` with `piper-tts`, `numpy`, `scipy`, `pillow`, installs `./node_modules/` + Remotion's headless browser, and caches Piper voices inside `./.cache/voices` — so deleting this folder removes all local runtime dependencies and caches cleanly with zero leftovers, aside from OS system tools like `ffmpeg`/Linux Chromium libs. Add `--all-voices` to pre-cache all 6 voices.)*

---

## 2. How to Use It

1. Give this folder to your agent (or host it as a GitHub template repo and copy/clone per video).
2. Just ask naturally — for example:
   - *"Make a 45-second explainer on how DNS works."*
   - *"Create a 3-minute documentary on the 1906 San Francisco earthquake and render via GitHub Actions."*

The agent first makes a script-led shot plan (and a bespoke character sheet when people matter), chooses visuals beat by beat with no chart/character/3D quotas, then researches, builds scenes/audio, runs technical QA, and inspects the storyboard and motion strip against the script. It renders locally or through GitHub Actions and outputs `final_video.mp4`, `subtitles.srt`, `qa_report.json`, `storyboard_contact_sheet*.png`, and `motion_strip_5fps.png`. The Caesar reference can be independently rebuilt with `npm run build:caesar`; it emits `caesar_showcase.mp4` and prefixed QA artifacts without overwriting the starter's audio or generic reports.

---

## 3. Built-In 4-Stage QA Pipeline

The pipeline runs strict technical checks and leaves advisory craft notes:
1. **`scripts/audit_plan.py --auto-pace --strict`** — Piper pacing/breath margins, audio cue validity, explicit `visualBrief`, `characters`, `framing`/`visualMode`, `MainVideo.tsx` wiring, and Remotion determinism/offline safety. Static craft heuristics are advisory only, not creative approval or a quota for graphics, layers, characters, or 3D.
2. **`scripts/generate_audio_and_sfx.py`** — Offline Piper speech synthesis, procedural ambient beds & musical underscore, event-synced SFX, LUFS (`-14.2`) / true-peak (`-1.2 dBFS`) mastering, and `.srt` + `timings.json` generation.
3. **`scripts/audit_layout.cjs --strict`** — Runs **immediately after bundling (before video rendering)** in headless Chromium to catch JS/WebGL runtime errors, blank scenes, unloaded fonts, micro-text (`< 13px`), bounding-box collisions, safe-margin clipping, duplicate captions, and slide text-density limits (`<= 520` chars, `<= 22%` frame text footprint).
4. **`scripts/audit_render.py --strict`** — Checks exact stream specs (`1920x1080`, `h264`, `yuv420p`, `30fps`, stereo `aac`, `<= 0.08s` A/V sync), audio/clipping/SRT, and boundary cut-flash issues. Motion, edge-density, contrast, and repeated-frame measurements are advisory notes—not creative pass/fail thresholds. Exports `storyboard_contact_sheet.png` and `motion_strip_5fps.png`.

---

## 4. Folder Structure

- `.github/workflows/render-video.yml` — 3-stage parallel GitHub Actions render farm (`prepare` -> matrix `render` -> `finalize`).
- `AGENTS.md` / `CLAUDE.md` — Automatic agent entry points so no custom prompt template is needed.
- `SKILL.md` — Complete format, visual-craft, 2D/3D API, voice/sound design, and strict QA rules.
- `setup.sh` — Idempotent environment bootstrapper.
- `scripts/` — `new_project.py`, `audit_plan.py`, `generate_audio_and_sfx.py`, `audit_layout.cjs`, `build_video.py`, `audit_render.py`.
- `src/` — Core engine toolkit + two engine-learning starter scenes. They demonstrate APIs, not a mandatory visual recipe; new videos should follow their scripts, not copy the starter's character/monitor or 3D balance.
- `public/fonts/` — Local `LiberationSerif` and `TechMono` `.ttf` fonts (plus 4 embedded display faces in `src/fonts.ts`).
- `examples/` — Distinct references: `character_design_reference/` for Jensen/Chris-level bespoke character craft (adapt the design method; do not reuse identities by default), `caesar_demo/` for one character-led history treatment, and `voyager_demo/` for one science/space treatment. None sets a universal visual ratio.
