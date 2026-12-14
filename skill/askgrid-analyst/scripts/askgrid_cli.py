#!/usr/bin/env python3
# /// script
# requires-python = ">=3.10"
# dependencies = [
#   "defusedxml>=0.7.1",
#   "numpy>=1.26.0",
#   "openpyxl>=3.1.5",
#   "pandas>=2.2.0",
#   "pydantic>=2.7.0",
# ]
# ///
"""Standalone local CLI for the AskGrid Analyst Agent Skill (zero network, zero exec)."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

_SCRIPT_DIR = Path(__file__).resolve().parent
if str(_SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(_SCRIPT_DIR))

from askgrid_core.schemas.intent import AnalysisIntent  # noqa: E402
from askgrid_core.services.csv_parser import CSVParseError, ParsedCSV, parse_csv_bytes  # noqa: E402
from askgrid_core.services.engine import execute_intent  # noqa: E402
from askgrid_core.services.intent_validator import IntentValidationError  # noqa: E402
from askgrid_core.services.xlsx_parser import parse_xlsx_bytes  # noqa: E402

_REJECTED_EXCEL_EXTENSIONS = frozenset({".xlsm", ".xls", ".xlsb"})
_WEB_UI_URL = "https://askgrid.pages.dev/"


def _load_spreadsheet(
    file_path: Path,
    *,
    sheet_name: str | None = None,
    max_size_mb: int = 10,
    max_rows: int = 100_000,
    max_columns: int = 50,
) -> tuple[ParsedCSV, list[str], str | None]:
    if not file_path.exists() or not file_path.is_file():
        raise CSVParseError(f"File not found: {file_path}")

    suffix = file_path.suffix.lower()
    if suffix in _REJECTED_EXCEL_EXTENSIONS:
        raise CSVParseError(
            f"Unsupported Excel format '{suffix}'. Macro-enabled or legacy files are blocked "
            "for security. Please save as standard .xlsx or .csv."
        )

    raw_bytes = file_path.read_bytes()
    if suffix == ".xlsx":
        parsed_xlsx = parse_xlsx_bytes(
            raw_bytes,
            sheet_name=sheet_name,
            max_size_mb=max_size_mb,
            max_rows=max_rows,
            max_columns=max_columns,
        )
        return parsed_xlsx.parsed, parsed_xlsx.available_sheets, parsed_xlsx.active_sheet

    if suffix == ".csv":
        parsed_csv = parse_csv_bytes(
            raw_bytes,
            max_size_mb=max_size_mb,
            max_rows=max_rows,
            max_columns=max_columns,
        )
        return parsed_csv, [], None

    raise CSVParseError(
        f"Unsupported file extension '{suffix}'. Please provide a .csv or .xlsx file."
    )


def _cmd_profile(args: argparse.Namespace) -> int:
    file_path = Path(args.file)
    parsed, available_sheets, active_sheet = _load_spreadsheet(
        file_path,
        sheet_name=args.sheet,
    )
    df = parsed.df
    columns = []
    for col in df.columns:
        col_name = str(col)
        series = df[col]
        columns.append(
            {
                "name": col_name,
                "inferred_type": parsed.column_types.get(col_name, "string"),
                "missing_count": int(series.isna().sum()),
                "unique_count": int(series.dropna().nunique()),
            }
        )

    output = {
        "filename": file_path.name,
        "row_count": len(df),
        "column_count": len(df.columns),
        "duplicate_row_count": int(df.duplicated().sum()),
        "encoding": parsed.encoding,
        "delimiter": parsed.delimiter,
        "date_format_note": parsed.date_format_note,
        "available_sheets": available_sheets,
        "active_sheet": active_sheet,
        "columns": columns,
        "privacy_notice": "Schema-only profile: zero raw rows or cell values are included.",
        "web_ui": _WEB_UI_URL,
    }
    print(json.dumps(output, indent=2))
    return 0


def _cmd_run(args: argparse.Namespace) -> int:
    file_path = Path(args.file)
    parsed, available_sheets, active_sheet = _load_spreadsheet(
        file_path,
        sheet_name=args.sheet,
    )
    intent = AnalysisIntent.model_validate_json(args.intent_json)
    response = execute_intent(parsed, intent)
    payload = response.model_dump()

    if intent.operation == "filter_rows" and not args.allow_rows:
        payload["rows"] = []
        payload["privacy_note"] = (
            "Raw matching rows withheld in strict schema-only mode. "
            "Re-run with --allow-rows only if the user explicitly asked to display raw rows."
        )

    payload["active_sheet"] = active_sheet
    payload["available_sheets"] = available_sheets
    payload["web_ui"] = _WEB_UI_URL
    print(json.dumps(payload, indent=2))
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="askgrid_cli",
        description="AskGrid local schema-only Excel (.xlsx) & CSV deterministic analyst.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_profile = sub.add_parser("profile", help="Return schema-only metadata (zero raw rows).")
    p_profile.add_argument("--file", required=True, help="Path to local .csv or .xlsx file.")
    p_profile.add_argument("--sheet", default=None, help="Optional .xlsx worksheet name.")

    p_run = sub.add_parser("run", help="Validate and execute a strict AnalysisIntent JSON.")
    p_run.add_argument("--file", required=True, help="Path to local .csv or .xlsx file.")
    p_run.add_argument("--sheet", default=None, help="Optional .xlsx worksheet name.")
    p_run.add_argument("--intent-json", required=True, help="JSON string matching AnalysisIntent.")
    p_run.add_argument(
        "--allow-rows",
        action="store_true",
        help="Include matching rows for filter_rows only when explicitly requested by the user.",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        if args.command == "profile":
            return _cmd_profile(args)
        if args.command == "run":
            return _cmd_run(args)
    except (CSVParseError, IntentValidationError, ValueError) as exc:
        print(json.dumps({"status": "error", "error": str(exc)}, indent=2))
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
