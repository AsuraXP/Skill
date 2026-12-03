# Video Production Skill — Detailed Agent Workflow

Use this for any agent. `SKILL.md` governs the creative and ethical principles; `AGENT.md` is the short entry point. These files intentionally do not prescribe a single style. User requirements and approvals take precedence.

## 1. Understand the task

- Establish requested deliverable, audience, language, duration, platform/aspect ratio, tone, references, accessibility, source/asset constraints, and review preference.
- Ask only when an unresolved choice materially changes the result; otherwise state the assumption and continue.
- Match the requested medium. Do not assume narration or that a request for a video project means a rendered video.
- Use the Remotion engine only when video rendering is requested and the engine fits. Do not copy example style, subjects, pacing, or mix as defaults.

## 2. Research and protect trust

- For consequential factual work, maintain a claim ledger with wording, source URL/page/timecode, source type, date checked, confidence/dispute, and planned representation.
- Prefer primary sources when practical; corroborate important claims; preserve uncertainty and material counterevidence; distinguish fact, interpretation, and allegation.
- Never invent citations, quotations, data, or archival provenance. Keep source credits with the deliverable.
- Check third-party asset licenses and permissions. Handle likeness, voice, personal data, minors, and vulnerable communities carefully. Do not pass generated or illustrative content off as archival evidence.
- Consider captions, transcript, legibility, contrast, flashing, motion sensitivity, localization, and audio-description needs when relevant.

## 3. Plan proportionately

- A script-only request needs no production pipeline. For video, prepare a shot plan proportional to complexity. The plan may map narration/claims to visuals and sound, audience effect, source/rights notes, and uncertainties; it need not prescribe a new visual mode for each beat.
- Characters, interviews, objects, places, diagrams, charts, maps, archival imagery, titles, 2D/3D, narration, music, and SFX are conditional tools. No format, beat length, speaking rate, palette, character sheet, opening, or ending is universally required.
- Do not introduce character-led framing because the bundled Jensen/Chris, Caesar, or Voyager examples make it easy. Do not suppress a human perspective where the brief requires it. Examples are optional and distinct.
- Present a review gate when the user requests it or when an irreversible/rights-sensitive choice needs approval. Never overwrite source media or project state silently.

## 4. Safe Remotion workflow (only if applicable)

- Inspect `setup.sh`, `package.json`, `src/audio_plan.json`, and the relevant examples. Engine defaults are 1920x1080/30fps, but the composition accepts plan `width`, `height`, and `fps`; confirm scene assets and delivery needs before changing them.
- Narration defaults to Edge TTS Brian (male) or Kokoro `af_heart` when `voice: "female"`; Piper remains an explicit optional choice. Set the plan language and use a localized licensed voice or user-authorized external WAV; do not silently use English for another language. Edge TTS requires internet at synthesis time; Kokoro/Piper setup and model downloads are opt-in via `setup.sh --kokoro`, `--piper`, or `--voices`.
- Before starting from scratch, inspect `python3 scripts/new_project.py --help`. The script must refuse when project data exists unless `--archive-existing` is explicitly provided. Use that flag only after confirming the reset; verify the timestamped backup under `.project-backups/` before continuing. A failed backup must abort before reset. If there is no consent, use a separate project copy instead.
- Build scenes in `src/scenes/`; keep audio plan fields compatible with project types. Use `getBeatTiming(...)` when appropriate and frame-deterministic animation. Use `<SafeThreeCanvas>` for Three.js. Avoid remote runtime dependencies if the renderer cannot fetch them.
- Run `npm run typecheck` and `python3 scripts/build_video.py MainVideo src/audio_plan.json` as appropriate. Inspect generated reports and the actual output. Preserve existing deliverables before any command that would replace them.

## 5. Review and delivery

- Confirm the result matches the user's brief, not the examples or a metric. Check factual claims and sources, asset/likeness rights, narrative clarity, representation, continuity, legibility, sync, captions, and accessibility as relevant.
- Separate hard failures from heuristic notes. Do not pad scenes, add SFX, accelerate narration, or change an intentional composition solely to silence an advisory warning.
- Technical QA passing is not fact-checking, legal clearance, accessibility certification, or editorial approval.
- Deliver the requested artifacts only. State assumptions, unresolved claims/rights, exact output paths, and tests actually run. Never claim unperformed research or checks.
