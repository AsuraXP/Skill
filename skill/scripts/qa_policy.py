"""Shared QA exit policy: confirmed errors fail; heuristic warnings are opt-in failures."""


def should_fail(errors, warnings, fail_on_warnings=False):
    """Return whether an audit should exit non-zero for its collected findings."""
    return bool(errors) or (bool(fail_on_warnings) and bool(warnings))
