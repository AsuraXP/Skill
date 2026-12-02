# The 2-Minute Rule — 60-second beat plan

Requested deliverable: a one-minute vertical-agnostic (16:9) motivational short explaining the two-minute rule, narrated in English with Edge TTS `en-US-BrianMultilingualNeural` ("brian"). Rendered by the skill's Remotion pipeline on GitHub Actions.

## Script and timing

| Beat | Frames | Time | Narration | On screen |
| --- | --- | --- | --- | --- |
| `hook_avoid` | 225 | 0:00–0:07.5 | "Can't start the thing you keep avoiding? Try the two-minute rule." | Cream task list, "CAN'T START?", a single looming item, 2:00 timer card |
| `rule_under_two` | 375 | 0:07.5–0:20 | "If a task takes less than two minutes, do it now. Reply to the email. Wash the one dish. Fill out the form." | "UNDER 2:00 / DO IT NOW." plus three task cards checked off |
| `rule_big_task` | 405 | 0:20–0:33.5 | "If it's bigger, commit to two minutes only. Open the document. Write one bad sentence. You can stop when the timer rings." | Draft page types one bad sentence; analog countdown drains; STOP = ALLOWED stamp |
| `why_it_works` | 405 | 0:33.5–0:47 | "Because starting is the expensive part. Your brain dreads the whole task, not the first two minutes of it. Once you begin, the hard part is done." | Mountain labeled THE WHOLE TASK, tiny lit FIRST 2 MINUTES step |
| `cta_start` | 390 | 0:47–1:00 | "So pick one thing you've been putting off. Set two minutes. Start. That's the whole trick." | Three-step checklist, START button, end card |

Total: 1800 frames = 60.0 s at 30 fps, 1920×1080, H.264/AAC.

## Visual system

- Charcoal desk, warm cream paper, persimmon accent `#FF6A3D`, mustard `#F2C14E`, mint check marks.
- Type: bundled `EditorialSerif` for headlines, `TechMono` for timer/UI labels, `Caveat` for handwritten notes. No remote fonts or assets.
- Every scene uses `evalCamera` + `ParallaxLayer` for deterministic frame-driven moves; no `Math.random`, timers, or CSS animation.

## Claims and rights

- The piece is explanatory self-help, not reporting. It makes no statistics, quotations, or historical claims, so no external citation is required; the only recorded source is the user's brief.
- All artwork, sound effects, beds, and underscore are generated procedurally by the bundled engine (`generate_audio_and_sfx.py`) or drawn in SVG in this repository.
- Narration uses a synthetic Microsoft Edge TTS stock voice; no real person's voice or likeness is imitated.
- Captions are generated as `deliverables/subtitles.srt` by the pipeline. No flashing or rapid strobing is used; motion is slow camera drift and simple pops.

## Notes

- The previous starter demo scenes (`Beat01_Starter2D`, `Beat02_Starter3D`) were replaced by this production; their earlier render remains in `doc-video-engine/` and in git history.
- `--auto-pace` is available in the render workflow. The plan sets `allowPause: true` so deliberate on-screen holds are not trimmed, while any narration that runs long still extends its own beat instead of colliding with the next one.
- Technical QA from the build is a technical signal only; it is not editorial approval.
