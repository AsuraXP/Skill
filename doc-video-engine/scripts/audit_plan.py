#!/usr/bin/env python3
"""
Pre-Render Script, Pacing, Composition Wiring, Remotion Safety & Craft Auditor (--auto-pace, --strict).
Synthesizes Piper VO into a shared deterministic cache (VO_CACHE_DIR) so generate_audio_and_sfx.py
reuses the exact same WAV files with 0.000s duration drift.
"""
import argparse, glob, hashlib, json, math, os, re, subprocess, sys, wave

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
_VENV_PY = next(
    (
        p
        for p in (
            os.path.join(REPO_ROOT, ".venv", "bin", "python"),
            os.path.join(REPO_ROOT, ".venv", "Scripts", "python.exe"),
        )
        if os.path.isfile(p)
    ),
    None,
)
if (
    _VENV_PY
    and os.environ.get("_DOC_ENGINE_VENV_EXEC") != "1"
    and os.path.realpath(sys.prefix) != os.path.realpath(os.path.join(REPO_ROOT, ".venv"))
):
    os.environ["_DOC_ENGINE_VENV_EXEC"] = "1"
    if os.name == "nt":
        raise SystemExit(subprocess.call([_VENV_PY] + sys.argv))
    os.execv(_VENV_PY, [_VENV_PY] + sys.argv)

import numpy as np
from piper.voice import PiperVoice
from piper.config import SynthesisConfig

SR = 44100
VO_DIR = os.environ.get("PIPER_VOICES_DIR", os.path.join(REPO_ROOT, ".cache", "voices"))
VO_CACHE_DIR = os.environ.get("PIPER_CACHE_DIR", os.path.join(REPO_ROOT, ".cache", "vo_cache"))

VOICE_REGISTRY = {
    "ryan": "en_US-ryan-medium",
    "lessac": "en_US-lessac-medium",
    "joe": "en_US-joe-medium",
    "amy": "en_US-amy-medium",
    "alan": "en_GB-alan-medium",
    "jenny": "en_GB-jenny_dioco-medium",
}

VALID_AMBIENT_BEDS = {
    "none",
    "room_tone",
    "wind_open",
    "water_flow",
    "city_rain",
    "crowd_murmur",
    "electronic_hum",
    "fire_crackle",
}

VALID_UNDERSCORES = {
    "none",
    "tension_pulse",
    "wonder_pad",
    "investigative_pluck",
    "driving_tech",
}

VALID_SFX_KINDS = {
    "whoosh",
    "click",
    "typewriter",
    "thud",
    "chime",
    "riser",
    "sub_drop",
    "ui_pop",
    "paper_flip",
    "water_splash",
    "metallic_ring",
    "telemetry_ping",
    "radar_sweep",
    "lock_chord",
    "custom_wav",
}

BUNDLED_FONT_TOKENS = (
    "Barlow Condensed",
    "EditorialSerif",
    "Liberation Serif",
    "TechMono",
    "Liberation Mono",
    "Patrick Hand",
    "Caveat",
    "Permanent Marker",
    "monospace",
)

UNBUNDLED_FONT_PAT = re.compile(
    r"fontFamily\s*[:=]\s*['\"]?\s*['\"]?(Inter|Roboto|Helvetica|Montserrat|Poppins|Open Sans|Lato|Arial|Nunito|Space Grotesk)\b",
    re.I,
)


def load_voices_for_plan(plan=None):
    os.makedirs(VO_DIR, exist_ok=True)
    needed = {"ryan", "lessac"}
    if plan:
        for b in plan.get("beats", []):
            if b.get("words") and not b.get("externalVoiceWav"):
                needed.add(b.get("voice", "ryan"))
    voices = {}
    for key in sorted(needed):
        model = VOICE_REGISTRY.get(key, key)
        onnx_path = os.path.join(VO_DIR, f"{model}.onnx")
        if not os.path.exists(onnx_path) and key in VOICE_REGISTRY:
            print(f"Downloading Piper voice '{key}' ({model}) into {VO_DIR}...")
            subprocess.run([sys.executable, "-m", "piper.download_voices", "--download-dir", VO_DIR, model], check=False)
        if os.path.exists(onnx_path):
            voices[key] = PiperVoice.load(onnx_path)
    return voices

AI_SLOP_PATTERNS = [
    r"\bin this video\b",
    r"\blet'?s dive\b",
    r"\bwelcome back\b",
    r"\bas you can see\b",
    r"\bit is important to note\b",
    r"\bin conclusion\b",
    r"\bmoreover\b",
    r"\bfurthermore\b",
    r"\bdelve into\b",
    r"\bgame[- ]changer\b",
]

