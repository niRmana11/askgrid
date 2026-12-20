import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import App from './App'
import { SEO_PAGES, buildStructuredData } from './seo/pages'
import type { DatasetSessionResponse } from './types/api'

const MOCK_SESSION: DatasetSessionResponse = {
  session_id: '11111111-2222-4333-8444-555555555555',
  filename: 'orders_sample.csv',
  is_sample: true,
  expires_at: '2026-11-22T20:00:00+00:00',
  privacy_notice: 'Only column names and types are sent to AI.',
  profile: {
    row_count: 24,
    column_count: 2,
    duplicate_row_count: 0,
    encoding: 'utf-8-sig',
    delimiter: ',',
    date_format_note: 'ISO (YYYY-MM-DD)',
    columns: [
      {
        name: 'order_id',
        inferred_type: 'string',
        missing_count: 0,
        unique_count: 24,
        min_value: null,
        max_value: null,
        mean_value: null,
        median_value: null,
        top_values: ['ORD-1001'],
      },
      {
        name: 'revenue',
        inferred_type: 'float',
        missing_count: 0,
        unique_count: 22,
        min_value: 7000,
        max_value: 122400,
        mean_value: 40007.92,
        median_value: 32150,
        top_values: [],
      },
    ],
    preview_rows: [
      { order_id: 'ORD-1001', revenue: 7000 },
      { order_id: 'ORD-1002', revenue: 13775 },
    ],
  },
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('App dataset workspace', () => {
  it('renders upload panel, sample button, AI privacy notice, and below-the-fold guide', () => {
    render(<App />)

    expect(screen.getByText('AskGrid')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try Sample Dataset' })).toBeInTheDocument()
    expect(screen.getByText(/Privacy & AI Processing Notice/i)).toBeInTheDocument()
    expect(
      screen.getByText('How AskGrid analyzes spreadsheets without seeing your rows'),
    ).toBeInTheDocument()
    expect(screen.getByText('AskGrid vs pasting spreadsheets into ChatGPT')).toBeInTheDocument()
  })

  it('loads sample dataset, navigates interactive tabs with preview search, and deletes session', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_SESSION,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ session_id: MOCK_SESSION.session_id, deleted: true }),
      })
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Try Sample Dataset' }))

    await waitFor(() => {
      expect(screen.getByText('orders_sample.csv')).toBeInTheDocument()
      expect(
        screen.queryByText('How AskGrid analyzes spreadsheets without seeing your rows'),
      ).not.toBeInTheDocument()
    })

    // Switch to Data Preview tab and filter rows interactively
    fireEvent.click(screen.getByRole('button', { name: /Data Preview/i }))
    expect(screen.getByText('ORD-1001')).toBeInTheDocument()
    expect(screen.getByText('ORD-1002')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter preview rows'), {
      target: { value: '1002' },
    })
    expect(screen.queryByText('ORD-1001')).not.toBeInTheDocument()
    expect(screen.getByText('ORD-1002')).toBeInTheDocument()

    // Switch to Columns & Types tab and verify human-friendly type labels
    fireEvent.click(screen.getByRole('button', { name: /Columns & Types/i }))
    expect(screen.getByText('Number')).toBeInTheDocument()
    expect(screen.getByText('Text')).toBeInTheDocument()

    // Delete session cleanly
    fireEvent.click(screen.getByRole('button', { name: 'Delete Session Data' }))
    await waitFor(() => {
      expect(screen.getByText('Drop your CSV or Excel (.xlsx) file here')).toBeInTheDocument()
    })
  })

  it('displays a friendly error banner when API returns an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ detail: 'Binary file detected.' }),
      }),
    )

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Try Sample Dataset' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Binary file detected.')
    })
  })

  it('submits a question, renders verified answer & human audit panel, and sends feedback', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => MOCK_SESSION })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          headline: 'SUM(revenue) = 960,190.00',
          explanation: 'Computed deterministic sum of revenue across 24 matched rows.',
          data: { value: 960190.0 },
          rows: [],
          chart: {
            chart_type: 'kpi',
            title: 'SUM of revenue',
            x_label: null,
            y_label: null,
            points: [{ label: 'revenue', value: 960190.0, pct_of_total: null, x_value: null }],
          },
          audit: {
            operation: 'aggregate',
            columns_used: ['revenue'],
            formula: 'quantity × unit_price',
            filters_applied: [],
            rows_scanned: 24,
            rows_matched: 24,
            nulls_excluded: 0,
            date_format_used: 'ISO (YYYY-MM-DD)',
            execution_ms: 4.2,
          },
          suggested_alternative: null,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ recorded: true, total_helpful: 1, total_unhelpful: 0 }),
      })
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Try Sample Dataset' }))
    await waitFor(() => {
      expect(screen.getByText('What is the total revenue?')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: 'What is the total revenue?' }))
    await waitFor(() => {
      expect(screen.getByText('SUM(revenue) = 960,190.00')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /Show how this was calculated/i }))
    expect(screen.getByText('Summary Calculation')).toBeInTheDocument()
    expect(screen.getByText('quantity × unit_price')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Download PNG' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /See Pro Early Access/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close Pro waitlist dialog' }))

    fireEvent.click(screen.getByRole('button', { name: 'Mark answer helpful' }))
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(3)
    })
  })

  it('opens and closes the AskGrid Pro early access waitlist modal', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /Pro · Early Access/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Saved Work & Weekly Reports')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close Pro waitlist dialog' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders dedicated SEO landing page content and navigates via footer links', () => {
    window.scrollTo = vi.fn()
    render(<App initialPath="/chatgpt-excel-alternative" />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /A private ChatGPT alternative for Excel & CSV\./i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Why teams switch from ChatGPT to AskGrid for spreadsheets'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Data Quality Checker' }))
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Check CSV & Excel data quality in one click\./i,
      }),
    ).toBeInTheDocument()
    expect(screen.queryByText('ChatGPT / Raw AI Chat')).not.toBeInTheDocument()
  })

  it('runs a 1-click live demo prompt directly from an SEO landing page', async () => {
    window.scrollTo = vi.fn()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => MOCK_SESSION })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'ok',
          headline: 'Data quality report: 0 missing values, 0 duplicates',
          explanation: 'Scanned 24 rows across 2 columns.',
          data: {},
          rows: [],
          chart: null,
          audit: {
            operation: 'quality_report',
            columns_used: ['order_id', 'revenue'],
            formula: null,
            filters_applied: [],
            rows_scanned: 24,
            rows_matched: 24,
            nulls_excluded: 0,
            date_format_used: 'ISO (YYYY-MM-DD)',
            execution_ms: 2.1,
          },
          suggested_alternative: null,
        }),
      })
    vi.stubGlobal('fetch', fetchMock)

    render(<App initialPath="/csv-data-quality-checker" />)
    fireEvent.click(
      screen.getByRole('button', { name: /Run a full data quality check on this dataset/i }),
    )

    await waitFor(() => {
      expect(
        screen.getByText('Data quality report: 0 missing values, 0 duplicates'),
      ).toBeInTheDocument()
    })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('defines 8 unique SEO pages with valid structured data and zero em-dashes', () => {
    expect(SEO_PAGES).toHaveLength(8)
    const paths = new Set(SEO_PAGES.map((p) => p.path))
    const titles = new Set(SEO_PAGES.map((p) => p.title))
    expect(paths.size).toBe(8)
    expect(titles.size).toBe(8)

    for (const page of SEO_PAGES) {
      const jsonLd = JSON.stringify(buildStructuredData(page))
      expect(jsonLd).not.toContain('\u2014')
      expect(page.title).not.toContain('\u2014')
      expect(page.description).not.toContain('\u2014')
      if (page.path !== '/') {
        expect(jsonLd).toContain('BreadcrumbList')
      }
    }
  })
})
