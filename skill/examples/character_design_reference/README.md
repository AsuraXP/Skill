# Character Design Reference (Style Calibration)

This is the Jensen/Chris character craft reference ported from the original benchmark into the distributable skill. It exists so a new agent can actually inspect the example after unzipping the skill.

- `StickCharacter.tsx` contains the custom illustrated rig: facial features and expressions, signature hair/glasses, layered outfits, pose/gesture acting, mouth shapes, shading, and light response.
- `CharacterSheet.tsx` shows repeated views, expressions, poses, identity cues, and design notes. `Root.tsx` + `index.ts` make it directly previewable/renderable with Remotion.

Render or preview the sheet from the skill root:

```bash
npx remotion still examples/character_design_reference/index.ts CharacterReferenceSheet deliverables/character_reference_sheet.png
npx remotion studio examples/character_design_reference/index.ts
```

## Required use

Treat this as an **art-direction reference and adaptable rig pattern**, not a default cast. For each new project:

1. Decide from the script which people need to appear on screen. Never force a person into a data-only beat, and never omit a story-driving person just because a chart is easier.
2. Create new project-specific character profiles/rigs. Replace name, face/hair, wardrobe, signature cues, palette, accessories, and acting beats. Do not depict Jensen/Chris unless the story is actually about them.
3. Make a character sheet before scene coding. Lock front/three-quarter/side views, silhouette, wardrobe details, expressions, poses, and scale. Use the sheet to preserve identity in every scene.
4. Put the character in the actual story: a designed location, interacting with a meaningful object/person, and framed to serve the narration. No profile-icon placeholder or unchanged generic avatar as the finished character.
5. Do not paste the whole sheet into the final video. It is a production tool; use individual character components in scenes.

The component accepts dry-voice RMS values with `loudnessPerFrame`; it no longer imports another project's timings file. Use the target project's own generated `src/timings.json` values for lip-sync.
