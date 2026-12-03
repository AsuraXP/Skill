#!/usr/bin/env python3
"""Initialize a clean Remotion project, refusing to overwrite work without explicit backup consent."""
from __future__ import annotations

import argparse
import datetime as dt
import filecmp
import json
import shutil
import sys
from pathlib import Path


def project_has_user_data(root: Path) -> list[Path]:
    candidates = [
        root / "src" / "audio_plan.json",
        root / "src" / "timings.json",
        root / "public" / "audio_mix.wav",
        root / "deliverables",
    ]
    scenes = root / "src" / "scenes"
    audio = root / "src" / "audio"
    if scenes.exists():
        candidates.extend(p for p in scenes.iterdir() if p.is_file())
        candidates.extend(p for p in scenes.iterdir() if p.is_dir())
    if audio.exists():
        candidates.extend(p for p in audio.iterdir() if p.is_file())
        candidates.extend(p for p in audio.iterdir() if p.is_dir())

    found = []
    for p in candidates:
        if not p.exists():
            continue
        if p.name == "audio_plan.json":
            # Even an empty plan may contain user-authored title, sources, format, or mix choices.
            # Treat any existing plan as valuable state and require explicit backup consent.
            found.append(p)
        elif p.name == "timings.json":
            try:
                data = json.loads(p.read_text())
                if data.get("beats") or data.get("totalFrames", 0):
                    found.append(p)
            except (OSError, json.JSONDecodeError):
                found.append(p)
        elif p.is_dir():
            if any(p.iterdir()):
                found.append(p)
        elif p.is_file() and p.stat().st_size:
            found.append(p)
    # Stable and unique ordering.
    return sorted(set(found), key=lambda p: str(p))


def make_backup(root: Path, paths: list[Path]) -> Path:
    stamp = dt.datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    backup = root / ".project-backups" / f"before-reset-{stamp}"
    backup.mkdir(parents=True, exist_ok=False)
    try:
        for src in paths:
            rel = src.relative_to(root)
            dst = backup / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            if src.is_dir():
                shutil.copytree(src, dst, dirs_exist_ok=True, copy_function=shutil.copy2)
            else:
                shutil.copy2(src, dst)
        # Verify every copied file byte-for-byte before allowing reset.
        for src in paths:
            rel = src.relative_to(root)
            dst = backup / rel
            if src.is_dir():
                for original in src.rglob("*"):
                    if original.is_file():
                        saved = dst / original.relative_to(src)
                        if not saved.is_file() or not filecmp.cmp(original, saved, shallow=False):
                            raise OSError(f"Backup verification failed: {original}")
            elif not dst.is_file() or not filecmp.cmp(src, dst, shallow=False):
                raise OSError(f"Backup verification failed: {src}")
        return backup
    except Exception:
        shutil.rmtree(backup, ignore_errors=True)
        raise


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--title", default="New Video Project", help="Title for the new audio plan")
    parser.add_argument(
        "--archive-existing", action="store_true",
        help="Explicitly back up detected project state under .project-backups/ before replacing it",
    )
    args = parser.parse_args()

    existing = project_has_user_data(root)
    if existing and not args.archive_existing:
        print("Refusing to reset: project data already exists:", file=sys.stderr)
        for p in existing:
            print(f"  - {p.relative_to(root)}", file=sys.stderr)
        print("Nothing was changed. Review the files, then either work in a separate copy or, with user approval, rerun with --archive-existing.", file=sys.stderr)
        return 2

    if existing:
        try:
            backup = make_backup(root, existing)
        except Exception as exc:
            print(f"Backup failed; reset aborted without deleting project files: {exc}", file=sys.stderr)
            return 3
        print(f"Verified backup created before reset: {backup.relative_to(root)}")

    scenes = root / "src" / "scenes"
    audio = root / "src" / "audio"
    deliverables = root / "deliverables"
    public_mix = root / "public" / "audio_mix.wav"
    for folder in (scenes, audio, deliverables):
        shutil.rmtree(folder, ignore_errors=True)
        folder.mkdir(parents=True, exist_ok=True)
    public_mix.unlink(missing_ok=True)

    plan = {
        "title": args.title,
        "language": "und",
        "fps": 30,
        "width": 1920,
        "height": 1080,
        "sources": [],
        "ambientBed": "none",
        "underscore": "none",
        "beats": [],
    }
    (root / "src" / "audio_plan.json").write_text(json.dumps(plan, indent=2) + "\n")
    timings = {"fps": 30, "durationSeconds": 0, "totalFrames": 0, "beats": [], "loudnessPerFrame": []}
    (root / "src" / "timings.json").write_text(json.dumps(timings, indent=2) + "\n")

    print(f"Initialized clean project workspace for {args.title!r}.")
    print("Next: write the requested script and proportionate visual plan; only produce a video if requested.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
