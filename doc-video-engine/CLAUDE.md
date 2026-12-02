# Claude Code / Agent Entry Point

Follow `AGENTS.md` and `SKILL.md` for every video request. Use Autopilot by default. **The script determines the visual mix; QA and examples do not impose one.**

1. Build a beat-by-beat shot plan before coding. Use the bundled `examples/character_design_reference/` when people matter, and create bespoke, recognizable story characters at the Jensen/Chris craft level. Never replace a required character with a profile avatar or generic unchanged rig. Use charts only for actual data; diagrams for mechanisms; places, objects, people, and actions where they best express the line. No quotas.
2. Calibrate to examples by task: character design reference for authored characters, `caesar_demo` for one history treatment, `voyager_demo` for one science/space treatment, starter scenes for engine usage. Do not copy their style balance wholesale.
3. Research/fact-check; reset scenes using `python3 scripts/new_project.py --title "<Topic>"`; create the plan, character sheet where relevant, `src/audio_plan.json`, and bespoke scene TSX.
4. Build with `python3 scripts/build_video.py MainVideo src/audio_plan.json`. Fix technical/readability/continuity errors, but do not add irrelevant shapes, charts, parallax layers, or motion merely to silence a numeric heuristic.
5. Inspect storyboard and motion strip against the script. Confirm story-required characters are distinctive, visible, acting, and consistent; ensure the visual forms change when the story warrants, and no chart/graphic template dominates for convenience. Automated QA passing is not creative approval.
6. Deliver `final_video.mp4` and `subtitles.srt` with the QA/contact-sheet artifacts.
