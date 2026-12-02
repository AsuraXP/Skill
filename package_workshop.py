#!/usr/bin/env python3
"""Rebuild the skill ZIP and complete workshop ZIP from the current workspace sources."""
from __future__ import annotations

import hashlib
import json
import os
import zipfile
from pathlib import Path

HOME = Path('/home/user')
EXCLUDED_DIRS = {
    '.git', '.cache', '.venv', 'node_modules', '__pycache__',
    '.mypy_cache', '.pytest_cache', '.ruff_cache', '.tox', '.nox',
    '.next', '.nuxt', '.output', '.parcel-cache', '.playwright-cli',
    '.svelte-kit', '.turbo', '.vite', 'build', 'coverage', 'dist',
    'out', 'target',
}
EXCLUDED_SUFFIXES = {'.pyc', '.pyo', '.log', '.tmp', '.swp'}

SOURCES = [
    (HOME / 'universal-documentary-skill', 'universal-documentary-skill'),
    (HOME / 'doc-video-engine', 'voyager-showcase'),
    (HOME / 'doc-video-test', 'nvidia-character-3d-benchmark'),
]


def included_files(root: Path):
    for current, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in EXCLUDED_DIRS)
        for name in sorted(files):
            p = Path(current) / name
            if p.suffix.lower() in EXCLUDED_SUFFIXES:
                continue
            if name in {'.DS_Store', 'Thumbs.db'}:
                continue
            yield p


def file_digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def archive(output: Path, roots: list[tuple[Path, str]], add_original: bool, label: str) -> dict:
    files = []
    for root, prefix in roots:
        for p in included_files(root):
            rel = p.relative_to(root).as_posix()
            files.append((p, f'{prefix}/{rel}'))
    if add_original:
        original = HOME / 'uploads' / 'SKILL.md'
        if original.exists():
            files.append((original, 'source-material/SKILL.original.md'))
    readme = HOME / 'WORKSHOP_README.md'
    if label == 'complete_workshop':
        files.append((readme, 'README.md'))

    entries = []
    for src, arcname in files:
        entries.append({
            'path': arcname,
            'bytes': src.stat().st_size,
            'sha256': file_digest(src),
        })
    manifest = {
        'archive': label,
        'projects': [prefix for _, prefix in roots],
        'excludedGeneratedDirectories': sorted(EXCLUDED_DIRS),
        'files': entries,
    }
    manifest_bytes = (json.dumps(manifest, indent=2, ensure_ascii=False) + '\n').encode()

    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6, allowZip64=True) as zf:
        for (src, arcname), entry in zip(files, entries):
            info = zipfile.ZipInfo(arcname)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (src.stat().st_mode & 0xFFFF) << 16
            with src.open('rb') as f:
                zf.writestr(info, f.read(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
        zf.writestr('MANIFEST.json', manifest_bytes, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)

    sidecar = output.with_suffix('.manifest.json')
    sidecar.write_bytes(manifest_bytes)
    with zipfile.ZipFile(output) as zf:
        bad = zf.testzip()
        if bad:
            raise RuntimeError(f'ZIP verification failed at {bad}')
    return {
        'archive': str(output),
        'bytes': output.stat().st_size,
        'files': len(files),
        'manifest': str(sidecar),
        'sha256': file_digest(output),
    }


def main():
    skill = SOURCES[0]
    full = archive(HOME / 'universal-documentary-skill.zip', [skill], False, 'standalone_skill')
    complete = archive(
        HOME / 'universal-documentary-workshop.zip',
        SOURCES,
        True,
        'complete_workshop',
    )
    print(json.dumps({'skill': full, 'workshop': complete}, indent=2))


if __name__ == '__main__':
    main()
