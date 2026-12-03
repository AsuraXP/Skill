#!/usr/bin/env python3
"""
Comprehensive Post-Render QA Auditor (Single-Pass Streaming + Stream Specs + Audio Mastering + Visual Craft):
1. Stream and A/V sync verification against the selected plan dimensions and frame rate (H.264/AAC/YUV420p are defaults)
2. Audio mastering check via FFmpeg ebur128 (Integrated LUFS, True Peak dBTP, LRA), silencedetect,
   L/R stereo balance, clippedSamples, per-beat VO presence, subtitles.srt check, & speech-to-bed SNR
3. Paginated Storyboard Contact Sheets (up to 12 beats per sheet) + motion_strip_5fps.png
4. Single-pass O(N) grayscale extraction for:
   - 3-point intra-beat motion continuity (early_mad, late_mad, full_mad)
   - Frame boundary flash/fade-to-black checks (g0 & g1)
   - Spatial edge detail & center-composition edge density
   - Pitch-black / overexposed / low-contrast checks + BlackTextCard readability
   - Local-window & global duplicate-scene visual diversity checks
5. Saves complete JSON scorecard to deliverables/qa_report.json
"""
import argparse, json, os, re, subprocess, sys
from qa_policy import should_fail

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


def run(cmd):
    print("+", " ".join(cmd))
    subprocess.run(cmd, check=True)


def stream_gray_frames(mp4_path, target_indices, w=160, h=90):
    needed = set(target_indices)
    if not needed:
        return {}
    max_idx = max(needed)
    frame_bytes = w * h
    cmd = [
        "ffmpeg", "-v", "error", "-i", mp4_path,
        "-vf", f"scale={w}:{h},format=gray",
        "-f", "rawvideo", "-"
    ]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=frame_bytes * 16)
    frames = {}
    idx = 0
    try:
        while idx <= max_idx:
            buf = proc.stdout.read(frame_bytes)
            if len(buf) < frame_bytes:
                break
            if idx in needed:
                frames[idx] = np.frombuffer(buf, dtype=np.uint8).astype(np.float32).reshape((h, w))
            idx += 1
    finally:
        proc.stdout.close()
        proc.terminate()
        proc.wait()
    return frames


def probe_stream(mp4_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,bit_rate,size:stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,channels,duration",
        "-of", "json", mp4_path
    ]
    return json.loads(subprocess.check_output(cmd).decode())


