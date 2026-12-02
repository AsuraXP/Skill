#!/usr/bin/env python3
"""Build the self-contained Caesar reference without clobbering the starter project.

Creates a separate composition render and prefixed QA artifacts. Temporary generator
outputs that normally target the project-wide starter paths are restored on exit.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLAN = Path("examples/caesar_demo/audio_plan.json")
OUTPUTS = {
    "deliverables/subtitles.srt": "deliverables/caesar_showcase.srt",
    "deliverables/qa_report.json": "deliverables/caesar_qa_report.json",
    "deliverables/storyboard_contact_sheet.png": "deliverables/caesar_storyboard_contact_sheet.png",
    "deliverables/motion_strip_5fps.png": "deliverables/caesar_motion_strip_5fps.png",
    "deliverables/layout_audit.json": "deliverables/caesar_layout_audit.json",
    "deliverables/plan_audit.json": "deliverables/caesar_plan_audit.json",
}


def run(cmd: list[str]) -> None:
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=ROOT, check=True)


def main() -> int:
    os.chdir(ROOT)
    managed = [
        Path("public/audio_mix.wav"),
        Path("src/timings.json"),
        Path("examples/caesar_demo/timings.json"),
        Path("public/caesar_audio_mix.wav"),
        *[Path(p) for p in OUTPUTS],
    ]
    with tempfile.TemporaryDirectory(prefix="caesar-build-backup-") as tmp_name:
        tmp = Path(tmp_name)
        backup: dict[Path, Path | None] = {}
        for path in managed:
            if path.exists():
                dest = tmp / path
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(path, dest)
                backup[path] = dest
            else:
                backup[path] = None

        try:
            run([sys.executable, "scripts/audit_plan.py", str(PLAN), "--strict"])
            run([sys.executable, "scripts/generate_audio_and_sfx.py", str(PLAN)])
            shutil.copy2("src/timings.json", "examples/caesar_demo/timings.json")
            shutil.copy2("public/audio_mix.wav", "public/caesar_audio_mix.wav")

            bundle = Path(".cache/caesar_remotion_bundle")
            shutil.rmtree(bundle, ignore_errors=True)
            run(["npx", "remotion", "bundle", "examples/caesar_demo/index.ts", "--out-dir", str(bundle)])
            run([
                "node", "scripts/audit_layout.cjs", "CaesarShowcase", str(PLAN),
                str(bundle), "--strict",
            ])
            run([
                "npx", "remotion", "render", str(bundle), "CaesarShowcase",
                "deliverables/caesar_showcase.mp4", "--codec=h264", "--concurrency=1",
            ])
            run([
                sys.executable, "scripts/audit_render.py", "deliverables/caesar_showcase.mp4",
                str(PLAN), "--strict",
            ])

            for generated, named in OUTPUTS.items():
                src = Path(generated)
                if src.exists():
                    Path(named).parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(src, named)
            return 0
        finally:
            for path, saved in backup.items():
                if saved is None:
                    path.unlink(missing_ok=True)
                else:
                    path.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(saved, path)


if __name__ == "__main__":
    raise SystemExit(main())
