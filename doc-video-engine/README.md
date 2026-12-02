# Voyager Hybrid Documentary Showcase

This is the complete, rendered Voyager 1 hybrid-documentary showcase project. It is **not** the standalone skill bundle: it is the example production used to demonstrate how the engine can combine authored 3D, animated schematics, cartography, a human control-room scene, and a 3D finale when the script calls for them.

The `src/` folder contains the production project; `examples/` keeps read-only Caesar and Voyager references plus the packaged character-design reference. `deliverables/` contains the final rendered MP4, subtitles, audio mix, storyboard, motion strip, character sheet, and QA reports. Retain these files as benchmark artifacts; do not delete them as ordinary build cache.

## Rebuild

```bash
bash ./setup.sh
npm run typecheck
python3 scripts/build_video.py MainVideo src/audio_plan.json
```

For creative work on a new topic, use the instructions in `AGENTS.md` and `SKILL.md`, run `python3 scripts/new_project.py --title "..."`, and follow the script-first shot-planning and character-design workflow. Automated technical QA is not creative approval. The Caesar character-led reference can be rebuilt independently with `npm run build:caesar`; the script preserves the Voyager starter audio/timings and emits prefixed Caesar QA artifacts. For a clean downloadable agent skill, use the separate `universal-documentary-skill/` project or `universal-documentary-skill.zip`.