def measure_audio_ebur128_and_silence(mp4_path):
    p1 = subprocess.run(
        ["ffmpeg", "-i", mp4_path, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True
    )
    txt = p1.stderr + "\n" + p1.stdout
    summary = txt.split("Summary:")[-1]
    lufs_m = re.search(r"I:\s*(-?\d+\.\d+)\s*LUFS", summary)
    lra_m = re.search(r"LRA:\s*(-?\d+\.\d+)\s*LU", summary)
    tpk_m = re.search(r"Peak:\s*(-?\d+\.\d+)\s*dBFS", summary)

    p2 = subprocess.run(
        ["ffmpeg", "-i", mp4_path, "-af", "silencedetect=noise=-42dB:d=1.4", "-f", "null", "-"],
        capture_output=True, text=True
    )
    s_txt = p2.stderr + "\n" + p2.stdout
    silences = re.findall(r"silence_duration:\s*(\d+\.\d+)", s_txt)

    p3 = subprocess.run(
        ["ffmpeg", "-i", mp4_path, "-af", "astats=metadata=0:reset=0", "-f", "null", "-"],
        capture_output=True, text=True
    )
    rms_vals = [float(x) for x in re.findall(r"RMS level dB:\s*(-?\d+\.\d+)", p3.stderr)]
    lr_diff = abs(rms_vals[0] - rms_vals[1]) if len(rms_vals) >= 2 else 0.0

    return {
        "integratedLufs": float(lufs_m.group(1)) if lufs_m else None,
        "loudnessRangeLu": float(lra_m.group(1)) if lra_m else None,
        "truePeakDbfs": float(tpk_m.group(1)) if tpk_m else None,
        "lrBalanceDeltaDb": round(lr_diff, 2),
        "longSilencesSec": [float(s) for s in silences],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mp4_path", nargs="?", default="deliverables/final_video.mp4")
    ap.add_argument("plan_path", nargs="?", default="src/audio_plan.json")
    ap.add_argument("--srt-path", default="deliverables/subtitles.srt", help="Subtitle file produced for this staged render")
    ap.add_argument("--strict", action="store_true", help="Fail on confirmed technical errors; heuristic warnings stay advisory")
    ap.add_argument("--fail-on-warnings", action="store_true", help="Also fail when advisory warnings exist")
    args = ap.parse_args()

    mp4_path = args.mp4_path
    plan_path = args.plan_path
    with open(plan_path) as f:
        plan = json.load(f)
    beats = plan["beats"]
    os.makedirs("deliverables", exist_ok=True)
    qa_errors = []
    qa_warnings = []
    qa_notes = []

    info = probe_stream(mp4_path)
    fmt = info.get("format", {})
    streams = info.get("streams", [])
    v_str = next((s for s in streams if s.get("codec_type") == "video"), {})
    a_str = next((s for s in streams if s.get("codec_type") == "audio"), {})
    v_dur = float(v_str.get("duration") or fmt.get("duration") or 0)
    a_dur = float(a_str.get("duration") or fmt.get("duration") or 0)
    av_delta = abs(v_dur - a_dur)
    print(
        f"Stream check | {v_str.get('width')}x{v_str.get('height')} {v_str.get('pix_fmt')} "
        f"@ {v_str.get('r_frame_rate')} | audio: {a_str.get('codec_name')} {a_str.get('channels')}ch | "
        f"dur={v_dur:.2f}s | av_delta={av_delta:.3f}s | bitrate={int(fmt.get('bit_rate', 0))//1000} kbps"
    )
    expected_width = int(plan.get("width", 1920))
    expected_height = int(plan.get("height", 1080))
    expected_fps = float(plan.get("fps", 30))
    if not v_str:
        qa_errors.append("Final MP4 has no video stream")
    elif v_str.get("width") != expected_width or v_str.get("height") != expected_height:
        qa_errors.append(f"Video resolution {v_str.get('width')}x{v_str.get('height')} does not match plan {expected_width}x{expected_height}")
    if v_str.get("pix_fmt") != "yuv420p":
        qa_warnings.append(f"Unexpected pixel format {v_str.get('pix_fmt')} (expected yuv420p)")
    if v_str.get("codec_name") != "h264":
        qa_warnings.append(f"Unexpected video codec {v_str.get('codec_name')} (expected h264)")
    try:
        from fractions import Fraction
        actual_fps = float(Fraction(v_str.get("r_frame_rate", "0/1"))) if v_str else 0.0
    except (ValueError, ZeroDivisionError):
        actual_fps = 0.0
    if v_str and abs(actual_fps - expected_fps) > 0.01:
        qa_errors.append(f"Video frame rate {actual_fps:g} does not match plan {expected_fps:g}")
    audio_expected = any((b.get("words") or "").strip() for b in beats) or plan.get("ambientBed", "none") != "none" or plan.get("underscore", "none") != "none" or any(b.get("sfxCues") or b.get("ambientBed", "none") != "none" or b.get("underscore", "none") != "none" for b in beats)
    if not a_str and audio_expected:
        qa_errors.append("Audio stream is missing although the plan contains speech or sound")
    elif not a_str:
        qa_notes.append("No audio stream; confirm this silent delivery is intentional.")
    else:
        if a_str.get("codec_name") != "aac":
            qa_warnings.append(f"Unexpected audio codec {a_str.get('codec_name')} (expected aac)")
        if a_str.get("channels") != 2:
            qa_warnings.append(f"Unexpected audio channels {a_str.get('channels')} (expected 2ch stereo)")
    if a_str and av_delta > 0.08:
        qa_errors.append(f"A/V stream duration mismatch: {av_delta:.3f}s")

    aud = measure_audio_ebur128_and_silence(mp4_path)
    timings_data = {}
    if os.path.exists("src/timings.json"):
        with open("src/timings.json") as tf:
            timings_data = json.load(tf)
    timings_metrics = timings_data.get("audioMetrics", {})
    snr_db = timings_metrics.get("speechToBedSnrDb")
    clipped = timings_metrics.get("clippedSamples", 0)
    print(
        f"Audio QA     | LUFS={aud['integratedLufs']} | TruePeak={aud['truePeakDbfs']} dBFS | "
        f"LRA={aud['loudnessRangeLu']} LU | L/R delta={aud['lrBalanceDeltaDb']} dB | "
        f"Speech SNR={snr_db} dB | LongSilences={aud['longSilencesSec']}"
    )
    if aud["integratedLufs"] is not None and not (-19.0 <= aud["integratedLufs"] <= -11.5):
        qa_warnings.append(f"Integrated loudness {aud['integratedLufs']} LUFS outside target [-19, -11.5]")
    if aud["truePeakDbfs"] is not None and aud["truePeakDbfs"] > -0.8:
        qa_warnings.append(f"True peak {aud['truePeakDbfs']} dBFS risks inter-sample clipping (target <= -1.0)")
    if clipped > 10:
        qa_warnings.append(f"Audio mix has {clipped} clipped PCM samples (>= 0.98)")
    if aud["lrBalanceDeltaDb"] > 4.5:
        qa_warnings.append(f"Stereo L/R imbalance {aud['lrBalanceDeltaDb']} dB")
    if aud["longSilencesSec"]:
        qa_warnings.append(f"Unexpected silence >= 1.4s detected: {aud['longSilencesSec']}")
    if snr_db is not None and snr_db < 12.0:
        qa_warnings.append(f"Dialogue-to-bed SNR too low ({snr_db} dB < 12.0 dB)")

    # Verify every spoken beat actually generated VO & subtitles.srt is populated
    spoken_beats = [b for b in beats if (b.get("words") or "").strip()]
    if spoken_beats:
        if not os.path.exists(args.srt_path) or os.path.getsize(args.srt_path) < 10:
            qa_errors.append(f"Subtitle file {args.srt_path} is missing or empty despite spoken beats")
        if timings_data.get("beats"):
            timed_by_id = {tb["id"]: tb for tb in timings_data["beats"]}
            for sb in spoken_beats:
                tb = timed_by_id.get(sb["id"])
                if not tb or tb.get("speech_end", 0) <= tb.get("speech_start", 0):
                    qa_errors.append(f"Beat {sb['id']} has spoken words but produced zero VO audio in timings.json")

    # Paginated Storyboard contact sheets (max 12 beats per sheet)
    per_page = 12
    pages = [beats[i : i + per_page] for i in range(0, len(beats), per_page)]
    for p_idx, chunk in enumerate(pages):
        sels = []
        for b in chunk:
            f0 = b["fromFrame"]
            fm = f0 + b["durationFrames"] // 2
            fe = max(f0, b["fromFrame"] + b["durationFrames"] - 3)
            sels.extend([f"eq(n\\,{f0})", f"eq(n\\,{fm})", f"eq(n\\,{fe})"])
        out_png = "deliverables/storyboard_contact_sheet.png" if p_idx == 0 else f"deliverables/storyboard_contact_sheet_p{p_idx + 1}.png"
        run([
            "ffmpeg", "-y", "-i", mp4_path,
            "-vf", f"select='{'+'.join(sels)}',scale=960:540,tile=3x{len(chunk)}",
            "-frames:v", "1", out_png
        ])

    total_f = max(b["fromFrame"] + b["durationFrames"] for b in beats)
    step = max(6, total_f // 35)
    run([
        "ffmpeg", "-y", "-i", mp4_path,
        "-vf", f"select='not(mod(n\\,{step}))',scale=400:225,tile=6x6",
        "-frames:v", "1", "deliverables/motion_strip_5fps.png"
    ])

    # Single-pass O(N) frame sampling for 3-point MAD, contrast, edge density, center composition & boundary checks
    sample_triplets = []
    req_indices = []
    for b in beats:
        f0 = b["fromFrame"] + min(2, max(0, b["durationFrames"] - 1))
        fm = b["fromFrame"] + b["durationFrames"] // 2
        f1 = b["fromFrame"] + max(0, b["durationFrames"] - 3)
        sample_triplets.append((b, f0, fm, f1))
        req_indices.extend([f0, fm, f1])

    gray_map = stream_gray_frames(mp4_path, req_indices)
    mid_frames = {}
    beat_stats = []
    for b, f0, fm, f1 in sample_triplets:
        if f0 not in gray_map or fm not in gray_map or f1 not in gray_map:
            qa_warnings.append(
                f"Beat {b['id']} missing decoded frames (expected f={f0}/{fm}/{f1}, decoded max={max(gray_map.keys()) if gray_map else -1}) — video truncated or wrong framerate"
            )
            continue
        g0 = gray_map[f0]
        gm = gray_map[fm]
        g1 = gray_map[f1]

        early_mad = float(np.mean(np.abs(gm - g0)))
        late_mad = float(np.mean(np.abs(g1 - gm)))
        full_mad = float(np.mean(np.abs(g1 - g0)))
        mean_luma = float(np.mean(gm))
        contrast_span = float(np.percentile(gm, 95) - np.percentile(gm, 5))
        span_start = float(np.percentile(g0, 95) - np.percentile(g0, 5))
        span_end = float(np.percentile(g1, 95) - np.percentile(g1, 5))

        border = np.concatenate([gm[:3, :].ravel(), gm[-3:, :].ravel(), gm[:, :3].ravel(), gm[:, -3:].ravel()])
        border_bright_ratio = float(np.mean(border > 165))
        dx = np.abs(gm[:, 1:] - gm[:, :-1])
        dy = np.abs(gm[1:, :] - gm[:-1, :])
        edge_map = (dx[:-1, :] + dy[:, :-1]) > 10.0
        edge_density = float(np.mean(edge_map))
        center_edge_density = float(np.mean(edge_map[14:-14, 24:-24]))

        print(
            f"Beat {b['id']:15s} | luma={mean_luma:5.1f} (span={contrast_span:5.1f}) | "
            f"detail={edge_density*100:4.1f}% (ctr={center_edge_density*100:4.1f}%) | "
            f"MAD full={full_mad:5.2f} [early={early_mad:5.2f}, late={late_mad:5.2f}] | edge={border_bright_ratio*100:4.1f}%"
        )
        if b.get("isCard"):
            if float(np.max(g1)) < 165.0 or float(np.mean(g1 > 140.0)) < 0.002:
                qa_warnings.append(f"BlackTextCard {b['id']} appears blank or unreadable near end of beat")
        else:
            if full_mad < 0.90 or (early_mad < 0.40 and late_mad < 0.40):
                qa_notes.append(f"Beat {b['id']} has low measured motion (MAD={full_mad:.2f}); a deliberate hold/reaction may be intended—review against visualBrief.")
            elif late_mad < 0.35 and not b.get("allowSettle"):
                qa_notes.append(f"Beat {b['id']} settles late (late_mad={late_mad:.2f}); this can be an intentional dramatic hold.")
            if edge_density < 0.060:
                qa_notes.append(
                    f"Beat {b['id']} has low measured edge density ({edge_density*100:.1f}%); intentional negative space/minimal art is valid—review against visualBrief, do not pad automatically."
                )
            if center_edge_density < 0.035:
                qa_notes.append(
                    f"Beat {b['id']} center has low edge density ({center_edge_density*100:.1f}%); off-center staging or intentional negative space may be correct—check the shot plan."
                )
            if mean_luma < 14.0:
                qa_warnings.append(f"Beat {b['id']} near-black render (luma={mean_luma:.1f}) — check lights, opacity, or WebGL fallback")
            if mean_luma > 205:
                qa_warnings.append(f"Beat {b['id']} overexposed (luma={mean_luma:.1f})")
            if contrast_span < 32.0:
                qa_notes.append(f"Beat {b['id']} has a low contrast-span proxy ({contrast_span:.1f}); assess actual legibility and mood by eye.")
            if (span_start < 18.0 or float(np.mean(g0)) < 10.0) and not b.get("allowFadeIn"):
                qa_warnings.append(f"Beat {b['id']} opens blank/dark on cut boundary (start span={span_start:.1f}) — open fully lit at frame 0")
            if (span_end < 18.0 or float(np.mean(g1)) < 10.0) and not b.get("allowFadeOut"):
                qa_warnings.append(f"Beat {b['id']} fades blank/dark before cut (end span={span_end:.1f})")
            if border_bright_ratio > 0.20:
                # Bright content at the border is a review cue, not a universal failure:
                # legitimate split-screen/map/set designs can intentionally reach frame edges.
                qa_notes.append(f"Beat {b['id']} has bright graphics near screen edge ({border_bright_ratio*100:.1f}%); confirm no text or focal subject is clipped.")
            mid_frames[b["id"]] = gm

        beat_stats.append({
            "id": b["id"],
            "meanLuma": round(mean_luma, 1),
            "contrastSpan": round(contrast_span, 1),
            "edgeDensityPct": round(edge_density * 100, 1),
            "centerEdgeDensityPct": round(center_edge_density * 100, 1),
            "fullMad": round(full_mad, 2),
            "earlyMad": round(early_mad, 2),
            "lateMad": round(late_mad, 2),
        })

    # Local-window + global duplicate-frame diversity check
    ids = list(mid_frames.keys())
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            diff = float(np.mean(np.abs(mid_frames[ids[i]] - mid_frames[ids[j]])))
            if j <= i + 3 and diff < 12.0:
                qa_notes.append(f"Nearby beats {ids[i]} and {ids[j]} have similar sampled frames (diff={diff:.1f}); continuity/reaction may be intentional—review against the edit.")
            elif diff < 7.0:
                qa_notes.append(f"Sampled frames {ids[i]} and {ids[j]} are near-duplicates (diff={diff:.1f}); verify intentional recurrence rather than treating similarity as an automatic failure.")

    if os.path.exists("deliverables/layout_audit.json"):
        with open("deliverables/layout_audit.json") as lf:
            layout_data = json.load(lf)
        for lw in layout_data.get("warnings", []):
            qa_warnings.append(f"Layout DOM: {lw}")

    report = {
        "stream": {
            "width": v_str.get("width"),
            "height": v_str.get("height"),
            "pixFmt": v_str.get("pix_fmt"),
            "codec": v_str.get("codec_name"),
            "fps": v_str.get("r_frame_rate"),
            "audioCodec": a_str.get("codec_name"),
            "audioChannels": a_str.get("channels"),
            "durationSec": round(v_dur, 3),
            "avDeltaSec": round(av_delta, 4),
            "bitrateKbps": int(fmt.get("bit_rate", 0)) // 1000,
        },
        "audio": {**aud, **timings_metrics},
        "beats": beat_stats,
        "errors": qa_errors,
        "warnings": qa_warnings,
        "notes": qa_notes,
    }
    with open("deliverables/qa_report.json", "w") as rf:
        json.dump(report, rf, indent=2)

    for e in qa_errors:
        print(f"  QA ERROR: {e}")
    for w in qa_warnings:
        print(f"  QA WARNING (advisory): {w}")
    for note in qa_notes:
        print(f"  QA NOTE: {note}")
    print("QA audit complete -> deliverables/qa_report.json, deliverables/storyboard_contact_sheet.png, deliverables/motion_strip_5fps.png")
    if should_fail(qa_errors, qa_warnings, args.fail_on_warnings):
        print(
            f"Technical QA found {len(qa_errors)} error(s) and {len(qa_warnings)} advisory warning(s).",
            file=sys.stderr,
        )
        sys.exit(1)


if __name__ == "__main__":
    main()
