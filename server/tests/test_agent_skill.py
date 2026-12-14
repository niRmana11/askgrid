import io
import json
import subprocess
import sys
import zipfile
from pathlib import Path

import openpyxl

REPO_ROOT = Path(__file__).resolve().parents[2]
SKILL_CLI = REPO_ROOT / "skill" / "askgrid-analyst" / "scripts" / "askgrid_cli.py"
SAMPLE_CSV = REPO_ROOT / "server" / "app" / "sample_data" / "orders_sample.csv"


def _run_cli(*args: str) -> tuple[int, dict[str, object]]:
    proc = subprocess.run(
        [sys.executable, str(SKILL_CLI), *args],
        capture_output=True,
        text=True,
        check=False,
    )
    return proc.returncode, json.loads(proc.stdout)


def test_skill_profile_is_strictly_schema_only() -> None:
    code, payload = _run_cli("profile", "--file", str(SAMPLE_CSV))

    assert code == 0
    assert payload["row_count"] == 24
    assert payload["column_count"] == 11
    raw_dump = json.dumps(payload)
    assert "preview_rows" not in raw_dump
    assert "top_values" not in raw_dump
    assert "Kasun Perera" not in raw_dump
    assert "ORD-1001" not in raw_dump


def test_skill_run_derived_metric_and_multi_sheet_xlsx(tmp_path: Path) -> None:
    wb = openpyxl.Workbook()
    ws1 = wb.active
    assert ws1 is not None
    ws1.title = "Inventory"
    ws1.append(["product", "units", "price"])
    ws1.append(["Coffee", 10, 5.5])
    ws1.append(["Tea", 4, 4.0])

    ws2 = wb.create_sheet("Summary")
    ws2.append(["region", "sales"])
    ws2.append(["North", 1200])

    xlsx_path = tmp_path / "multi.xlsx"
    buf = io.BytesIO()
    wb.save(buf)
    xlsx_path.write_bytes(buf.getvalue())

    p_code, profile = _run_cli("profile", "--file", str(xlsx_path), "--sheet", "Inventory")
    assert p_code == 0
    assert profile["available_sheets"] == ["Inventory", "Summary"]
    assert profile["active_sheet"] == "Inventory"

    intent = json.dumps(
        {
            "operation": "group_aggregate",
            "group_by": "product",
            "agg": "sum",
            "derived_metric": {
                "left_column": "units",
                "op": "multiply",
                "right_column": "price",
                "label": "Total Revenue",
            },
        }
    )
    r_code, result = _run_cli(
        "run", "--file", str(xlsx_path), "--sheet", "Inventory", "--intent-json", intent
    )
    assert r_code == 0
    assert result["status"] == "ok"
    assert "total Total" not in str(result["headline"])
    audit = result["audit"]
    assert isinstance(audit, dict)
    assert audit["formula"] == "units × price"
    assert audit["columns_used"] == ["product", "units", "price"]


def test_skill_filter_rows_withholds_raw_rows_by_default() -> None:
    intent = json.dumps(
        {
            "operation": "filter_rows",
            "filters": [{"column": "city", "op": "eq", "value": "Colombo"}],
            "n": 5,
        }
    )
    code_strict, res_strict = _run_cli("run", "--file", str(SAMPLE_CSV), "--intent-json", intent)
    assert code_strict == 0
    assert res_strict["rows"] == []
    assert "privacy_note" in res_strict

    code_allow, res_allow = _run_cli(
        "run", "--file", str(SAMPLE_CSV), "--intent-json", intent, "--allow-rows"
    )
    assert code_allow == 0
    rows = res_allow["rows"]
    assert isinstance(rows, list)
    assert len(rows) > 0


def test_skill_rejects_macro_enabled_xlsm(tmp_path: Path) -> None:
    bad_file = tmp_path / "macros.xlsm"
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("xl/vbaProject.bin", b"fake-macro")
    bad_file.write_bytes(buf.getvalue())

    code, payload = _run_cli("profile", "--file", str(bad_file))
    assert code == 1
    assert payload["status"] == "error"
    assert "Macro-enabled" in str(payload["error"])