TTS_ARTIFACT_PATTERNS = [
    (r"(\*\*|__|```|`)", "markdown formatting symbols"),
    (r"https?://", "raw URL"),
    (r"<[a-zA-Z/][^>]*>", "HTML tag"),
]


def count_syllables(word):
    w = re.sub(r"[^a-z]", "", word.lower())
    if not w:
        return 0
    if len(w) <= 3:
        return 1
    w = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", w)
    w = re.sub(r"^y", "", w)
    groups = re.findall(r"[aeiouy]{1,2}", w)
    return max(1, len(groups))


def measure_wav_sec(path):
    with wave.open(path, "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def cache_key(voice_key, text, length_scale):
    sig = f"v2|{voice_key}|{length_scale:.3f}|{text.strip()}"
    return hashlib.sha256(sig.encode("utf-8")).hexdigest()[:24]


def get_or_synth_piper_wav(voices, voice_key, text, length_scale=1.02):
    os.makedirs(VO_CACHE_DIR, exist_ok=True)
    resolved_key = voice_key if voice_key in voices else next(iter(voices.keys()))
    wav_path = os.path.join(VO_CACHE_DIR, f"{cache_key(resolved_key, text, length_scale)}.wav")
    if os.path.exists(wav_path):
        return measure_wav_sec(wav_path), wav_path

    voice = voices[resolved_key]
    tmp = os.path.join(VO_CACHE_DIR, f"_raw_{os.getpid()}.wav")
    with wave.open(tmp, "wb") as wf:
        voice.synthesize_wav(text, wf, syn_config=SynthesisConfig(length_scale=length_scale))
    with wave.open(tmp, "rb") as wf:
        sr = wf.getframerate()
        pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    if os.path.exists(tmp):
        os.remove(tmp)

    nz = np.where(np.abs(pcm) > 0.012)[0]
    if len(nz) > 0:
        pad = int(0.028 * sr)
        pcm = pcm[max(0, nz[0] - pad) : min(len(pcm), nz[-1] + pad)]
    if sr != SR:
        n_dst = int(len(pcm) * SR / sr)
        pcm = np.interp(np.linspace(0, 1, n_dst), np.linspace(0, 1, len(pcm)), pcm).astype(np.float32)
    pk = np.max(np.abs(pcm)) + 1e-6
    pcm = (pcm / pk) * 0.84
    n_fade = min(int(0.01 * SR), len(pcm) // 4)
    if n_fade > 1:
        pcm[:n_fade] *= np.linspace(0, 1, n_fade, dtype=np.float32)
        pcm[-n_fade:] *= np.linspace(1, 0, n_fade, dtype=np.float32)

    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(pcm, -0.99, 0.99) * 32767).astype(np.int16).tobytes())
    return len(pcm) / float(SR), wav_path


def auto_pace_plan(plan, voices):
    fps = plan.get("fps", 30)
    beats = plan.get("beats", [])
    changed = False
    cursor = 0
    for b in beats:
        bid = b["id"]
        old_from = b["fromFrame"]
        old_df = b["durationFrames"]
        words_str = (b.get("words") or "").strip()
        offset_sec = float(b.get("speechOffsetSec", 0.05))
        min_df = 42 if b.get("isCard") else (54 if b.get("is3D") else 30)

        new_df = old_df
        if words_str:
            vo_natural = None
            if b.get("externalVoiceWav") and os.path.exists(b["externalVoiceWav"]):
                vo_natural = measure_wav_sec(b["externalVoiceWav"])
            elif voices:
                vkey = b.get("voice", "ryan")
                requested_ls = float(b.get("lengthScale", 1.02))
                if not 0.72 <= requested_ls <= 2.0:
                    errors.append(f"[{bid}] lengthScale must be between 0.72 and 2.0")
                    requested_ls = 1.02
                vo_natural, _ = get_or_synth_piper_wav(voices, vkey, words_str, requested_ls)

            if vo_natural is not None:
                needed_sec = offset_sec + vo_natural + 0.25
                needed_df = max(min_df, int(math.ceil(needed_sec * fps)))
                if old_df < needed_df:
                    new_df = needed_df
                    print(f"AUTO-PACE [{bid}]: extended {old_df}f ({old_df/fps:.2f}s) -> {new_df}f ({new_df/fps:.2f}s) for breath room")
                elif (old_df / float(fps)) - (offset_sec + vo_natural) > 1.25 and not b.get("allowPause"):
                    new_df = max(min_df, int(math.ceil((offset_sec + vo_natural + 0.35) * fps)))
                    print(f"AUTO-PACE [{bid}]: trimmed dead tail {old_df}f -> {new_df}f")

        if new_df < min_df:
            new_df = min_df
        if new_df != old_df or old_from != cursor:
            changed = True
        b["fromFrame"] = cursor
        b["durationFrames"] = new_df
        cursor += new_df
    return changed


