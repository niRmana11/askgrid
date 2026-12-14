from __future__ import annotations

import io
import zipfile
from dataclasses import dataclass
from typing import Any

import openpyxl
import pandas as pd

from askgrid_core.services.csv_parser import CSVParseError, ParsedCSV, _normalize_columns

_ZIP_MAGIC = b"PK\x03\x04"
_MAX_ZIP_ENTRIES = 500


@dataclass(frozen=True)
class ParsedXLSX:
    """Container for a validated Excel sheet plus workbook sheet metadata."""

    parsed: ParsedCSV
    available_sheets: list[str]
    active_sheet: str


def _validate_xlsx_archive(raw_bytes: bytes, *, max_uncompressed_mb: int = 50) -> None:
    """Reject corrupt archives, ZIP bombs, and disguised macro-enabled workbooks."""
    if not raw_bytes.startswith(_ZIP_MAGIC):
        raise CSVParseError(
            "Invalid Excel file. Please upload a valid .xlsx workbook or .csv file."
        )

    try:
        with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
            infos = zf.infolist()
            if len(infos) > _MAX_ZIP_ENTRIES:
                raise CSVParseError("Excel workbook contains too many internal files.")

            total_uncompressed = 0
            max_uncompressed_bytes = max_uncompressed_mb * 1024 * 1024
            for info in infos:
                if info.filename.lower().endswith("vbaproject.bin"):
                    raise CSVParseError(
                        "Macro-enabled Excel files (.xlsm) are not allowed for security. "
                        "Please save as a standard .xlsx or .csv file."
                    )
                total_uncompressed += info.file_size
                if total_uncompressed > max_uncompressed_bytes:
                    raise CSVParseError(
                        f"Excel file expands beyond the {max_uncompressed_mb} MB safety limit."
                    )
    except zipfile.BadZipFile as exc:
        raise CSVParseError("Corrupt or unreadable .xlsx file.") from exc


def _row_has_data(row: tuple[Any, ...]) -> bool:
    return any(cell is not None and str(cell).strip() != "" for cell in row)


def _clean_headers(raw_header: tuple[Any, ...]) -> list[str]:
    """Trim trailing empty columns and ensure unique, non-empty column names."""
    last_non_empty = -1
    for idx, cell in enumerate(raw_header):
        if cell is not None and str(cell).strip() != "":
            last_non_empty = idx
    trimmed = raw_header[: last_non_empty + 1]

    seen: dict[str, int] = {}
    headers: list[str] = []
    for idx, cell in enumerate(trimmed, start=1):
        base = str(cell).strip() if cell is not None and str(cell).strip() else f"Column_{idx}"
        count = seen.get(base, 0) + 1
        seen[base] = count
        headers.append(base if count == 1 else f"{base}_{count}")
    return headers


def parse_xlsx_bytes(
    raw_bytes: bytes,
    *,
    sheet_name: str | None = None,
    max_size_mb: int = 10,
    max_uncompressed_mb: int = 50,
    max_rows: int = 100_000,
    max_columns: int = 50,
) -> ParsedXLSX:
    """Validate and parse a single sheet from an uploaded .xlsx workbook."""
    max_bytes = max_size_mb * 1024 * 1024
    if not raw_bytes:
        raise CSVParseError("Uploaded Excel file is empty.")
    if len(raw_bytes) > max_bytes:
        raise CSVParseError(f"File exceeds maximum allowed size of {max_size_mb} MB.")

    _validate_xlsx_archive(raw_bytes, max_uncompressed_mb=max_uncompressed_mb)

    try:
        wb = openpyxl.load_workbook(io.BytesIO(raw_bytes), read_only=True, data_only=True)
    except Exception as exc:
        raise CSVParseError(f"Could not open Excel workbook: {exc}") from exc

    try:
        sheet_names = list(wb.sheetnames)
        if not sheet_names:
            raise CSVParseError("Excel workbook contains no worksheets.")

        if sheet_name is not None:
            if sheet_name not in sheet_names:
                raise CSVParseError(f"Sheet '{sheet_name}' was not found in this workbook.")
            target_sheet = sheet_name
        else:
            target_sheet = sheet_names[0]

        ws = wb[target_sheet]
        headers: list[str] | None = None
        data_rows: list[list[Any]] = []

        for row in ws.iter_rows(values_only=True):
            if not _row_has_data(row):
                continue
            if headers is None:
                headers = _clean_headers(row)
                if not headers:
                    raise CSVParseError("Excel sheet has no readable column headers.")
                if len(headers) > max_columns:
                    raise CSVParseError(
                        f"Excel sheet exceeds maximum allowed {max_columns} columns."
                    )
                continue

            if len(data_rows) >= max_rows:
                raise CSVParseError(f"Excel sheet exceeds maximum allowed {max_rows:,} rows.")

            padded = list(row[: len(headers)])
            if len(padded) < len(headers):
                padded.extend([None] * (len(headers) - len(padded)))
            data_rows.append(padded)
    finally:
        wb.close()

    if headers is None or not data_rows:
        raise CSVParseError(f"Excel sheet '{target_sheet}' contains no data rows.")

    df = pd.DataFrame(data_rows, columns=headers)
    df, column_types, date_format_note = _normalize_columns(df)

    parsed = ParsedCSV(
        df=df,
        encoding="xlsx",
        delimiter="sheet",
        date_format_note=date_format_note,
        column_types=column_types,
    )
    return ParsedXLSX(parsed=parsed, available_sheets=sheet_names, active_sheet=target_sheet)
