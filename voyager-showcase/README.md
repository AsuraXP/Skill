# Voyager Hybrid Video Showcase

This is the complete, rendered Voyager 1 hybrid video showcase project. It is **not** the standalone skill bundle: it is the example production used to demonstrate how the engine can combine authored 3D, animated schematics, cartography, a human control-room scene, and a 3D finale when the script calls for them.

The `src/` folder contains the production project; `examples/` keeps read-only Caesar and Voyager references plus the packaged character-design reference. `deliverables/` contains the final rendered MP4, subtitles, audio mix, storyboard, motion strip, character sheet, and QA reports. Retain these files as benchmark artifacts; do not delete them as ordinary build cache.

## Rebuild

```bash
bash ./setup.sh
npm run typecheck
python3 scripts/build_video.py MainVideo src/audio_plan.json
```

For creative work, start from the brief; the Remotion engine is optional and examples are not a required style. The reset helper refuses to replace existing work unless `--archive-existing` is used after user approval. Technical QA is not fact-checking or editorial approval. The Caesar reference can be rebuilt with `npm run build:caesar`; it preserves the Voyager starter audio/timings and emits prefixed QA artifacts. The style-neutral skill is packaged as `skill/` in the workshop archive.
