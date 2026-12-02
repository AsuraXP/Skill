#!/usr/bin/env python3
"""
Full-Autopilot Hybrid 2D+3D Video Builder (Local Self-Contained + GitHub Actions Parallel Matrix):
Default Mode:
  python3 scripts/build_video.py MainVideo src/audio_plan.json
  1. Keeps all runtime dependencies, .venv, Piper voices, VO cache, bundles, and Chromium temps
     strictly inside this working folder (.venv/ and .cache/) so removing the folder leaves zero leftovers
  2. Auto-bootstraps dependencies if missing (`setup.sh`)
  3. Clears stale deliverables, auto-paces & validates plan (`audit_plan.py --auto-pace --strict`)
  4. Generates audio mix, EBU R128 mastering, timings, SRT (`generate_audio_and_sfx.py`)
  5. Bundles ONCE, chunks 2D & 3D safely based on host RAM/CPU, runs DOM layout audit (`audit_layout.cjs`)
  6. Concatenates, muxes, runs strict single-pass render QA (`audit_render.py --strict`)

CI Parallel Matrix Mode (used by .github/workflows/render-video.yml):
  1. --prepare-ci [--max-jobs 6] [--work-dir .ci_work]
  2. --render-ci-job <job_id> [--work-dir .ci_work]
  3. --stitch-ci [--work-dir .ci_work]
"""
import argparse, ctypes, glob, json, os, shutil, subprocess, sys

def run(cmd):
    print("+", " ".join(cmd))
    subprocess.run(cmd, check=True)

def find_venv_python(repo_root):
    for rel in (os.path.join(".venv", "bin", "python"), os.path.join(".venv", "Scripts", "python.exe")):
        cand = os.path.join(repo_root, rel)
        if os.path.isfile(cand):
            return cand
    return None

def repo_python(repo_root):
    return find_venv_python(repo_root) or sys.executable

def npx_bin():
    return shutil.which("npx") or "npx"

def configure_local_env(repo_root):
    cache_root = os.path.join(repo_root, ".cache")
    tmp_dir = os.path.join(cache_root, "tmp")
    xdg_dir = os.path.join(cache_root, "xdg")
    pip_dir = os.path.join(cache_root, "pip")
    npm_dir = os.path.join(cache_root, "npm")
    for d in (
        os.path.join(cache_root, "voices"),
        os.path.join(cache_root, "vo_cache"),
        os.path.join(cache_root, "work"),
        tmp_dir,
        xdg_dir,
    ):
        os.makedirs(d, exist_ok=True)
    os.environ.setdefault("PIPER_VOICES_DIR", os.path.join(cache_root, "voices"))
    os.environ.setdefault("PIPER_CACHE_DIR", os.path.join(cache_root, "vo_cache"))
    os.environ["TMPDIR"] = tmp_dir
    os.environ["TEMP"] = tmp_dir
    os.environ["TMP"] = tmp_dir
    os.environ["XDG_CACHE_HOME"] = xdg_dir
    os.environ["PIP_CACHE_DIR"] = pip_dir
    os.environ["npm_config_cache"] = npm_dir
    return cache_root

def cleanup_tmp_caches(repo_root):
    tmp_roots = [os.path.join(repo_root, ".cache", "tmp"), "/tmp"]
    names = [
        "remotion-webpack-bundle-*",
        "remotion-v4.*",
        "puppeteer_dev_chrome_profile-*",
        "react-motion-render*",
    ]
    for root in tmp_roots:
        if not os.path.isdir(root):
            continue
        for pat in names:
            for p in glob.glob(os.path.join(root, pat)):
                shutil.rmtree(p, ignore_errors=True)

def clear_stale_deliverables():
    os.makedirs("deliverables", exist_ok=True)
    for pat in [
        "deliverables/plan_audit.json",
        "deliverables/layout_audit.json",
        "deliverables/qa_report.json",
        "deliverables/final_video.mp4",
        "deliverables/video_raw.mp4",
        "deliverables/subtitles.srt",
        "deliverables/storyboard_contact_sheet*.png",
        "deliverables/motion_strip_5fps.png",
    ]:
        for p in glob.glob(pat):
            if os.path.exists(p):
                os.remove(p)

