import pytest

from app.schemas.intent import AnalysisIntent, DerivedMetric
from app.services.csv_parser import parse_csv_bytes
from app.services.engine import execute_intent
from app.services.intent_validator import IntentValidationError

SALES_CSV = (
    b"date,product,units,price,cost\n"
    b"2026-01-10,Coffee,10,5.50,3.00\n"
    b"2026-01-15,Tea,4,4.00,1.50\n"
    b"2026-02-02,Coffee,6,5.50,3.00\n"
    b"2026-02-12,Juice,0,6.00,2.50\n"
)


def test_group_aggregate_derived_multiply() -> None:
    """Compute total revenue (units * price) grouped by product without a revenue column."""
    parsed = parse_csv_bytes(SALES_CSV)
    intent = AnalysisIntent(
        operation="group_aggregate",
        group_by="product",
        agg="sum",
        derived_metric=DerivedMetric(
            left_column="units",
            op="multiply",
            right_column="price",
            label="Revenue",
        ),
    )
    res = execute_intent(parsed, intent)

    assert res.status == "ok"
    assert res.chart is not None
    points = {p.label: p.value for p in res.chart.points}
    assert points["Coffee"] == 88.0  # (10 * 5.5) + (6 * 5.5)
    assert points["Tea"] == 16.0  # 4 * 4.0
    assert points["Juice"] == 0.0
    assert res.audit is not None
    assert res.audit.formula == "units × price"
    assert res.audit.columns_used == ["product", "units", "price"]


def test_aggregate_derived_subtract_margin() -> None:
    parsed = parse_csv_bytes(SALES_CSV)
    intent = AnalysisIntent(
        operation="aggregate",
        agg="sum",
        derived_metric=DerivedMetric(
            left_column="price",
            op="subtract",
            right_column="cost",
            label="Unit Margin",
        ),
    )
    res = execute_intent(parsed, intent)

    assert res.status == "ok"
    assert res.data["value"] == 11.0  # 2.5 + 2.5 + 2.5 + 3.5
    assert res.audit is not None
    assert res.audit.formula == "price - cost"
    assert res.audit.columns_used == ["price", "cost"]


def test_derived_divide_handles_zero_denominator_safely() -> None:
    parsed = parse_csv_bytes(SALES_CSV)
    intent = AnalysisIntent(
        operation="aggregate",
        agg="mean",
        derived_metric=DerivedMetric(
            left_column="price",
            op="divide",
            right_column="units",
            label="Price per Unit",
        ),
    )
    res = execute_intent(parsed, intent)

    assert res.status == "ok"
    assert res.audit is not None
    assert res.audit.nulls_excluded == 1  # Juice has units=0 -> safely NaN
    assert res.audit.formula == "price ÷ units"


def test_time_series_with_derived_metric() -> None:
    parsed = parse_csv_bytes(SALES_CSV)
    intent = AnalysisIntent(
        operation="time_series",
        date_column="date",
        freq="month",
        agg="sum",
        derived_metric=DerivedMetric(
            left_column="units",
            op="multiply",
            right_column="price",
            label="Revenue",
        ),
    )
    res = execute_intent(parsed, intent)

    assert res.status == "ok"
    assert res.data["series"] == {"2026-01": 71.0, "2026-02": 33.0}
    assert res.audit is not None
    assert res.audit.formula == "units × price"
    assert res.audit.columns_used == ["date", "units", "price"]


def test_derived_metric_rejects_non_numeric_and_invalid_ops() -> None:
    parsed = parse_csv_bytes(SALES_CSV)

    with pytest.raises(IntentValidationError, match="requires a numeric column"):
        execute_intent(
            parsed,
            AnalysisIntent(
                operation="aggregate",
                agg="sum",
                derived_metric=DerivedMetric(
                    left_column="product",
                    op="multiply",
                    right_column="price",
                ),
            ),
        )

    with pytest.raises(IntentValidationError, match="not supported for operation"):
        execute_intent(
            parsed,
            AnalysisIntent(
                operation="correlation",
                column_x="units",
                column_y="price",
                derived_metric=DerivedMetric(
                    left_column="units",
                    op="multiply",
                    right_column="price",
                ),
            ),
        )


def test_clarification_needed_includes_numeric_column_hint() -> None:
    parsed = parse_csv_bytes(SALES_CSV)
    res = execute_intent(
        parsed,
        AnalysisIntent(
            operation="clarification_needed",
            reason="No discount column found.",
        ),
    )
    assert res.status == "clarification_needed"
    assert res.suggested_alternative is not None
    assert "units" in res.suggested_alternative
    assert "price" in res.suggested_alternative
