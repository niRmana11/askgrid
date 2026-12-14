"""Sync AskGrid's core analytics engine into skill/askgrid-analyst and build the upload ZIP."""

from __future__ import annotations

import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SERVER_APP = ROOT / "server" / "app"
SKILL_DIR = ROOT / "skill" / "askgrid-analyst"
CORE_DST = SKILL_DIR / "scripts" / "askgrid_core"
DIST_ZIP = ROOT / "skill" / "dist" / "askgrid-analyst.zip"

CORE_MODULES = [
    "schemas/dataset.py",
    "schemas/intent.py",
    "schemas/analysis.py",
    "services/formatting.py",
    "services/csv_parser.py",
    "services/xlsx_parser.py",
    "services/intent_validator.py",
    "services/engine_advanced.py",
    "services/engine.py",
]

FORBIDDEN_TOKENS = ("fastapi", "uvicorn", "google.genai", "urllib", "subprocess", "eval(", "exec(")


def sync_core() -> None:
    if CORE_DST.exists():
        shutil.rmtree(CORE_DST)
    (CORE_DST / "schemas").mkdir(parents=True, exist_ok=True)
    (CORE_DST / "services").mkdir(parents=True, exist_ok=True)

    for init_dir in (CORE_DST, CORE_DST / "schemas", CORE_DST / "services"):
        (init_dir / "__init__.py").write_text("", encoding="utf-8")

    for rel in CORE_MODULES:
        src = SERVER_APP / rel
        dst = CORE_DST / rel
        text = src.read_text(encoding="utf-8")
        text = text.replace("from app.", "from askgrid_core.")
        if "from __future__ import annotations" not in text:
            text = "from __future__ import annotations\n\n" + text
        dst.write_text(text, encoding="utf-8")

    # Security self-check before zipping
    for py_file in (SKILL_DIR / "scripts").rglob("*.py"):
        content = py_file.read_text(encoding="utf-8")
        for token in FORBIDDEN_TOKENS:
            if token in content:
                raise RuntimeError(f"Forbidden token '{token}' found in {py_file}")


def build_zip() -> Path:
    DIST_ZIP.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(DIST_ZIP, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for path in sorted(SKILL_DIR.rglob("*")):
            if path.is_dir():
                continue
            if "__pycache__" in path.parts or path.name == ".DS_Store" or path.suffix == ".pyc":
                continue
            arcname = Path("askgrid-analyst") / path.relative_to(SKILL_DIR)
            zf.write(path, arcname.as_posix())
    return DIST_ZIP


if __name__ == "__main__":
    sync_core()
    out = build_zip()
    print(f"Synced {len(CORE_MODULES)} core modules and built {out}")
