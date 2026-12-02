#!/usr/bin/env python3
"""Package the complete workshop; optionally create a separate standalone skill ZIP."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import zipfile
from pathlib import Path

HOME = Path('/home/user')
EXCLUDED_DIRS = {
    '.git', '.cache', '.venv', '.project-backups', 'node_modules', '__pycache__',
    '.mypy_cache', '.pytest_cache', '.ruff_cache', '.tox', '.nox',
    '.next', '.nuxt', '.output', '.parcel-cache', '.playwright-cli',
    '.svelte-kit', '.turbo', '.vite', 'build', 'coverage', 'dist',
    'out', 'target',
}
EXCLUDED_SUFFIXES = {'.pyc', '.pyo', '.log', '.tmp', '.swp'}
SOURCES = [
    (HOME / 'skill', 'skill'),
    (HOME / 'doc-video-engine', 'voyager-showcase'),
    (HOME / 'doc-video-test', 'nvidia-character-3d-benchmark'),
]


def included_files(root: Path):
    for current, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in EXCLUDED_DIRS)
        for name in sorted(files):
            path = Path(current) / name
            if path.suffix.lower() in EXCLUDED_SUFFIXES or name in {'.DS_Store', 'Thumbs.db'}:
                continue
            yield path


def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def build_archive(output: Path, roots: list[tuple[Path, str]], label: str, include_readme: bool, extra_files: list[tuple[Path, str]] | None = None) -> dict:
    files = []
    for root, prefix in roots:
        for source in included_files(root):
            files.append((source, f'{prefix}/{source.relative_to(root).as_posix()}'))
    if extra_files:
        for source, archive_path in extra_files:
            if not source.is_file():
                raise FileNotFoundError(f'Required archive source is missing: {source}')
            files.append((source, archive_path))
    if include_readme:
        files.append((HOME / 'WORKSHOP_README.md', 'README.md'))
    entries = [{'path': arc, 'bytes': src.stat().st_size, 'sha256': digest(src)} for src, arc in files]
    manifest = {
        'archive': label,
        'projects': [prefix for _, prefix in roots],
        'excludedGeneratedDirectories': sorted(EXCLUDED_DIRS),
        'files': entries,
    }
    manifest_bytes = (json.dumps(manifest, indent=2, ensure_ascii=False) + '\n').encode()
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED, compresslevel=6, allowZip64=True) as zf:
        for (source, arc), entry in zip(files, entries):
            info = zipfile.ZipInfo(arc)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (source.stat().st_mode & 0xFFFF) << 16
            with source.open('rb') as f:
                zf.writestr(info, f.read(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
        zf.writestr('MANIFEST.json', manifest_bytes, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
    output.with_suffix('.manifest.json').write_bytes(manifest_bytes)
    with zipfile.ZipFile(output) as zf:
        bad = zf.testzip()
        if bad:
            raise RuntimeError(f'ZIP verification failed at {bad}')
    return {'archive': str(output), 'bytes': output.stat().st_size, 'files': len(files), 'sha256': digest(output)}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--include-skill-zip', action='store_true', help='Also write a separate standalone skill archive')
    args = parser.parse_args()
    result = {'workshop': build_archive(HOME / 'skill-workshop.zip', SOURCES, 'skill_workshop', True)}
    skill_zip = HOME / 'skill.zip'
    skill_manifest = HOME / 'skill.manifest.json'
    if args.include_skill_zip:
        result['skill'] = build_archive(skill_zip, [SOURCES[0]], 'standalone_skill', False)
    else:
        skill_zip.unlink(missing_ok=True)
        skill_manifest.unlink(missing_ok=True)
        result['standaloneSkillZip'] = 'omitted; included in workshop ZIP (use --include-skill-zip to create separately)'
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
