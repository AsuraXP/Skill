import importlib.util
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import voice_router
import audit_plan
import generate_audio_and_sfx


class VoiceRouterTests(unittest.TestCase):
    def test_default_and_female_aliases_use_requested_providers(self):
        self.assertEqual(voice_router.resolve_voice().provider, "edge")
        self.assertEqual(voice_router.resolve_voice().name, "en-US-BrianMultilingualNeural")
        female = voice_router.resolve_voice("female")
        self.assertEqual((female.provider, female.name), ("kokoro", "af_heart"))

    def test_piper_is_available_only_by_explicit_preset_and_keeps_legacy_alias(self):
        self.assertEqual(voice_router.resolve_voice("piper:joe").name, "joe")
        self.assertEqual(voice_router.resolve_voice("ryan").provider, "piper")
        with self.assertRaises(ValueError):
            voice_router.resolve_voice("piper:not-a-voice")

    def test_language_mismatch_blocks_fallback(self):
        selection = voice_router.resolve_voice("brian")
        self.assertIn("ne-NP", voice_router.voice_language_error("ne-NP", selection))
        self.assertIsNone(voice_router.voice_language_error("en", selection))
        with self.assertRaisesRegex(ValueError, "localized externalVoiceWav"):
            generate_audio_and_sfx.load_voices({"language": "ne-NP", "beats": [{"id": "n", "words": "Namaste"}]})

    def test_auditor_and_generator_measure_same_shared_cached_wav(self):
        samples = np.sin(np.linspace(0, 70, 22050)).astype(np.float32) * 0.2
        with tempfile.TemporaryDirectory() as td, mock.patch.object(voice_router, "CACHE_DIR", td), mock.patch.object(
            voice_router, "_synthesize_raw", return_value=(samples, 22050)
        ), mock.patch.object(voice_router, "provider_available", return_value=True):
            selection = voice_router.resolve_voice("brian")
            audit_duration, audit_path = audit_plan.get_or_synth_wav(selection, "Shared voice cache check", 1.02)
            generated = generate_audio_and_sfx.synth_line(selection, "Shared voice cache check", 1.02)
            self.assertAlmostEqual(audit_duration, len(generated) / generate_audio_and_sfx.SR, places=5)
            self.assertEqual(len(list(Path(td).glob("*.wav"))), 1)
            self.assertTrue(Path(audit_path).is_file())

    def test_voice_cache_key_separates_provider_and_rate(self):
        a = voice_router.resolve_voice("brian")
        b = voice_router.resolve_voice("female")
        self.assertNotEqual(voice_router.cache_key(a, "line", 1.0), voice_router.cache_key(b, "line", 1.0))
        self.assertNotEqual(voice_router.cache_key(a, "line", 1.0), voice_router.cache_key(a, "line", 1.2))


if __name__ == "__main__":
    unittest.main()
