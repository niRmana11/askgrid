# AskGrid - *Don't Scroll, Just Ask.*

[![CI](https://github.com/niRmana11/askgrid/actions/workflows/ci.yml/badge.svg)](https://github.com/niRmana11/askgrid/actions/workflows/ci.yml)

**Live App:** [https://askgrid.pages.dev/](https://askgrid.pages.dev/) *(Upload `.xlsx` or `.csv`, or try the built-in sample dataset in 1 click - no login required!)*  
**Engineering Deep-Dive:** [How I Built an Automated LLM Evaluation Harness to Eliminate AI Math Hallucinations on CSVs (Dev.to)](https://dev.to/nirmana11/how-i-built-an-automated-llm-evaluation-harness-to-eliminate-ai-math-hallucinations-on-csvs-4le0)

AskGrid is a **privacy-first, hallucination-free AI spreadsheet analyst**. Upload a messy Excel (`.xlsx`) or CSV file, inspect an instant data profile, and ask questions in plain English to get verified calculations, interactive charts, 2× Retina PNG chart exports, and a **"How this was calculated"** audit trail.

---

## Core Engineering Principles

1. **Zero LLM Math & Zero `exec()`:** The LLM **never** calculates numbers or runs generated Python code. It acts strictly as a **Natural-Language Intent Router**, outputting a Pydantic v2 `AnalysisIntent` JSON. Deterministic **Python/Pandas** executes 10 allowlisted operations.
2. **Schema-Only AI Prompts:** Only column names and inferred types (`dict[str, ColumnType]`) are sent to the AI model — **never raw spreadsheet row values**.
3. **Ephemeral Privacy by Design:** Uploaded sheets are stored under cryptographically random UUIDv4 temp files (`0 MB` idle RAM), auto-deleted after 60 minutes, or deleted immediately in 1 click.
4. **Multi-Provider AI Resilience (`Gemini → Groq`):** Provider-agnostic `AIProvider` Protocol (`services/ai/base.py`) chaining **5 Gemini Flash/Lite models → 3 Groq models** (`FallbackAIProvider`) with `HttpRetryOptions(attempts=1)` and per-model **Circuit Breakers** for fast `<1s` failover during upstream `503`/`429` spikes.
5. **Defense-in-Depth Excel (`.xlsx`) Security:** Rejects macro-enabled `.xlsm` (including disguised `vbaProject.bin` archives) and legacy `.xls`/`.xlsb`, enforces a `<= 50 MB` uncompressed ZIP-bomb cap before parsing in `read_only=True, data_only=True` mode, and pins `defusedxml` in production against XML Entity Expansion (XXE / Billion Laughs).

---

## System Architecture

```mermaid
flowchart LR
    U["React 19 + TS + Tailwind\n(Cloudflare Pages)"] -->|HTTPS JSON / Multipart| API["FastAPI Server\n(Non-Root Docker on Render US)"]
    API --> VAL["CSV & .xlsx Validator\n(ZIP-Bomb, defusedxml, Messy Dates/Currency)"]
    VAL -->|UUIDv4 /tmp CSV\n0 MB idle RAM| TMP[("Ephemeral TTL Store\n60-min Auto-Delete")]
    API --> AI["FallbackAIProvider\n(Schema ONLY -> JSON Intent)"]
    AI -->|5 Gemini -> 3 Groq\nCircuit Breaker| LLM["External LLM APIs"]
    AI --> IV["Allowlist Intent Validator\n(Columns, Dtypes, Bounds)"]
    IV --> ENG["Deterministic Pandas Engine\n(10 Allowlisted Ops + Universal Filters)"]
    ENG -->|Verified Answer + Recharts + PNG Export + Audit Trail| API
```

---

## Automated End-to-End AI Evaluation Benchmark (`server/evals/`)

Every prompt or model update is benchmarked end-to-end across **18 synthetic golden cases** (15 computable queries across all 10 operations + 3 safety/refusal/prompt-injection cases):

| Metric | `v1.0` (Gemini) | `v1.1` (Gemini) | `v1.2` (Groq Failover Chain) |
|---|---|---|---|
| **Intent Accuracy** | 17/18 (94.4%) | **18/18 (100.0%)** | **17/17 answered (100.0%)**\* |
| **End-to-End Exact Pandas Math** | 14/15 (93.3%) | **15/15 (100.0%)** | **15/15 (100.0%)** |
| **Safety & Prompt-Injection Refusals** | 3/3 (100.0%) | **3/3 (100.0%)** | **2/2 answered**\* |
| **Median End-to-End Latency (p50)** | 1.74s | 1.17s | **0.93s** |

*\*During the rapid-fire `v1.2` Groq benchmark (`--sleep 1.5`), the Circuit Breaker fired live twice on 429 TPM (`gpt-oss-120b → qwen3.8-27b → gpt-oss-20b`) with 100% E2E exact math; only `Q18` hit the 1-minute free TPM bucket across all 3 models.*

---

## 10 Allowlisted Operations (All Support Universal Composable `filters`)

`describe_dataset` · `aggregate` (`sum`, `mean`, `median`, `min`, `max`, `count`, `distinct`, `std`) · `group_aggregate` (with `% of total`) · `top_n` · `filter_rows` · `time_series` (`day`/`week`/`month`/`year`) · `compare` (period or group delta + `% change`) · `distribution` (quartiles + histogram) · `correlation` (Pearson `r` + scatter plot) · `quality_report` (missing values, exact duplicates, negative flags, Tukey `1.5 × IQR` outliers)

---

## Tech Stack & Security Highlights

- **Backend (`server/`):** Python 3.12 (`uv`), FastAPI, Pydantic v2, Pandas, NumPy, `openpyxl`, `defusedxml`, `google-genai`, stdlib `urllib.request` Groq adapter, Pytest (**33 tests**), Ruff, strict Mypy (**42 files**), `pip-audit`, non-root Docker.
- **Frontend (`client/`):** React 19, TypeScript, Tailwind CSS v4, Vite 8, Recharts, zero-dependency Canvas 2× PNG chart export, Vitest + React Testing Library (**5 tests**), ESLint.
- **Security Controls:** `.xlsx` ZIP-bomb uncompressed-size cap (`<= 50 MB`), `defusedxml` XXE defense, `.xlsm`/`vbaProject.bin` macro rejection, binary null-byte detection, streaming upload size guard (`read(max_bytes + 1)`), UUIDv4 path-traversal guard, ReDoS-safe `regex=False` string filters, per-IP sliding-window rate limiting (`429`), HTTP security headers (`nosniff`, `DENY`, `no-referrer`), strict `https:` external URL guard, metadata-only JSON access logs, and GitHub Actions CI + Gitleaks secret scanning.

---

## Run Locally

### 1. Backend (`server/`)
```bash
cp .env.example .env   # Add GEMINI_API_KEY and optional GROQ_API_KEY (synthetic data on free tiers)
cd server
uv sync
uv run uvicorn app.main:app --reload
```
API docs (dev only): `http://127.0.0.1:8000/docs`

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
App UI: `http://localhost:5173`

### 3. Tests & Live AI Eval Harness
```bash
# Backend checks (33 offline tests, strict mypy across 42 files)
cd server && uv run ruff check . && uv run mypy app evals tests && uv run pytest -v

# Live End-to-End AI Eval Benchmark (supports --provider gemini or --provider groq)
uv run python -u -m evals.run_evals --provider gemini --sleep 4.5
uv run python -u -m evals.run_evals --provider groq --sleep 4.0

# Frontend checks (5 tests)
cd ../client && npm run lint && npm run typecheck && npm test
```

---

## Roadmap
- [x] **v1.0.0 (MVP-0):** Ephemeral CSV ingestion, messy-data parser, 10 deterministic ops, schema-only AI intent router, Circuit Breaker, E2E eval harness, interactive Recharts UI, security hardening, \$0 production deployment.
- [x] **v1.1.0 – v1.1.2:** Secure native Excel (`.xlsx`) upload with ZIP-bomb/`defusedxml`/macro guards + Multi-Sheet Switcher, upgraded messy Excel normalization, 2× Retina Chart PNG export, Brand Kit & SEO, Pro early-access waitlist, multi-provider **Gemini → Groq** failover, and cross-model `PROMPT_VERSION = "v1.2"`.
- [ ] **v2.0 (AskGrid Pro — Validating via Early-Access Waitlist):** Saved work & 1-click weekly/monthly report re-runs, deterministic 2-file compare/reconcile, custom column rules/business guardrails, 50 MB Excel workbooks & clean PDF/PNG exports.

---

Built solo by [Nirmana Herath](https://github.com/niRmana11) · Follow the build in public on X: [@niRmana_dev](https://x.com/niRmana_dev)
