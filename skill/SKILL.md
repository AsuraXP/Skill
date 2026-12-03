---
name: video-production
description: Help create video work in the medium, language, tone, length, and style the user requests. Use the bundled Remotion pipeline only when it fits. Treat examples, technical defaults, and automated heuristics as optional tools—not creative direction.
---

# Video Production Skill

This skill supports video research and production. It does not prescribe a house style. Start with the user's brief and desired deliverable; use this repository's Remotion engine only when a rendered video is wanted and the tool fits.

## 1. Respect the brief

Before work, identify the deliverable, audience, language, duration, platform/aspect ratio, tone, style references, accessibility needs, source/asset constraints, and deadline or quality priorities. Ask a focused question if a missing choice would materially change the result. Otherwise state an assumption and continue. A request for a script, research, outline, review, or concept is not permission to render a video.

The user's references and corrections outrank this skill, examples, starter scenes, QA thresholds, and agent preferences. Do not assume narration, a hook, a fast cut rate, immediate motion, a character, chart, map, 3D, music, or any other device is wanted. Each is optional. Match the medium and visual language to the brief; a quiet, sparse, archival, interview-led, experimental, text-free, or still treatment can be intentional.

## 2. Research, evidence, ethics, and rights

For factual work, keep a claim ledger appropriate to the project's scale (`docs/claim-and-rights-ledger-template.csv` is an optional starter). For each consequential claim record: the proposed wording; source and URL/page/timecode; source type (primary, secondary, interview, dataset); date checked; confidence or dispute; and the visual/audio treatment that will represent it. Prefer primary sources where practical, corroborate consequential claims independently, distinguish fact from inference, preserve material counterevidence, and say when records are incomplete. Never invent a citation, quote, statistic, archival source, or certainty. Attribute quotations and visual/audio materials in an end card, credits, or accompanying source notes as appropriate.

Before using third-party material, check its license, permitted use, attribution requirements, and whether the project needs permission. Treat likenesses, voices, sensitive personal details, minors, and vulnerable communities with care; don't imitate a real person's voice or create a misleading depiction without appropriate authorization/context. Avoid implying that generated or illustrative footage is archival evidence. Consider accessibility: captions, readable contrast and type, flashing/motion sensitivity, audio description or transcript when appropriate, and language localization.

## 3. Make creative choices for this project

Plan proportionately. A short piece may need only a concise script and a compact shot list; a complex investigation may need a detailed outline, claim ledger, interviews, and review gates. For video, a useful shot plan can record the line/claim, intended audience effect, visual/sound idea, source or rights note, and any uncertainty. It is a guide, not a quota or a demand that every beat change visual mode.

Characters, places, objects, live action, archival material, diagrams, maps, charts, text, animation, silence, music, and sound effects should appear only when they serve the brief. Do not insert a character just because a person is mentioned; do not replace a relevant person with a chart by default either. The bundled Jensen/Chris character reference, Caesar film, Voyager film, and starter scenes are optional examples. They do not define a required art style, character likeness, quality floor, genre, palette, edit rhythm, or mix. Do not reuse a real person's likeness or reference character unless the story and permissions justify it.

There is no universal speaking rate, sentence length, shot duration, color palette, font, luma target, opening device, ending callback, character-sheet format, layer count, or 2D/3D ratio. Use pacing and detail appropriate to the material and audience. Longer holds, repeated compositions, or no voiceover may be the right decision. Never add decoration or motion just to satisfy a metric.

## 4. Safe use of this Remotion project

Use this section only when producing a video in this repository. The engine's defaults are 1920x1080 at 30fps and H.264/AAC output, but the composition reads `fps`, `width`, and `height` from `src/audio_plan.json`; change them when the delivery brief requires it and confirm templates/assets support the target. The render script's delivery codec is H.264/AAC; other codecs or containers require an explicitly requested, verified transcode after rendering. Narration defaults to Edge TTS `en-US-BrianMultilingualNeural` (male); use `voice: "female"` for Kokoro `af_heart`. Piper remains available only when explicitly selected (for example `piper:ryan`; legacy names still map to Piper). Set the plan's BCP-47 `language` before speech generation; a fresh plan starts as `und` and the audit blocks narration until selected. Edge TTS needs internet at synthesis time; Kokoro needs `bash ./setup.sh --kokoro` and downloads model weights on first use; Piper needs `bash ./setup.sh --piper`, with optional voice packs via `--voices` or `--all-voices`. Use an appropriate localized voice or a user-authorized `externalVoiceWav` for other languages; never silently substitute English.

Install as needed:

```bash
bash ./setup.sh
# Optional: fetch the two bundled English Piper voices now
bash ./setup.sh --voices
npm run typecheck
```

The reset helper is intentionally fail-closed. Inspect `python3 scripts/new_project.py --help` first. If it detects an existing plan, scenes, audio, or deliverables, it refuses to reset by default. Only after confirming the user wants a fresh project should you run:

```bash
python3 scripts/new_project.py --title "Project title" --archive-existing
```

That option makes a timestamped copy of all files the helper will replace under `.project-backups/` before creating the new plan. If a backup fails, reset must not proceed. Do not delete archives or existing deliverables to make room without user approval. Prefer a separate project copy for parallel or long-lived projects.

Write a beat plan and `src/audio_plan.json` only for video production. Use the fields and types already present in the examples and `src/types.ts`; metadata is for implementation and review, not a creative scoring rubric. Scene code should use `getBeatTiming(...)` from `src/utils/timings.ts` where appropriate. Follow Remotion determinism requirements and the safe Three.js helpers when using 3D. Use only bundled, user-provided, or properly licensed assets. Make no unsupported changes to dependencies or the render pipeline.

Build and inspect:

```bash
python3 scripts/build_video.py MainVideo src/audio_plan.json
```

A build modifies generated timing/audio artifacts and refreshes reports. It stages both MP4 and subtitles, keeping the last successful video/captions pair in place until the replacement passes QA; prior reports and outputs are archived before regeneration. Read `deliverables/plan_audit.json`, layout/render QA reports, subtitles, and actual storyboard/motion-strip frames. Automated checks are technical signals, not editorial approval or a measure of fairness, truth, emotional impact, or style. Distinguish a confirmed defect from a heuristic suggestion; don't alter a deliberate creative choice just to silence the latter. Recheck the actual video against the brief, research ledger, rights notes, sound, captions, and accessibility needs.

## 5. Validation and delivery honesty

Run tests that fit the requested deliverable. For a rendered film, verify the output file, dimensions/frame rate, audio/video sync, subtitles, factual claims, source credits, and representative frames. A passing typecheck or QA report does not prove factual accuracy or creative quality. Do not claim a check was run if it was not. Deliver only what the user asked for and report assumptions, unresolved uncertainties, rights/asset questions, test results, and exact output paths.

## 6. Technical references

- `AGENT.md`: cross-platform agent entry point.
- `AGENTS.md`: detailed operating workflow.
- `README.md`: setup, commands, and repository layout.
- `scripts/new_project.py`: guarded reset/backup utility.
- `scripts/build_video.py`: local build and CI render stages.
- `scripts/audit_plan.py`, `scripts/audit_layout.cjs`, `scripts/audit_render.py`: technical checks; warnings are advisory unless the user explicitly opts into warning-failure mode.
- `examples/`: optional examples with distinct purposes; none is a required template.
