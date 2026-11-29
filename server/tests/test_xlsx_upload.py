import io
import zipfile
from pathlib import Path

import openpyxl
import pytest
from fastapi.testclient import TestClient

from app.api.routes.datasets import get_session_store
from app.main import app
from app.services.csv_parser import CSVParseError
from app.services.session_store import EphemeralSessionStore
from app.services.xlsx_parser import parse_xlsx_bytes


def _make_workbook_bytes(sheets: dict[str, list[list[object]]]) -> bytes:
    wb = openpyxl.Workbook()
    first = True
    for name, rows in sheets.items():
        ws = wb.active if first else wb.create_sheet(title=name)
        assert ws is not None
        ws.title = name
        first = False
        for row in rows:
            ws.append(row)
    buf = io.BytesIO()
    wb.save(buf)
    wb.close()
    return buf.getvalue()


def test_parse_xlsx_multi_sheet_and_sheet_selection() -> None:
    xlsx_bytes = _make_workbook_bytes(
        {
            "Sales": [
                ["order_id", "revenue", "order_date"],
                ["ORD-1001", 12500.5, "2026-10-01"],
                ["ORD-1002", 8000.0, "2026-10-02"],
            ],
            "Inventory": [
                ["sku", "stock"],
                ["SKU-1", 40],
            ],
        }
    )

    first_sheet = parse_xlsx_bytes(xlsx_bytes)
    assert first_sheet.available_sheets == ["Sales", "Inventory"]
    assert first_sheet.active_sheet == "Sales"
    assert len(first_sheet.parsed.df) == 2
    assert first_sheet.parsed.column_types["order_id"] == "string"
    assert first_sheet.parsed.column_types["revenue"] == "float"

    second_sheet = parse_xlsx_bytes(xlsx_bytes, sheet_name="Inventory")
    assert second_sheet.active_sheet == "Inventory"
    assert list(second_sheet.parsed.df.columns) == ["sku", "stock"]


def test_parse_xlsx_rejects_disguised_macro_workbook() -> None:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("xl/vbaProject.bin", b"fake-macro-binary")
    with pytest.raises(CSVParseError, match="Macro-enabled"):
        parse_xlsx_bytes(buf.getvalue())


def test_parse_xlsx_rejects_zip_bomb() -> None:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        # 2 MB of zeros compresses to ~2 KB, triggering a 1 MB uncompressed limit
        zf.writestr("xl/worksheets/sheet1.xml", b"0" * (2 * 1024 * 1024))
    with pytest.raises(CSVParseError, match="safety limit"):
        parse_xlsx_bytes(buf.getvalue(), max_uncompressed_mb=1)


def test_upload_xlsx_endpoint_and_extension_guards(tmp_path: Path) -> None:
    store = EphemeralSessionStore(base_dir=tmp_path, ttl_minutes=60)
    app.dependency_overrides[get_session_store] = lambda: store
    try:
        client = TestClient(app)

        # 1. Valid multi-sheet .xlsx upload + sheet selection
        xlsx_bytes = _make_workbook_bytes(
            {
                "Orders": [["order_id", "amount"], ["ORD-1", 500], ["ORD-2", 700]],
                "Costs": [["item", "cost"], ["Box", 120]],
            }
        )
        res = client.post(
            "/api/v1/datasets/upload",
            files={"file": ("report.xlsx", xlsx_bytes, "application/octet-stream")},
            data={"sheet_name": "Costs"},
        )
        assert res.status_code == 201
        body = res.json()
        assert body["available_sheets"] == ["Orders", "Costs"]
        assert body["active_sheet"] == "Costs"
        assert body["profile"]["row_count"] == 1
        assert body["profile"]["columns"][0]["name"] == "item"

        # 2. Reject .xlsm macros
        macro_res = client.post(
            "/api/v1/datasets/upload",
            files={"file": ("macros.xlsm", b"fake", "application/octet-stream")},
        )
        assert macro_res.status_code == 400
        assert "Macro-enabled" in macro_res.json()["detail"]

        # 3. Reject legacy .xls
        xls_res = client.post(
            "/api/v1/datasets/upload",
            files={"file": ("old.xls", b"fake", "application/octet-stream")},
        )
        assert xls_res.status_code == 400
        assert "Legacy Excel" in xls_res.json()["detail"]
    finally:
        app.dependency_overrides.clear()


def test_parse_xlsx_mixed_dates_and_trailing_currency_amounts() -> None:
    from datetime import datetime

    xlsx_bytes = _make_workbook_bytes(
        {
            "Budget": [
                ["Date", "Department", "Actual Amount"],
                [datetime(2026, 5, 6), "Operations", "$12,997.45"],
                ["23/03/2026", "HR", 5025.38],
                ["2026.09.30", "Finance", "17222 USD"],
                ["Jan 20, 2026", "IT", "19,825.88"],
                ["TBD", "IT", None],
            ]
        }
    )
    res = parse_xlsx_bytes(xlsx_bytes)
    assert res.parsed.column_types["Date"] == "date"
    assert res.parsed.column_types["Actual Amount"] == "float"
    assert round(float(res.parsed.df["Actual Amount"].sum()), 2) == 55070.71
    assert int(res.parsed.df["Date"].isna().sum()) == 1


def test_openpyxl_uses_defusedxml_in_production() -> None:
    assert openpyxl.DEFUSEDXML is True
