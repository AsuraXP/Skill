import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SKILL_ROOT / "scripts"))
from qa_policy import should_fail

RESET_SCRIPT = SKILL_ROOT / "scripts" / "new_project.py"
BUILD_SCRIPT = SKILL_ROOT / "scripts" / "build_video.py"
AUDIT_PLAN_SCRIPT = SKILL_ROOT / "scripts" / "audit_plan.py"


def make_project(root: Path) -> Path:
    project = root / "skill"
    (project / "scripts").mkdir(parents=True)
    shutil.copy2(RESET_SCRIPT, project / "scripts" / "new_project.py")
    return project


class NewProjectSafetyTests(unittest.TestCase):
    def run_reset(self, project: Path, *args: str) -> subprocess.CompletedProcess:
        return subprocess.run(
            [sys.executable, str(project / "scripts" / "new_project.py"), "--title", "Test Project", *args],
            cwd=project,
            capture_output=True,
            text=True,
        )

    def test_fresh_project_initializes_without_backup(self):
        with tempfile.TemporaryDirectory() as td:
            project = make_project(Path(td))
            result = self.run_reset(project)
            self.assertEqual(result.returncode, 0, result.stderr)
            plan = json.loads((project / "src" / "audio_plan.json").read_text())
            self.assertEqual(plan["title"], "Test Project")
            self.assertEqual(plan["language"], "und")
            self.assertEqual(plan["ambientBed"], "none")
            self.assertEqual(plan["beats"], [])
            self.assertFalse((project / ".project-backups").exists())

    def test_existing_empty_plan_is_also_preserved_by_default(self):
        with tempfile.TemporaryDirectory() as td:
            project = make_project(Path(td))
            (project / "src").mkdir()
            plan = project / "src" / "audio_plan.json"
            plan.write_text('{"title":"User plan","beats":[],"sources":["custom source"]}')
            result = self.run_reset(project)
            self.assertEqual(result.returncode, 2)
            self.assertIn("Nothing was changed", result.stderr)
            self.assertEqual(plan.read_text(), '{"title":"User plan","beats":[],"sources":["custom source"]}')

    def test_existing_project_refuses_without_modifying_files(self):
        with tempfile.TemporaryDirectory() as td:
            project = make_project(Path(td))
            original = {"title": "Keep Me", "beats": [{"id": "one"}]}
            (project / "src").mkdir()
            (project / "src" / "audio_plan.json").write_text(json.dumps(original))
            scene = project / "src" / "scenes" / "Beat.tsx"
            scene.parent.mkdir()
            scene.write_text("keep scene")
            result = self.run_reset(project)
            self.assertEqual(result.returncode, 2)
            self.assertIn("Nothing was changed", result.stderr)
            self.assertEqual(json.loads((project / "src" / "audio_plan.json").read_text()), original)
            self.assertEqual(scene.read_text(), "keep scene")
            self.assertFalse((project / ".project-backups").exists())

    def test_explicit_archive_preserves_state_before_reset(self):
        with tempfile.TemporaryDirectory() as td:
            project = make_project(Path(td))
            (project / "src" / "scenes").mkdir(parents=True)
            (project / "src" / "audio").mkdir()
            (project / "public").mkdir()
            (project / "deliverables").mkdir()
            plan_path = project / "src" / "audio_plan.json"
            plan_path.write_text(json.dumps({"title": "Old", "beats": [{"id": "old"}]}))
            (project / "src" / "timings.json").write_text('{"totalFrames": 12}')
            (project / "src" / "scenes" / "Beat.tsx").write_text("scene bytes")
            (project / "src" / "audio" / "voice.wav").write_bytes(b"voice bytes")
            (project / "public" / "audio_mix.wav").write_bytes(b"mix bytes")
            (project / "deliverables" / "final_video.mp4").write_bytes(b"render bytes")

            result = self.run_reset(project, "--archive-existing")
            self.assertEqual(result.returncode, 0, result.stderr)
            backup = next((project / ".project-backups").glob("before-reset-*"))
            self.assertEqual((backup / "src" / "audio_plan.json").read_text(), '{"title": "Old", "beats": [{"id": "old"}]}')
            self.assertEqual((backup / "src" / "scenes" / "Beat.tsx").read_text(), "scene bytes")
            self.assertEqual((backup / "src" / "audio" / "voice.wav").read_bytes(), b"voice bytes")
            self.assertEqual((backup / "public" / "audio_mix.wav").read_bytes(), b"mix bytes")
            self.assertEqual((backup / "deliverables" / "final_video.mp4").read_bytes(), b"render bytes")
            plan = json.loads(plan_path.read_text())
            self.assertEqual(plan["beats"], [])
            self.assertFalse(any((project / "src" / "scenes").iterdir()))
            self.assertFalse(any((project / "src" / "audio").iterdir()))
            self.assertFalse((project / "deliverables" / "final_video.mp4").exists())

    def test_backup_failure_aborts_before_reset(self):
        with tempfile.TemporaryDirectory() as td:
            project = make_project(Path(td))
            (project / "src").mkdir()
            plan = project / "src" / "audio_plan.json"
            plan.write_text('{"beats":[{"id":"keep"}]}')
            (project / ".project-backups").write_text("not a directory")
            result = self.run_reset(project, "--archive-existing")
            self.assertEqual(result.returncode, 3)
            self.assertIn("reset aborted", result.stderr)
            self.assertIn('"keep"', plan.read_text())