def _strip_comments(text):
    text = re.sub(r"/\*[\s\S]*?\*/", "", text)
    text = re.sub(r"(^|[\s;{}()])//[^\n]*", r"\1", text, flags=re.M)
    return text


def audit_main_video_and_scenes(plan_path, plan):
    """Static TSX Composition Wiring, Determinism & Scene Craft Gate."""
    plan_dir = os.path.dirname(os.path.abspath(plan_path))
    scenes_dir = os.path.join(plan_dir, "scenes")
    c_errors = []
    c_warnings = []
    c_notes = []

    if not os.path.isdir(scenes_dir):
        return c_errors, c_warnings, c_notes

    raw_files = sorted(glob.glob(os.path.join(scenes_dir, "*.tsx")))
    scene_files = [
        p for p in raw_files
        if not os.path.basename(p).endswith(("Sheet.tsx", "Video.tsx"))
    ]
    beats = plan.get("beats", [])
    beat_map = {b["id"]: b for b in beats if b.get("id")}
    non_card_beats = [b for b in beats if not b.get("isCard")]
    has_spoken = any((b.get("words") or "").strip() for b in beats)

    if non_card_beats and not scene_files:
        c_errors.append(f"No bespoke scene files found in {os.path.relpath(scenes_dir, REPO_ROOT)}/*.tsx")
        return c_errors, c_warnings, c_notes

    # Inspect MainVideo.tsx wiring if present in the same folder (e.g. src/MainVideo.tsx)
    main_tsx = os.path.join(plan_dir, "MainVideo.tsx")
    main_txt = ""
    main_has_vignette = False
    imported_scene_basenames = set()
    scene_component_to_file = {}

    if os.path.exists(main_tsx):
        main_txt = open(main_tsx, encoding="utf-8").read()
        main_clean = _strip_comments(main_txt)
        main_has_vignette = "VignetteOverlay" in main_clean

        if "EMBEDDED_FONT_CSS" not in main_clean:
            c_errors.append("MainVideo.tsx missing <style>{EMBEDDED_FONT_CSS}</style> — embedded typography will not render")
        if "audio_mix.wav" not in main_clean or "<Audio" not in main_clean:
            c_errors.append("MainVideo.tsx missing <Audio src={staticFile('audio_mix.wav')} /> — rendered video will be silent")

        # Catch hardcoded numeric <Sequence from={123}> that breaks --auto-pace
        if re.search(r"<Sequence\b[^>]*\bfrom=\{\s*\d+\s*\}", main_clean) and not re.search(
            r"(audioPlan|byId|getBeatTiming|timings)", main_clean
        ):
            c_warnings.append(
                "MainVideo.tsx uses hardcoded numeric <Sequence from={N}> instead of reading src/audio_plan.json — --auto-pace will desync visuals from audio!"
            )

        for m in re.finditer(r"import\s+\{([^}]+)\}\s+from\s+['\"]\.\/scenes\/([^'\"]+)['\"]", main_clean):
            comps = [c.strip().split(" as ")[-1].strip() for c in m.group(1).split(",") if c.strip()]
            sfile = os.path.basename(m.group(2)).replace(".tsx", "")
            imported_scene_basenames.add(sfile)
            for comp in comps:
                scene_component_to_file[comp] = sfile

        # Detect orphan scene files left behind when new_project.py wasn't run
        for sf in scene_files:
            base = os.path.basename(sf).replace(".tsx", "")
            if imported_scene_basenames and base not in imported_scene_basenames:
                c_warnings.append(
                    f"[{os.path.basename(sf)}] Scene file in src/scenes/ is not imported in MainVideo.tsx — remove unused/stale scenes"
                )

    gfx_pat = re.compile(
        r"<(?:path|rect|circle|ellipse|polygon|polyline|line|"
        r"InkedBox|InkedCylinder|ParabolicDish|OrbitRing3D|ProceduralTerrain3D|Starfield3D|"
        r"UniversalCharacter|AnimatedBarChart|AnimatedLineChart|TimelineTrack|DocumentQuoteCard|"
        r"PendulumStamp|TitleOverlay|mesh|sprite)\b"
    )
    txt_pat = re.compile(r"<(?:text|h1|h2|h3|p|li)\b")
    three_pat = re.compile(
        r"<(?:InkedBox|InkedCylinder|ParabolicDish|OrbitRing3D|ProceduralTerrain3D|Starfield3D|mesh|sprite)\b"
    )

    scene_is3d_by_base = {}
    two_d_files = []
    has_vignette_any = main_has_vignette

    for sf in scene_files:
        fname = os.path.basename(sf)
        base = fname.replace(".tsx", "")
        txt = open(sf, encoding="utf-8").read()
        clean = _strip_comments(txt)

        if "VignetteOverlay" in clean:
            has_vignette_any = True

        # Determine if this is purely a card wrapper
        if ("BlackTextCard" in clean or "ChapterCard" in clean) and len(gfx_pat.findall(clean)) == 0:
            scene_is3d_by_base[base] = False
            continue

        # 1. Remotion determinism & offline safety checks
        if re.search(r"\b(Math\.random|Date\.now|performance\.now)\s*\(", clean):
            c_errors.append(
                f"[{fname}] Non-deterministic Math.random()/Date.now() detected — causes frame flicker in Remotion; use deterministic seed/frame math"
            )
        if re.search(r"\b(setTimeout|setInterval|requestAnimationFrame)\s*\(", clean):
            c_errors.append(
                f"[{fname}] Async timer (setTimeout/setInterval/rAF) detected — Remotion requires pure frame-driven rendering"
            )
        if re.search(r"\b(?:transition|animation)\s*:\s*['\"][^'\"]+['\"]|@keyframes\b", clean):
            c_warnings.append(
                f"[{fname}] CSS transition/animation/@keyframes detected — Remotion seeks frames out of order; animate via localFrame/interpolate()"
            )
        if re.search(r"(src|href|url)\s*[:=]\s*['\"(]\s*https?://", clean):
            c_errors.append(
                f"[{fname}] External http(s):// asset URL detected — sandbox/offline CI blocks remote URLs; use local/procedural SVG/Three.js"
            )
        if UNBUNDLED_FONT_PAT.search(clean):
            c_warnings.append(
                f"[{fname}] Uses unbundled system font (Inter/Roboto/Arial/etc.) — use bundled Barlow Condensed, EditorialSerif, TechMono, Patrick Hand, Caveat, or Permanent Marker"
            )
        if "<ThreeCanvas" in clean and "SafeThreeCanvas" not in clean:
            c_warnings.append(
                f"[{fname}] Uses raw <ThreeCanvas> instead of <SafeThreeCanvas> — switch to SafeThreeCanvas for WebGL fallback safety"
            )

        # 2. Scene complexity & anti-slide checks
        gfx_count = len(gfx_pat.findall(clean))
        txt_count = len(txt_pat.findall(clean))
        is3d = ("SafeThreeCanvas" in clean) or ("@remotion/three" in clean) or ("ThreeCanvas" in clean)
        scene_is3d_by_base[base] = is3d

        has_motion = bool(re.search(
            r"(evalCamera|ParallaxLayer|SplineCameraRig|interpolate|progressInRange|springPop|stagger|pulseWave|Math\.sin|Math\.cos|countUp)",
            clean,
        ))

        if gfx_count < 5:
            c_notes.append(
                f"[{fname}] Low raw SVG/3D primitive count ({gfx_count}); this is not a quality score. Visually review the primary subject and intentional negative space; do not pad with unrelated graphics."
            )
        if txt_count > 6 and gfx_count < txt_count * 1.5 and "DocumentQuoteCard" not in clean and "TitleOverlay" not in clean:
            c_warnings.append(
                f"[{fname}] Slide-heavy layout ({txt_count} text nodes vs {gfx_count} visual shapes) — show physical mechanisms/environments instead of text slides"
            )
        if not has_motion:
            c_notes.append(
                f"[{fname}] No recognized procedural motion token; a deliberate hold/still image may be correct. Review against the script instead of adding motion mechanically."
            )

        # Check dynamic getBeatTiming/beatProgress usage so --auto-pace stays synchronized
        timing_match = re.search(r"getBeatTiming\s*\(\s*['\"]([^'\"]+)['\"]", clean)
        if not timing_match and not re.search(r"(durationFrames|getBeatTiming\s*\(|beatProgress\s*\()", clean):
            c_warnings.append(
                f"[{fname}] Scene does not read getBeatTiming('<beat_id>') or durationFrames — --auto-pace changes may clip or freeze late animations"
            )
        elif timing_match:
            tid = timing_match.group(1)
            if beat_map and tid not in beat_map:
                c_warnings.append(f"[{fname}] getBeatTiming('{tid}') does not match any beat id in {os.path.basename(plan_path)}")

        # 3. 3D vs 2D specialized craft checks
        if is3d:
            parts3d = len(three_pat.findall(clean))
            if parts3d < 8:
                c_notes.append(
                    f"[{fname}] 3D scene uses {parts3d} counted elements; assess whether this is intentional. Do not add geometry just to reach an arbitrary count."
                )
            if not re.search(r"(SplineCameraRig|CatmullRomCurve3)", clean):
                c_notes.append(f"[{fname}] No spline camera detected; a locked or simpler camera may be intentional—review the rendered shot." )
            if not re.search(r"(makeProceduralTexture|CanvasTexture)", clean):
                c_notes.append(f"[{fname}] No procedural texture detected; use one only when the material benefits from it.")
            light_count = len(re.findall(r"<(?:ambientLight|directionalLight|pointLight|spotLight|hemisphereLight)\b", clean))
            if light_count < 2:
                c_notes.append(
                    f"[{fname}] Only {light_count} explicit Three lights detected; verify intended lighting in the render (environment/unlit styles may be deliberate)."
                )
            if not re.search(r"(Starfield3D|ProceduralTerrain3D|fogColor|<fog\b|planeGeometry)", clean):
                c_notes.append(
                    f"[{fname}] No common environment/floor/fog cue detected; verify the 3D shot has the spatial context its story needs."
                )
        else:
            two_d_files.append((fname, clean))
            # Check surface detailing / lighting cues in 2D scenes
            has_detail = bool(re.search(
                r"(linearGradient|radialGradient|<defs|Array\.from|\.map\(|strokeDasharray|ParallaxLayer|opacity)",
                clean,
            ))
            if not has_detail:
                c_notes.append(
                    f"[{fname}] No common pattern/gradient token detected; restrained or clean art can be intentional. Check the rendered image before adding decoration."
                )
            # Check UniversalCharacter bespoke gear & lip-sync wiring
            if "<UniversalCharacter" in clean:
                char_chunks = [blk[:1400] for blk in clean.split("<UniversalCharacter")[1:]]
                non_sil_chunks = [c for c in char_chunks if not re.search(r"\bsilhouette\s*(?:=\s*\{?\s*true\}?|(?=\s))", c)]
                if non_sil_chunks:
                    if not any(re.search(r"(customTorso|customHeadgear|customHandProp)", c) for c in non_sil_chunks):
                        c_notes.append(
                            f"[{fname}] UniversalCharacter has no detected custom gear slot. If this is a story-required hero, redesign it using a character sheet; do not deliver a generic avatar unchanged."
                        )
                    if has_spoken and not re.search(r"(loudnessPerFrame|isSpeaking)", clean):
                        c_notes.append(
                            f"[{fname}] Character scene has no detected lip-sync props; confirm whether a visible character speaks on-camera before adding mouth animation."
                        )
                    if not re.search(r"(evalCamera|ParallaxLayer)", clean):
                        c_notes.append(
                            f"[{fname}] No parallax/camera rig detected; a locked or close-framed character shot may be intentional—review against the shot plan."
                        )

        if not main_has_vignette and "VignetteOverlay" not in clean:
            c_notes.append(f"[{fname}] No vignette detected; add one only if it supports the shot's lighting/composition.")

    # Cross-check is3D flag between MainVideo.tsx scenes and audio_plan.json beats
    if main_txt and scene_component_to_file:
        # Match var declarations like `const b1 = byId('beat1_id', ...)` -> `<Sequence from={b1.from}...><BeatComp .../>`
        var_to_beat = {}
        for m in re.finditer(r"const\s+(\w+)\s*=\s*byId\(\s*['\"]([^'\"]+)['\"]", main_txt):
            var_to_beat[m.group(1)] = m.group(2)
        for seq_m in re.finditer(r"<Sequence\b([^>]*)>([\s\S]*?)</Sequence>", main_txt):
            attrs, body = seq_m.group(1), seq_m.group(2)
            bid = None
            vm = re.search(r"from=\{\s*(\w+)\.from\s*\}", attrs)
            if vm and vm.group(1) in var_to_beat:
                bid = var_to_beat[vm.group(1)]
            else:
                bm = re.search(r"getBeatTiming\(['\"]([^'\"]+)['\"]", body)
                if bm:
                    bid = bm.group(1)
            if not bid or bid not in beat_map:
                continue
            b_obj = beat_map[bid]
            used_comps = re.findall(r"<([A-Z][A-Za-z0-9_]+)\b", body)
            comp_is3d = any(
                scene_is3d_by_base.get(scene_component_to_file.get(comp, ""), False)
                for comp in used_comps
            )
            if comp_is3d and not b_obj.get("is3D"):
                c_errors.append(
                    f"[{bid}] Renders 3D SafeThreeCanvas scene but audio_plan.json is missing '\"is3D\": true' — causes WebGL crash under 2D concurrency!"
                )
            elif b_obj.get("is3D") and not comp_is3d and used_comps:
                c_warnings.append(
                    f"[{bid}] Marked '\"is3D\": true' in audio_plan.json but component does not use SafeThreeCanvas"
                )
    else:
        # Fallback check when MainVideo doesn't use byId
        has_any_3d_beat = any(b.get("is3D") for b in beats)
        has_any_3d_scene = any(scene_is3d_by_base.values())
        if has_any_3d_scene and not has_any_3d_beat:
            c_errors.append("3D scene exists in scenes/*.tsx but NO beat in audio_plan.json sets '\"is3D\": true'!")

    if len(two_d_files) >= 2 and not any(re.search(r"(ParallaxLayer|evalCamera)", txt) for _, txt in two_d_files):
        c_notes.append("No 2D scene uses parallax/evalCamera; locked compositions may be intentional. Review shot variety by eye.")

    if scene_files and not has_vignette_any:
        c_notes.append("No scene applies VignetteOverlay; use it only when the chosen art direction benefits from it.")

    return c_errors, c_warnings, c_notes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("plan_path", nargs="?", default="src/audio_plan.json")
    ap.add_argument("--auto-pace", action="store_true", help="Automatically repair non-contiguous frames, tight breathing margins, and dead tails")
    ap.add_argument("--strict", action="store_true", help="Exit non-zero on ANY warning or error")
    args = ap.parse_args()

    with open(args.plan_path) as f:
        plan = json.load(f)

    beats = plan.get("beats", [])
    errors = []
    warnings = []
    notes = []

    if not beats:
        errors.append("audio_plan.json has 0 beats — cannot build empty timeline")

    voices = load_voices_for_plan(plan)
    if args.auto_pace and beats:
        if auto_pace_plan(plan, voices):
            with open(args.plan_path, "w") as f:
                json.dump(plan, f, indent=2)
                f.write("\n")
            print(f"AUTO-PACE: updated {args.plan_path}")

    fps = plan.get("fps", 30)
    if fps != 30 or plan.get("width", 1920) != 1920 or plan.get("height", 1080) != 1080:
        warnings.append(f"Non-standard canvas/fps ({plan.get('width')}x{plan.get('height')} @ {fps}fps; standard is 1920x1080 @ 30fps)")

    plan_bed = plan.get("ambientBed", "room_tone")
    if plan_bed not in VALID_AMBIENT_BEDS:
        warnings.append(f"Unknown plan ambientBed '{plan_bed}' (valid: {sorted(VALID_AMBIENT_BEDS)})")
    plan_score = plan.get("underscore", "none")
    if plan_score not in VALID_UNDERSCORES:
        warnings.append(f"Unknown plan underscore '{plan_score}' (valid: {sorted(VALID_UNDERSCORES)})")

    expected = 0
    total_words = 0
    total_frames = 0
    seen_ids = set()
    prev_first_two = None
    prev_framing = None
    prev_mode = None
    prev_was_card = False
    same_dur_run = 0
    prev_dur = None
    total_sfx = 0

    if not plan.get("sources"):
        notes.append("No 'sources' URLs listed in audio_plan.json (recommended for factual verification traceability).")

    for b in beats:
        bid = b.get("id", "<missing>")
        if bid in seen_ids:
            errors.append(f"[{bid}] Duplicate beat id in audio_plan.json")
        seen_ids.add(bid)

        df = b["durationFrames"]
        dur = df / float(fps)
        total_frames += df

        if b["fromFrame"] != expected:
            errors.append(f"[{bid}] Non-contiguous fromFrame={b['fromFrame']} (expected {expected})")
        expected = b["fromFrame"] + df

        b_bed = b.get("ambientBed")
        if b_bed is not None and b_bed not in VALID_AMBIENT_BEDS:
            warnings.append(f"[{bid}] Unknown ambientBed '{b_bed}' (valid: {sorted(VALID_AMBIENT_BEDS)})")
        b_score = b.get("underscore")
        if b_score is not None and b_score not in VALID_UNDERSCORES:
            warnings.append(f"[{bid}] Unknown underscore '{b_score}' (valid: {sorted(VALID_UNDERSCORES)})")

        for cue in b.get("sfxCues", []):
            total_sfx += 1
            ckind = cue.get("kind")
            if ckind not in VALID_SFX_KINDS:
                warnings.append(f"[{bid}] Unknown sfxCue kind '{ckind}' — sound will be silently skipped (valid: {sorted(VALID_SFX_KINDS)})")
            if ckind == "custom_wav" and (not cue.get("wavPath") or not os.path.exists(cue["wavPath"])):
                errors.append(f"[{bid}] sfxCue custom_wav missing wavPath '{cue.get('wavPath')}'")
            coff = float(cue.get("offsetSec", 0.0))
            if coff < 0.0 or coff >= dur:
                warnings.append(f"[{bid}] sfxCue '{ckind}' offsetSec={coff:.2f}s outside beat [0..{dur:.2f}s)")

        if b.get("isCard"):
            if df < 42:
                errors.append(f"[{bid}] Black card duration {df}f < 42f (1.4s minimum)")
            if prev_was_card:
                warnings.append(f"[{bid}] Consecutive BlackTextCard beats — interleave visual scenes between text cards")
            prev_was_card = True
        else:
            prev_was_card = False
            if not b.get("framing"):
                warnings.append(f"[{bid}] Missing explicit 'framing' field in audio_plan.json")
            if not b.get("visualMode"):
                warnings.append(f"[{bid}] Missing explicit 'visualMode' field in audio_plan.json")
        if not isinstance(b.get("visualBrief"), str) or not b.get("visualBrief", "").strip():
            warnings.append(f"[{bid}] Missing visualBrief: add the story-specific subject/action for this beat; do not default to a graphics template")
        if "characters" not in b or not isinstance(b.get("characters"), list) or not all(isinstance(c, str) for c in b.get("characters", [])):
            warnings.append(f"[{bid}] Add characters: [] or a list of stable character IDs visible in this beat")

        if b.get("is3D") and dur < 1.8:
            warnings.append(f"[{bid}] 3D beat duration {dur:.2f}s < 1.8s — 3D spatial moves need >= 1.8s to read cleanly")
        if dur > 6.8 and not b.get("allowLongBeat"):
            warnings.append(f"[{bid}] Beat duration {dur:.2f}s > 6.8s — consider splitting or adding sub-beat pacing cues")

        if prev_dur is not None and abs(dur - prev_dur) < 0.12:
            same_dur_run += 1
            if same_dur_run >= 2:
                warnings.append(f"[{bid}] 3+ consecutive beats have nearly identical duration (~{dur:.2f}s) — vary cut cadence!")
        else:
            same_dur_run = 0
        prev_dur = dur

        framing = b.get("framing")
        vmode = b.get("visualMode")
        if framing and prev_framing == framing:
            notes.append(f"[{bid}] Repeats framing='{framing}' from previous beat; continuity may be intentional. Review against the story, but do not force a change.")
        if vmode and prev_mode == vmode and len(beats) > 2:
            notes.append(f"[{bid}] Adjacent beat shares visualMode='{vmode}' (ensure framing/camera differs).")
        prev_framing = framing
        prev_mode = vmode

        words_str = (b.get("words") or "").strip()
        words = words_str.split()
        total_words += len(words)

        if not words_str:
            if not b.get("allowSilence") and dur > 1.8:
                warnings.append(f"[{bid}] Silent beat ({dur:.2f}s) missing allowSilence=true flag")
            continue

        for pat, desc in TTS_ARTIFACT_PATTERNS:
            if re.search(pat, words_str):
                warnings.append(f"[{bid}] Spoken words contain {desc} that TTS will read literally: '{words_str}'")
        for pat in AI_SLOP_PATTERNS:
            if re.search(pat, words_str, re.I):
                warnings.append(f"[{bid}] Script uses generic filler phrase matching /{pat}/: '{words_str}'")
        if len(words) > 22:
            warnings.append(f"[{bid}] Script line has {len(words)} words (>22) — break into tighter spoken beats")

        first_two = " ".join(w.lower().strip(".,!?;:") for w in words[:2])
        if prev_first_two and first_two == prev_first_two:
            warnings.append(f"[{bid}] Repetitive beat opener '{first_two}' matches previous beat")
        prev_first_two = first_two

        offset_sec = float(b.get("speechOffsetSec", 0.05))
        vo_dur = None
        ls_used = float(b.get("lengthScale", 1.02))
        if not 0.72 <= ls_used <= 2.0:
            errors.append(f"[{bid}] lengthScale must be between 0.72 and 2.0")
            ls_used = 1.02
        if b.get("externalVoiceWav") and os.path.exists(b["externalVoiceWav"]):
            vo_dur = measure_wav_sec(b["externalVoiceWav"])
        elif voices:
            vkey = b.get("voice", "ryan")
            vo_dur, _ = get_or_synth_piper_wav(voices, vkey, words_str, ls_used)
            avail = max(0.35, dur - offset_sec - 0.14)
            if vo_dur > avail:
                ls_used = max(0.72, ls_used * (avail / vo_dur) * 0.96)
                vo_dur, _ = get_or_synth_piper_wav(voices, vkey, words_str, ls_used)

        if vo_dur is not None:
            end_time = offset_sec + vo_dur
            tail_pause = dur - end_time
            wpm = (len(words) / max(0.25, vo_dur)) * 60.0
            syl_per_sec = sum(count_syllables(w) for w in words) / max(0.25, vo_dur)

            if tail_pause < 0.0:
                errors.append(f"[{bid}] VO ({end_time:.2f}s) overflows beat slot ({dur:.2f}s)!")
            elif tail_pause < 0.14:
                warnings.append(f"[{bid}] Tight breath margin ({tail_pause:.2f}s tail pause; target >= 0.15s)")
            elif tail_pause > 1.25 and not b.get("allowPause"):
                warnings.append(f"[{bid}] Long trailing dead air ({tail_pause:.2f}s after VO ends)")

            if ls_used < 0.78:
                warnings.append(f"[{bid}] Piper compressed to length_scale={ls_used:.2f} (<0.78 sounds rushed) — trim words or extend beat")
            if wpm > 220 or syl_per_sec > 6.2:
                warnings.append(f"[{bid}] Fast speaking rate ({wpm:.0f} WPM, {syl_per_sec:.1f} syl/s)")
            elif wpm < 105 and len(words) >= 4:
                warnings.append(f"[{bid}] Slow speaking rate ({wpm:.0f} WPM)")

            print(
                f"PLAN {bid:15s} | {dur:4.2f}s | VO {vo_dur:4.2f}s @ +{offset_sec:.2f}s "
                f"| tail {tail_pause:4.2f}s | {wpm:3.0f} WPM | ls={ls_used:.2f} | {words_str}"
            )

    total_sec = total_frames / float(fps)
    avg_wpm = (total_words / max(0.5, total_sec)) * 60.0

    # Pacing, script crispness & compositional diversity checks
    card_count = sum(1 for b in beats if b.get("isCard"))
    if len(beats) >= 4 and (card_count / float(len(beats))) > 0.28:
        warnings.append(f"Too many BlackTextCard beats ({card_count}/{len(beats)}) — reserve cards for occasional impact beats (<= 25%)")
    if len(beats) >= 3 and total_sfx == 0:
        warnings.append("No sfxCues defined across any beat — add subtle event-synced SFX (whoosh, click, telemetry_ping, thud)")

    non_card_beats = [b for b in beats if not b.get("isCard")]
    if len(non_card_beats) >= 3:
        non_card_durs = [b["durationFrames"] / float(fps) for b in non_card_beats]
        avg_dur = sum(non_card_durs) / len(non_card_durs)
        if avg_dur > 5.0 and not all(b.get("allowLongBeat") for b in non_card_beats):
            warnings.append(f"Average beat duration {avg_dur:.2f}s > 5.0s — tighten cuts toward 2.0s–4.2s for this project's pacing")
        distinct_framings = {b.get("framing") for b in non_card_beats if b.get("framing")}
        if len(distinct_framings) < min(3, len(non_card_beats)):
            notes.append(f"Only {len(distinct_framings)} distinct framing labels across {len(non_card_beats)} visual beats; this is not a pass/fail score—review against the script and intentional scene continuity.")

    spoken_counts = [len((b.get("words") or "").strip().split()) for b in beats if (b.get("words") or "").strip()]
    if len(spoken_counts) >= 3:
        avg_words = sum(spoken_counts) / float(len(spoken_counts))
        if avg_words > 17.0:
            warnings.append(f"Average spoken beat is {avg_words:.1f} words (>17) — split long prose into punchier 6–12 word beats")

    # Static TSX Wiring, Safety & Craft Gate
    c_errors, c_warnings, c_notes = audit_main_video_and_scenes(args.plan_path, plan)
    errors.extend(c_errors)
    warnings.extend(c_warnings)
    notes.extend(c_notes)

    print(f"\nScript & Pacing Summary: {len(beats)} beats | {total_sec:.2f}s ({total_frames}f) | {total_words} words ({avg_wpm:.0f} overall WPM)")
    for n in notes:
        print(f"  NOTE: {n}")
    for w in warnings:
        print(f"  WARNING: {w}")
    for e in errors:
        print(f"  ERROR: {e}")

    os.makedirs("deliverables", exist_ok=True)
    with open("deliverables/plan_audit.json", "w") as f:
        json.dump({
            "totalSec": round(total_sec, 3),
            "totalFrames": total_frames,
            "totalWords": total_words,
            "overallWpm": round(avg_wpm, 1),
            "errors": errors,
            "warnings": warnings,
            "notes": notes,
        }, f, indent=2)

    if errors or (args.strict and warnings):
        sys.exit(1)

if __name__ == "__main__":
    main()
