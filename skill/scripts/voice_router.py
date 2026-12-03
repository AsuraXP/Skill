"""Voice aliases, provider routing, and shared deterministic narration cache."""
from __future__ import annotations

import asyncio
import hashlib
import importlib.util
import os
import re
import subprocess
import sys
import tempfile
import wave
from dataclasses import dataclass

import numpy as np

SR = 44100
VOICES_DIR = os.environ.get("PIPER_VOICES_DIR", os.path.join(os.path.dirname(__file__), "..", ".cache", "voices"))
CACHE_DIR = os.environ.get("PIPER_CACHE_DIR", os.path.join(os.path.dirname(__file__), "..", ".cache", "vo_cache"))
PIPER_MODELS = {
    "ryan": ("en-US", "en_US-ryan-medium"),
    "lessac": ("en-US", "en_US-lessac-medium"),
    "joe": ("en-US", "en_US-joe-medium"),
    "amy": ("en-US", "en_US-amy-medium"),
    "alan": ("en-GB", "en_GB-alan-medium"),
    "jenny": ("en-GB", "en_GB-jenny_dioco-medium"),
}
EDGE_DEFAULT_VOICE = "en-US-BrianMultilingualNeural"
KOKORO_DEFAULT_FEMALE = "af_heart"
KOKORO_VOICE_LANGUAGES = {
    "af": "en-US", "am": "en-US", "bf": "en-GB", "bm": "en-GB",
    "ef": "es-ES", "em": "es-ES", "ff": "fr-FR", "fm": "fr-FR",
    "hf": "hi-IN", "hm": "hi-IN", "if": "it-IT", "im": "it-IT",
    "jf": "ja-JP", "jm": "ja-JP", "pf": "pt-BR", "pm": "pt-BR",
    "zf": "zh-CN", "zm": "zh-CN",
}
KOKORO_LANG_CODES = {"en-US": "a", "en-GB": "b", "es-ES": "e", "fr-FR": "f", "hi-IN": "h", "it-IT": "i", "ja-JP": "j", "pt-BR": "p", "zh-CN": "z"}


@dataclass(frozen=True)
class VoiceSelection:
    provider: str
    name: str
    language: str


def resolve_voice(requested: str | None = None) -> VoiceSelection:
    raw = (requested or "brian").strip()
    key = raw.lower()
    if key in {"brian", "male", "edge-brian", "edge:brian"}:
        return VoiceSelection("edge", EDGE_DEFAULT_VOICE, "en-US")
    if key in {"female", "kokoro", "af_heart", "kokoro:af_heart"}:
        return VoiceSelection("kokoro", KOKORO_DEFAULT_FEMALE, "en-US")
    if key.startswith("edge:"):
        voice = raw.split(":", 1)[1].strip()
        match = re.match(r"^([a-z]{2,3}-[A-Za-z]{2,4})-", voice)
        if not match:
            raise ValueError(f"Edge voice must include a locale, e.g. edge:en-US-BrianMultilingualNeural; got {raw!r}")
        return VoiceSelection("edge", voice, match.group(1))
    if key.startswith("kokoro:"):
        return _kokoro_selection(raw.split(":", 1)[1].strip())
    if key.startswith("piper:"):
        return _piper_selection(raw.split(":", 1)[1].strip())
    if key in PIPER_MODELS:  # backward compatibility for existing plans
        return _piper_selection(key)
    if key.startswith(tuple(f"{p}_" for p in KOKORO_VOICE_LANGUAGES)):
        return _kokoro_selection(raw)
    raise ValueError(f"Unknown voice preset {raw!r}. Use brian, female/af_heart, edge:<locale-voice>, kokoro:<voice>, or piper:<voice>.")


def _piper_selection(voice: str) -> VoiceSelection:
    key = voice.lower()
    lang, _ = PIPER_MODELS.get(key, ("", ""))
    if not lang:
        raise ValueError(f"Unknown Piper voice {voice!r}; known voices: {', '.join(PIPER_MODELS)}")
    return VoiceSelection("piper", key, lang)


def _kokoro_selection(voice: str) -> VoiceSelection:
    language = KOKORO_VOICE_LANGUAGES.get(voice[:2].lower())
    if not language:
        raise ValueError(f"Unsupported Kokoro voice {voice!r}; choose a known voice such as af_heart.")
    return VoiceSelection("kokoro", voice, language)


def voice_language_error(project_language: str, selection: VoiceSelection) -> str | None:
    lang = (project_language or "und").replace("_", "-").lower()
    if lang in {"", "und", "unknown"}:
        return "Set the project's language before synthesizing narration."
    parts, voice_parts = lang.split("-"), selection.language.lower().split("-")
    if parts[0] != voice_parts[0] or (len(parts) > 1 and len(voice_parts) > 1 and parts[1] != voice_parts[1]):
        return f"Voice {selection.name} is for {selection.language}, not project language {project_language}. Choose a matching voice or provide a localized externalVoiceWav."
    return None


