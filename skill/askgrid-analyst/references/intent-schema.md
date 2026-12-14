# AskGrid `AnalysisIntent` JSON Reference

Every `run` call accepts one JSON object matching `AnalysisIntent`. Always use **exact column names** returned by `profile`.

## 10 Allowlisted Operations

| Operation | Purpose | Required Fields |
|---|---|---|
| `describe_dataset` | Row/column overview | `operation` |
| `quality_report` | Missing cells, duplicates, negatives, IQR outliers | `operation` |
| `aggregate` | Single KPI (`sum`, `mean`, `median`, `min`, `max`, `count`, `count_distinct`, `std`) | `agg`, and `metric_column` OR `derived_metric` (`null` allowed when `agg="count"`) |
| `group_aggregate` | Full breakdown across all groups (auto-includes `% of total` for `sum`/`count`) | `group_by`, `agg`, and `metric_column` OR `derived_metric` |
| `top_n` | Top or bottom `n` (1..50) groups | `group_by`, `agg`, `n`, `direction` (`"desc"` or `"asc"`), and `metric_column` OR `derived_metric` |
| `filter_rows` | Count/find matching rows | `filters`, optional `sort_by`, `direction`, `n` (1..50) |
| `time_series` | Chronological trend (`day`, `week`, `month`, `year`) | `date_column` (type `date`), `freq`, `agg`, and `metric_column` OR `derived_metric` |
| `compare` | Side-by-side comparison with delta & `% change` | `compare_column`, `compare_a`, `compare_b`, `agg`, and `metric_column` OR `derived_metric` |
| `distribution` | Min, Q1, median, mean, Q3, max, and histogram bins | numeric `metric_column` OR `derived_metric` |
| `correlation` | Pearson `r` between two numeric columns | numeric `column_x`, `column_y` |

## Universal `filters`
Optional array on any operation:
```json
{ "column": "city", "op": "eq", "value": "Colombo" }
```
- **String columns:** `"eq"`, `"neq"`, `"contains"` (ReDoS-safe literal substring)
- **Numeric columns:** `"eq"`, `"neq"`, `"gt"`, `"gte"`, `"lt"`, `"lte"` (plain number string like `"5000"`, never `"$5,000"`)
- **Date columns:** `"eq"`, `"neq"`, `"gt"`, `"gte"`, `"lt"`, `"lte"` with ISO `"YYYY-MM-DD"` (for `compare` on dates, use ISO prefixes like `"2026-09"` vs `"2026-10"`)

## Safe Row-Level `derived_metric`
Allowed on `aggregate`, `group_aggregate`, `top_n`, `time_series`, `compare`, and `distribution`. Both columns must be numeric (`integer` or `float`). Division by `0` safely converts to `NaN`.

Allowed `op` values: `"multiply"`, `"add"`, `"subtract"`, `"divide"`.

### Example 1: Revenue by Product (`units * price`)
```json
{
  "operation": "group_aggregate",
  "group_by": "product",
  "agg": "sum",
  "derived_metric": {
    "left_column": "units",
    "op": "multiply",
    "right_column": "price",
    "label": "Revenue"
  }
}
```

### Example 2: Top 3 Customers in Colombo
```json
{
  "operation": "top_n",
  "group_by": "customer",
  "metric_column": "revenue",
  "agg": "sum",
  "n": 3,
  "direction": "desc",
  "filters": [{ "column": "city", "op": "eq", "value": "Colombo" }]
}
```

### Example 3: Compare Two Months
```json
{
  "operation": "compare",
  "compare_column": "order_date",
  "compare_a": "2026-09",
  "compare_b": "2026-10",
  "metric_column": "revenue",
  "agg": "sum"
}
```