def get_total_ram_mb():
    try:
        with open("/proc/meminfo") as f:
            for line in f:
                if line.startswith("MemTotal:"):
                    return int(line.split()[1]) // 1024
    except Exception:
        pass
    if sys.platform == "darwin":
        try:
            out = subprocess.check_output(["sysctl", "-n", "hw.memsize"], text=True).strip()
            return int(out) // (1024 * 1024)
        except Exception:
            pass
    if os.name == "nt":
        try:
            class MEMORYSTATUSEX(ctypes.Structure):
                _fields_ = [
                    ("dwLength", ctypes.c_ulong),
                    ("dwMemoryLoad", ctypes.c_ulong),
                    ("ullTotalPhys", ctypes.c_ulonglong),
                    ("ullAvailPhys", ctypes.c_ulonglong),
                    ("ullTotalPageFile", ctypes.c_ulonglong),
                    ("ullAvailPageFile", ctypes.c_ulonglong),
                    ("ullTotalVirtual", ctypes.c_ulonglong),
                    ("ullAvailVirtual", ctypes.c_ulonglong),
                    ("sullAvailExtendedVirtual", ctypes.c_ulonglong),
                ]
            stat = MEMORYSTATUSEX()
            stat.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
            if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(stat)):
                return int(stat.ullTotalPhys // (1024 * 1024))
        except Exception:
            pass
    return 4096

def detect_render_profile():
    cpus = os.cpu_count() or 2
    ram_mb = get_total_ram_mb()
    if ram_mb >= 6000:
        return {
            "ramMb": ram_mb,
            "cpus": cpus,
            "max2dChunk": 300,
            "max3dChunk": 120,
            "conc2d": str(min(4, max(2, cpus))),
            "conc3d": str(min(2, max(1, cpus // 2))),
        }
    return {
        "ramMb": ram_mb,
        "cpus": cpus,
        "max2dChunk": 240,
        "max3dChunk": 75,
        "conc2d": str(min(2, cpus)),
        "conc3d": "1",
    }

def uses_three_anywhere():
    for path in glob.glob("src/**/*.tsx", recursive=True) + glob.glob("src/**/*.ts", recursive=True):
        with open(path) as f:
            txt = f.read()
        if "@remotion/three" in txt or "SafeThreeCanvas" in txt:
            return True
    return False

def group_segments(beats, profile):
    segs = []
    max_chunk = lambda is3d: profile["max3dChunk"] if is3d else profile["max2dChunk"]
    for b in beats:
        is3d = bool(b.get("is3D", False))
        f0 = b["fromFrame"]
        f1 = f0 + b["durationFrames"] - 1
        mc = max_chunk(is3d)
        cur = f0
        while cur <= f1:
            part_end = min(f1, cur + mc - 1)
            if segs and segs[-1]["is3D"] == is3d and (part_end - segs[-1]["start"] + 1) <= mc:
                segs[-1]["end"] = part_end
            else:
                segs.append({"start": cur, "end": part_end, "is3D": is3d})
            cur = part_end + 1
    for i, s in enumerate(segs):
        s["idx"] = i
        dur = s["end"] - s["start"] + 1
        s["cost"] = dur * (3 if s["is3D"] else 1)
    return segs

def pack_ci_jobs(segs, max_jobs=6):
    if not segs:
        return []
    n_jobs = max(1, min(max_jobs, len(segs)))
    total_cost = sum(s["cost"] for s in segs)
    target_per_job = max(1.0, total_cost / float(n_jobs))

    jobs = [[] for _ in range(n_jobs)]
    job_idx = 0
    cur_cost = 0
    for i, s in enumerate(segs):
        rem_segs = len(segs) - i
        rem_jobs = n_jobs - job_idx
        if job_idx < n_jobs - 1 and jobs[job_idx] and (cur_cost >= target_per_job or rem_segs <= rem_jobs - 1):
            if rem_segs > rem_jobs - 1 or cur_cost >= target_per_job:
                job_idx += 1
                cur_cost = 0
        jobs[job_idx].append(s)
        cur_cost += s["cost"]
    return [{"jobId": idx, "segments": j} for idx, j in enumerate(jobs) if j]

def ensure_environment(repo_root):
    need_setup = False
    if shutil.which("ffmpeg") is None:
        need_setup = True
    if not os.path.exists(os.path.join(repo_root, "node_modules", "@remotion", "cli")):
        need_setup = True
    venv_py = find_venv_python(repo_root)
    if not venv_py:
        need_setup = True
    elif not need_setup:
        chk = subprocess.run(
            [venv_py, "-c", "import piper, numpy, scipy, PIL"],
            capture_output=True,
        )
        if chk.returncode != 0:
            need_setup = True
    if need_setup and os.path.exists(os.path.join(repo_root, "setup.sh")):
        print("Environment dependencies missing — running setup.sh automatically...")
        run(["bash", "./setup.sh"])

def mux_segments_and_audio(seg_files, segs_dir):
    concat_txt = os.path.join(segs_dir, "concat.txt")
    with open(concat_txt, "w") as cf:
        for sf in seg_files:
            cf.write(f"file '{os.path.abspath(sf)}'\n")

    run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_txt,
        "-i", "public/audio_mix.wav",
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-preset", "slow", "-crf", "16",
        "-profile:v", "high", "-x264-params", "aq-mode=3",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "256k", "-shortest",
        "deliverables/final_video.mp4"
    ])

def render_segment(repo_root, bundle_dir, comp, seg, out_seg, profile):
    conc = profile["conc3d"] if seg["is3D"] else profile["conc2d"]
    cmd = [
        npx_bin(), "remotion", "render", bundle_dir, comp, out_seg,
        "--codec=h264", "--crf=12", f"--concurrency={conc}", "--muted",
        f"--frames={seg['start']}-{seg['end']}",
    ]
    if seg["is3D"]:
        cmd.append("--gl=swangle")
    run(cmd)
    cleanup_tmp_caches(repo_root)

def main():
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    if not os.path.exists("package.json") and os.path.exists(os.path.join(repo_root, "package.json")):
        os.chdir(repo_root)
    else:
        repo_root = os.getcwd()

    cache_root = configure_local_env(repo_root)

    ap = argparse.ArgumentParser()
    ap.add_argument("comp", nargs="?", default="MainVideo")
    ap.add_argument("plan_path", nargs="?", default="src/audio_plan.json")
    ap.add_argument("--no-auto-pace", action="store_true", help="Disable automatic beat duration rebalancing")
    ap.add_argument("--no-strict", action="store_true", help="Warn without failing build exit code")
    ap.add_argument("--no-auto-setup", action="store_true", help="Skip automatic setup.sh dependency check")
    ap.add_argument("--prepare-ci", action="store_true", help="Run plan/audio/bundle/DOM checks and emit CI matrix")
    ap.add_argument("--render-ci-job", type=int, default=None, help="Render a specific CI matrix job ID")
    ap.add_argument("--stitch-ci", action="store_true", help="Concatenate CI segments, mux audio, and run strict QA")
    ap.add_argument("--max-jobs", type=int, default=6, help="Max parallel CI jobs for --prepare-ci")
    ap.add_argument("--work-dir", default=None, help="Override bundle/segment working directory")
    args = ap.parse_args()

    comp = args.comp
    plan_path = args.plan_path
    strict = not args.no_strict
    profile = detect_render_profile()

    work_root = args.work_dir or os.path.join(cache_root, "work")
    segs_dir = os.path.join(work_root, "segs")
    bundle_dir = os.path.join(work_root, "bundle")

    # CI Stage 2: Render single matrix job
    if args.render_ci_job is not None:
        ci_plan_path = os.path.join(work_root, "ci_plan.json")
        with open(ci_plan_path) as f:
            ci_plan = json.load(f)
        job = next((j for j in ci_plan["jobs"] if j["jobId"] == args.render_ci_job), None)
        if not job:
            raise SystemExit(f"CI job {args.render_ci_job} not found in {ci_plan_path}")
        os.makedirs(segs_dir, exist_ok=True)
        cleanup_tmp_caches(repo_root)
        for seg in job["segments"]:
            out_seg = os.path.join(segs_dir, f"seg_{seg['idx']:03d}.mp4")
            render_segment(repo_root, bundle_dir, ci_plan["comp"], seg, out_seg, profile)
        print(f"CI job {args.render_ci_job} complete ({len(job['segments'])} segment(s)).")
        return

    # CI Stage 3: Stitch segments + run post-render QA
    if args.stitch_ci:
        ci_plan_path = os.path.join(work_root, "ci_plan.json")
        with open(ci_plan_path) as f:
            ci_plan = json.load(f)
        seg_files = [
            os.path.join(segs_dir, f"seg_{s['idx']:03d}.mp4")
            for j in ci_plan["jobs"]
            for s in j["segments"]
        ]
        os.makedirs("deliverables", exist_ok=True)
        mux_segments_and_audio(seg_files, segs_dir)
        audit_cmd = [repo_python(repo_root), "scripts/audit_render.py", "deliverables/final_video.mp4", ci_plan["planPath"]]
        if strict:
            audit_cmd.append("--strict")
        run(audit_cmd)
        cleanup_tmp_caches(repo_root)
        print("CI stitch & strict QA complete -> deliverables/final_video.mp4")
        return

    if not args.no_auto_setup:
        ensure_environment(repo_root)

    py = repo_python(repo_root)
    clear_stale_deliverables()
    shutil.rmtree(segs_dir, ignore_errors=True)
    shutil.rmtree(bundle_dir, ignore_errors=True)
    os.makedirs(segs_dir, exist_ok=True)
    cleanup_tmp_caches(repo_root)

    plan_cmd = [py, "scripts/audit_plan.py", plan_path]
    if not args.no_auto_pace:
        plan_cmd.append("--auto-pace")
    if strict:
        plan_cmd.append("--strict")
    run(plan_cmd)

    run([py, "scripts/generate_audio_and_sfx.py", plan_path])

    with open(plan_path) as f:
        plan = json.load(f)
    beats = plan["beats"]
    has_explicit_3d = any("is3D" in b for b in beats)
    segs = group_segments(beats, profile)

    run([npx_bin(), "remotion", "bundle", "src/index.ts", "--out-dir", bundle_dir])

    # Run DOM layout, runtime JS/WebGL error & text-density audit BEFORE spending minutes rendering video
    layout_cmd = ["node", "scripts/audit_layout.cjs", comp, plan_path, bundle_dir]
    if strict:
        layout_cmd.append("--strict")
    run(layout_cmd)

    # CI Stage 1: Emit matrix
    if args.prepare_ci:
        jobs = pack_ci_jobs(segs, max_jobs=args.max_jobs)
        ci_plan = {
            "comp": comp,
            "planPath": plan_path,
            "profile": profile,
            "jobs": jobs,
        }
        os.makedirs(work_root, exist_ok=True)
        with open(os.path.join(work_root, "ci_plan.json"), "w") as f:
            json.dump(ci_plan, f, indent=2)
        matrix_ids = [j["jobId"] for j in jobs]
        with open(os.path.join(work_root, "matrix.json"), "w") as f:
            json.dump({"job_id": matrix_ids}, f)
        cleanup_tmp_caches(repo_root)
        print(f"CI prepare complete: {len(segs)} segment(s) across {len(jobs)} parallel job(s). Matrix={matrix_ids}")
        return

    try:
        if has_explicit_3d or len(segs) > 1:
            print(
                f"Hybrid 2D/3D chunking active ({profile['ramMb']}MB RAM, {profile['cpus']} CPUs): "
                f"{len(segs)} segment(s), conc2D={profile['conc2d']}, conc3D={profile['conc3d']}"
            )
            seg_files = []
            for seg in segs:
                out_seg = os.path.join(segs_dir, f"seg_{seg['idx']:03d}.mp4")
                render_segment(repo_root, bundle_dir, comp, seg, out_seg, profile)
                seg_files.append(out_seg)
            mux_segments_and_audio(seg_files, segs_dir)
        else:
            is3d_any = uses_three_anywhere() or any(b.get("is3D") for b in beats)
            conc = profile["conc3d"] if is3d_any else profile["conc2d"]
            render_cmd = [
                npx_bin(), "remotion", "render", bundle_dir, comp,
                "deliverables/video_raw.mp4", "--codec=h264", "--crf=12", f"--concurrency={conc}",
            ]
            if is3d_any:
                render_cmd.append("--gl=swangle")
            run(render_cmd)
            run([
                "ffmpeg", "-y", "-i", "deliverables/video_raw.mp4",
                "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                "-profile:v", "high", "-x264-params", "aq-mode=3",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "-c:a", "aac", "-b:a", "256k",
                "deliverables/final_video.mp4"
            ])
            os.remove("deliverables/video_raw.mp4")

        audit_cmd = [py, "scripts/audit_render.py", "deliverables/final_video.mp4", plan_path]
        if strict:
            audit_cmd.append("--strict")
        run(audit_cmd)
    finally:
        shutil.rmtree(bundle_dir, ignore_errors=True)
        shutil.rmtree(segs_dir, ignore_errors=True)
        cleanup_tmp_caches(repo_root)

    print("DONE! Final deliverable at deliverables/final_video.mp4")

if __name__ == "__main__":
    main()