def provider_available(provider: str) -> bool:
    module = {"edge": "edge_tts", "kokoro": "kokoro", "piper": "piper"}.get(provider)
    if not module:
        return False
    try:
        return importlib.util.find_spec(module) is not None
    except (ImportError, ValueError):
        return module in sys.modules


def install_hint(provider: str) -> str:
    return {
        "edge": "run bash ./setup.sh (Edge TTS needs internet during first synthesis)",
        "kokoro": "run bash ./setup.sh --kokoro (Kokoro downloads model weights on first use)",
        "piper": "run bash ./setup.sh --piper, or --voices to also download the default Piper packs",
    }.get(provider, "install the selected speech provider")


def cache_key(selection: VoiceSelection, text: str, length_scale: float) -> str:
    signature = f"voice-cache-v3|{selection.provider}|{selection.name}|{selection.language}|{length_scale:.3f}|{text.strip()}"
    return hashlib.sha256(signature.encode("utf-8")).hexdigest()[:24]


def _write_normalized_wav(path: str, pcm: np.ndarray, source_sr: int) -> None:
    pcm = np.asarray(pcm, dtype=np.float32).reshape(-1)
    if source_sr != SR and len(pcm):
        n_dst = max(1, round(len(pcm) * SR / source_sr))
        pcm = np.interp(np.linspace(0, len(pcm) - 1, n_dst), np.arange(len(pcm)), pcm).astype(np.float32)
    if len(pcm):
        nz = np.flatnonzero(np.abs(pcm) > 0.012)
        if len(nz):
            pad = int(0.028 * SR)
            pcm = pcm[max(0, nz[0] - pad):min(len(pcm), nz[-1] + pad + 1)]
        peak = float(np.max(np.abs(pcm))) + 1e-6
        pcm = pcm / peak * 0.84
        fade = min(int(0.01 * SR), len(pcm) // 4)
        if fade > 1:
            pcm[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
            pcm[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes((np.clip(pcm, -0.99, 0.99) * 32767).astype(np.int16).tobytes())


def _synthesize_raw(selection: VoiceSelection, text: str, length_scale: float, raw_path: str) -> tuple[np.ndarray, int]:
    if selection.provider == "edge":
        import edge_tts
        rate = round((1.0 / length_scale - 1.0) * 100)
        rate_text = f"{rate:+d}%"
        async def run():
            await edge_tts.Communicate(text, selection.name, rate=rate_text).save(raw_path)
        asyncio.run(run())
        wav_path = raw_path + ".wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw_path, "-ac", "1", "-ar", str(SR), wav_path], check=True)
        with wave.open(wav_path, "rb") as wf:
            data = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
            source_sr = wf.getframerate()
        return data, source_sr
    if selection.provider == "kokoro":
        from kokoro import KPipeline
        lang_code = KOKORO_LANG_CODES[selection.language]
        pipeline = KPipeline(lang_code=lang_code)
        pieces = []
        for _graphemes, _phonemes, audio in pipeline(text, voice=selection.name, speed=1.0 / length_scale):
            if audio is not None:
                pieces.append(np.asarray(audio, dtype=np.float32).reshape(-1))
        if not pieces:
            raise RuntimeError("Kokoro returned no speech audio for this line")
        return np.concatenate(pieces), 24000
    if selection.provider == "piper":
        from piper.config import SynthesisConfig
        from piper.voice import PiperVoice
        _, model = PIPER_MODELS[selection.name]
        model_path = os.path.join(VOICES_DIR, model + ".onnx")
        if not os.path.exists(model_path):
            os.makedirs(VOICES_DIR, exist_ok=True)
            subprocess.run([sys.executable, "-m", "piper.download_voices", "--download-dir", VOICES_DIR, model], check=True)
        voice = PiperVoice.load(model_path)
        with wave.open(raw_path, "wb") as wf:
            voice.synthesize_wav(text, wf, syn_config=SynthesisConfig(length_scale=length_scale))
        with wave.open(raw_path, "rb") as wf:
            data = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
            source_sr = wf.getframerate()
        return data, source_sr
    raise ValueError(f"Unsupported voice provider {selection.provider!r}")


def synthesize_cached_wav(selection: VoiceSelection, text: str, length_scale: float = 1.02) -> str:
    os.makedirs(CACHE_DIR, exist_ok=True)
    final_path = os.path.join(CACHE_DIR, cache_key(selection, text, length_scale) + ".wav")
    if os.path.isfile(final_path):
        return final_path
    if not provider_available(selection.provider):
        raise RuntimeError(f"Voice provider '{selection.provider}' is not installed; {install_hint(selection.provider)}")
    raw_fd, raw_path = tempfile.mkstemp(prefix="voice-", suffix=".mp3" if selection.provider == "edge" else ".wav", dir=CACHE_DIR)
    os.close(raw_fd)
    try:
        data, source_sr = _synthesize_raw(selection, text, length_scale, raw_path)
        _write_normalized_wav(final_path, data, source_sr)
    finally:
        for path in (raw_path, raw_path + ".wav"):
            try: os.remove(path)
            except FileNotFoundError: pass
    return final_path