class QAPolicyTests(unittest.TestCase):
    def test_advisory_warnings_do_not_fail_by_default(self):
        self.assertFalse(should_fail([], ["no SFX", "long hold"], fail_on_warnings=False))

    def test_confirmed_errors_fail(self):
        self.assertTrue(should_fail(["missing video stream"], [], fail_on_warnings=False))

    def test_warning_failure_is_explicit_opt_in(self):
        self.assertTrue(should_fail([], ["heuristic note"], fail_on_warnings=True))

    def test_text_cards_do_not_get_automatic_typewriter_sfx(self):
        audio_source = (SKILL_ROOT / "scripts" / "generate_audio_and_sfx.py").read_text()
        self.assertNotIn('if b.get("isCard") and not b.get("sfxCues")', audio_source)
        plan_source = AUDIT_PLAN_SCRIPT.read_text()
        self.assertNotIn("No sfxCues defined across any beat", plan_source)


class AuditPlanIntegrationTests(unittest.TestCase):
    def test_no_voice_no_sfx_long_hold_passes_strict_audit(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            plan_path = root / "audio_plan.json"
            plan_path.write_text(json.dumps({
                "title": "Quiet film",
                "language": "en",
                "fps": 24,
                "width": 1080,
                "height": 1920,
                "ambientBed": "none",
                "underscore": "none",
                "beats": [{"id": "hold", "fromFrame": 0, "durationFrames": 240,
                           "words": "", "allowSilence": True, "is3D": False}],
            }))
            shim = root / "run_audit_with_piper_stub.py"
            shim.write_text(
                "import sys, types, runpy\n"
                f"sys.path.insert(0,{str(AUDIT_PLAN_SCRIPT.parent)!r})\n"
                "p=types.ModuleType('piper'); v=types.ModuleType('piper.voice'); c=types.ModuleType('piper.config')\n"
                "v.PiperVoice=object; c.SynthesisConfig=object\n"
                "sys.modules.update({'piper':p,'piper.voice':v,'piper.config':c})\n"
                f"sys.argv=[{str(AUDIT_PLAN_SCRIPT)!r},{str(plan_path)!r},'--strict']\n"
                f"runpy.run_path({str(AUDIT_PLAN_SCRIPT)!r},run_name='__main__')\n"
            )
            result = subprocess.run([sys.executable, str(shim)], cwd=root, capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn("Custom canvas/fps", result.stdout)
            self.assertNotIn("No sfxCues defined across any beat", result.stdout + result.stderr)

    def test_non_english_plan_refuses_to_silently_use_english_tts(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            plan_path = root / "audio_plan.json"
            plan_path.write_text(json.dumps({
                "title": "Local-language film", "language": "ne-NP", "fps": 30,
                "width": 1920, "height": 1080, "ambientBed": "none", "underscore": "none",
                "beats": [{"id": "greeting", "fromFrame": 0, "durationFrames": 60,
                           "words": "Namaste", "voice": "ryan"}],
            }))
            shim = root / "run_audit_with_piper_stub.py"
            shim.write_text(
                "import sys, types, runpy\n"
                f"sys.path.insert(0,{str(AUDIT_PLAN_SCRIPT.parent)!r})\n"
                "p=types.ModuleType('piper'); v=types.ModuleType('piper.voice'); c=types.ModuleType('piper.config')\n"
                "v.PiperVoice=object; c.SynthesisConfig=object\n"
                "sys.modules.update({'piper':p,'piper.voice':v,'piper.config':c})\n"
                f"sys.argv=[{str(AUDIT_PLAN_SCRIPT)!r},{str(plan_path)!r},'--strict']\n"
                f"runpy.run_path({str(AUDIT_PLAN_SCRIPT)!r},run_name='__main__')\n"
            )
            result = subprocess.run([sys.executable, str(shim)], cwd=root, capture_output=True, text=True)
            self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
            self.assertIn("provide a localized externalVoiceWav", result.stdout)


class BuildSafetyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec = importlib.util.spec_from_file_location("build_video", BUILD_SCRIPT)
        cls.build = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.build)

    def test_failed_or_empty_replacement_leaves_last_successful_render(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            deliverables = root / "deliverables"
            deliverables.mkdir()
            final = deliverables / "final_video.mp4"
            final.write_bytes(b"last good render")
            subtitles = deliverables / "subtitles.srt"
            subtitles.write_bytes(b"captions for last good render")
            staged = deliverables / ".final_video.building.mp4"
            staged_srt = deliverables / "subtitles.building.srt"
            with self.assertRaises(RuntimeError):
                self.build.promote_staged_render(str(staged), str(final))
            self.assertEqual(final.read_bytes(), b"last good render")
            self.assertEqual(subtitles.read_bytes(), b"captions for last good render")
            staged.write_bytes(b"new render passed QA")
            staged_srt.write_bytes(b"captions for new render")
            self.build.promote_staged_subtitles(str(staged_srt), str(subtitles))
            self.build.promote_staged_render(str(staged), str(final))
            self.assertEqual(final.read_bytes(), b"new render passed QA")
            self.assertEqual(subtitles.read_bytes(), b"captions for new render")
            self.assertFalse(staged.exists())
            self.assertFalse(staged_srt.exists())

    def test_old_deliverables_are_backed_up_before_cleanup(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            deliverables = root / "deliverables"
            deliverables.mkdir()
            original = deliverables / "final_video.mp4"
            original.write_bytes(b"previous approved render")
            subtitle = deliverables / "subtitles.srt"
            subtitle.write_text("previous captions")
            old_cwd = Path.cwd()
            try:
                os.chdir(root)
                self.build.clear_stale_deliverables()
            finally:
                os.chdir(old_cwd)
            self.assertTrue(original.exists())
            self.assertEqual(original.read_bytes(), b"previous approved render")
            self.assertTrue(subtitle.exists())
            self.assertEqual(subtitle.read_text(), "previous captions")
            backup = next((root / ".project-backups").glob("before-build-*/deliverables"))
            self.assertEqual((backup / "final_video.mp4").read_bytes(), b"previous approved render")
            self.assertEqual((backup / "subtitles.srt").read_text(), "previous captions")

    def test_backup_failure_preserves_current_deliverables(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            deliverables = root / "deliverables"
            deliverables.mkdir()
            final = deliverables / "final_video.mp4"
            final.write_bytes(b"keep")
            (root / ".project-backups").write_text("not a directory")
            old_cwd = Path.cwd()
            try:
                os.chdir(root)
                with self.assertRaises(RuntimeError):
                    self.build.clear_stale_deliverables()
            finally:
                os.chdir(old_cwd)
            self.assertEqual(final.read_bytes(), b"keep")

    def test_cache_cleanup_is_project_local(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            local_cache = root / ".cache" / "tmp" / "remotion-webpack-bundle-test"
            local_cache.mkdir(parents=True)
            self.build.cleanup_tmp_caches(str(root))
            self.assertFalse(local_cache.exists())


if __name__ == "__main__":
    unittest.main()
