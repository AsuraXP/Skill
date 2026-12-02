#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

VENV_DIR="$ROOT_DIR/.venv"
CACHE_DIR="$ROOT_DIR/.cache"
VOICES_DIR="${PIPER_VOICES_DIR:-$CACHE_DIR/voices}"

mkdir -p "$CACHE_DIR/voices" "$CACHE_DIR/vo_cache" "$CACHE_DIR/work" "$CACHE_DIR/tmp" "$CACHE_DIR/xdg" "$CACHE_DIR/npm"
export PIP_CACHE_DIR="$CACHE_DIR/pip"
export TMPDIR="$CACHE_DIR/tmp"
export TEMP="$CACHE_DIR/tmp"
export TMP="$CACHE_DIR/tmp"
export XDG_CACHE_HOME="$CACHE_DIR/xdg"
export npm_config_cache="$CACHE_DIR/npm"

DOWNLOAD_VOICES=0
DOWNLOAD_ALL=0
INSTALL_PIPER=0
INSTALL_KOKORO=0
for arg in "$@"; do
  case "$arg" in
    --voices) DOWNLOAD_VOICES=1; INSTALL_PIPER=1 ;;
    --all-voices) DOWNLOAD_VOICES=1; DOWNLOAD_ALL=1; INSTALL_PIPER=1 ;;
    --piper) INSTALL_PIPER=1 ;;
    --kokoro) INSTALL_KOKORO=1 ;;
    -h|--help)
      echo "Usage: bash ./setup.sh [--piper] [--voices|--all-voices] [--kokoro]"
      echo "Default installs Edge TTS and runtime dependencies; Piper packs and Kokoro are optional."
      exit 0
      ;;
    *) echo "Unknown option: $arg" >&2; exit 2 ;;
  esac
done

echo "==> [1/5] Checking system packages (ffmpeg, Chromium shared libs, fonts)..."
if command -v apt-get >/dev/null 2>&1; then
  MISSING_APT=()
  for pkg in ffmpeg fonts-liberation libnss3 libnspr4 libgbm1; do
    dpkg -s "$pkg" >/dev/null 2>&1 || MISSING_APT+=("$pkg")
  done
  if [[ ${#MISSING_APT[@]} -gt 0 ]]; then
    echo "Installing missing apt packages: ${MISSING_APT[*]}"
    if [[ $EUID -eq 0 ]]; then
      apt-get update && apt-get install -y --no-install-recommends "${MISSING_APT[@]}"
    elif command -v sudo >/dev/null 2>&1; then
      sudo apt-get update && sudo apt-get install -y --no-install-recommends "${MISSING_APT[@]}"
    else
      echo "WARN: Please install manually: ${MISSING_APT[*]}" >&2
    fi
  else
    echo "All required apt packages already installed."
  fi
elif [[ "$(uname)" == "Darwin" ]]; then
  if ! command -v ffmpeg >/dev/null 2>&1; then
    echo "Please install ffmpeg first: brew install ffmpeg" >&2
    exit 1
  fi
fi

echo "==> [2/5] Setting up project-local Python .venv (Edge TTS, numpy, scipy, pillow)..."
if [[ -x "$VENV_DIR/bin/python" ]]; then
  VENV_PY="$VENV_DIR/bin/python"
elif [[ -x "$VENV_DIR/Scripts/python.exe" ]]; then
  VENV_PY="$VENV_DIR/Scripts/python.exe"
else
  if ! python3 -m venv "$VENV_DIR" 2>/dev/null; then
    rm -rf "$VENV_DIR"
    if command -v apt-get >/dev/null 2>&1; then
      PY_VER="$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')"
      echo "Installing python${PY_VER}-venv..."
      if [[ $EUID -eq 0 ]]; then
        apt-get update && apt-get install -y --no-install-recommends "python${PY_VER}-venv"
      elif command -v sudo >/dev/null 2>&1; then
        sudo apt-get update && sudo apt-get install -y --no-install-recommends "python${PY_VER}-venv"
      fi
    fi
    python3 -m venv "$VENV_DIR"
  fi
  if [[ -x "$VENV_DIR/bin/python" ]]; then
    VENV_PY="$VENV_DIR/bin/python"
  else
    VENV_PY="$VENV_DIR/Scripts/python.exe"
  fi
fi

if ! "$VENV_PY" -c "import edge_tts, numpy, scipy, PIL" >/dev/null 2>&1; then
  "$VENV_PY" -m pip install --no-cache-dir edge-tts numpy scipy pillow
else
  echo "Project-local .venv base Python packages already installed."
fi
if [[ $INSTALL_PIPER -eq 1 ]] && ! "$VENV_PY" -c "import piper" >/dev/null 2>&1; then
  "$VENV_PY" -m pip install --no-cache-dir piper-tts
fi
if [[ $INSTALL_KOKORO -eq 1 ]] && ! "$VENV_PY" -c "import kokoro" >/dev/null 2>&1; then
  "$VENV_PY" -m pip install --no-cache-dir kokoro
fi

echo "==> [3/5] Installing Node / Remotion dependencies into ./node_modules..."
if [[ ! -d node_modules/@remotion/cli ]]; then
  if [[ -f package-lock.json ]]; then
    npm ci --cache "$CACHE_DIR/npm"
  else
    npm install --cache "$CACHE_DIR/npm"
  fi
  rm -rf "$CACHE_DIR/npm"
else
  echo "node_modules already present."
fi

echo "==> [4/5] Ensuring Remotion headless browser inside ./node_modules/.remotion..."
npx remotion browser ensure || true

if [[ $DOWNLOAD_VOICES -eq 1 ]]; then
  if [[ $INSTALL_PIPER -eq 0 ]]; then
    echo "ERROR: Piper voice packs require the optional Piper runtime; rerun with --voices or --all-voices." >&2
    exit 2
  fi
  echo "==> [5/5] Downloading optional English Piper voice packs into $VOICES_DIR..."
  mkdir -p "$VOICES_DIR"
  VOICES=(en_US-ryan-medium en_US-lessac-medium)
  if [[ $DOWNLOAD_ALL -eq 1 ]]; then
    VOICES=(en_US-ryan-medium en_US-lessac-medium en_US-joe-medium en_US-amy-medium en_GB-alan-medium en_GB-jenny_dioco-medium)
  fi
  for v in "${VOICES[@]}"; do
    if [[ ! -f "$VOICES_DIR/${v}.onnx" ]]; then
      "$VENV_PY" -m piper.download_voices --download-dir "$VOICES_DIR" "$v"
    else
      echo "Voice already cached: $v"
    fi
  done
else
  echo "==> [5/5] Skipping optional Piper voice packs. Edge TTS Brian is the default; Kokoro can be enabled with --kokoro."
fi

rm -rf "$CACHE_DIR/tmp"/* 2>/dev/null || true

echo ""
echo "Setup complete (all Python/Node/voice caches isolated inside $ROOT_DIR)!"
echo "Voice setup: Edge TTS is online; use --kokoro for Kokoro or --voices/--all-voices for optional Piper voices."
echo "Test the pipeline with:"
echo "  cd \"$ROOT_DIR\" && python3 scripts/build_video.py MainVideo src/audio_plan.json"
