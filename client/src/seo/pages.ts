export const SITE_ORIGIN = 'https://askgrid.pages.dev'

export interface SeoHighlight {
    step: string
    title: string
    description: string
}

export interface SeoFaq {
    question: string
    answer: string
}

export interface SeoPageConfig {
    path: string
    navLabel: string
    title: string
    description: string
    badge: string
    headlineLead: string
    headlineHighlight: string
    subheadline: string
    sectionHeading: string
    geoSummary: string
    highlights: SeoHighlight[]
    examplePrompts: string[]
    showComparisonTable: boolean
    comparisonHeading?: string
    faqs: SeoFaq[]
    priority: string
}

export const SEO_PAGES: readonly SeoPageConfig[] = [
    {
        path: '/',
        navLabel: 'AI Excel & CSV Analyst',
        title: 'AskGrid - Free Privacy-First AI Excel (.xlsx) & CSV Analyst',
        description:
            'Upload any Excel (.xlsx) or CSV spreadsheet and ask questions in plain English. Get verified charts, safe formulas, and exact Python math without sending raw rows to AI. Free, no signup.',
        badge: 'Private · Accurate · Free Beta',
        headlineLead: 'Ask your spreadsheet anything.',
        headlineHighlight: 'Trust every number.',
        subheadline:
            'Upload a CSV or Excel (.xlsx) file and ask questions in plain English. Get instant charts, exact calculations, and a clear explanation of how every answer was found.',
        sectionHeading: 'How AskGrid analyzes spreadsheets without seeing your rows',
        geoSummary:
            'AskGrid is a free, browser-based AI Excel and CSV analyst that keeps private business rows off the LLM. Only column headers and data types are used to build a validated JSON query plan, while deterministic Python and Pandas compute every chart and total.',
        highlights: [
            {
                step: '01',
                title: 'Schema-only profiling',
                description:
                    'Drop any .xlsx or .csv file. Only column names and inferred data types are shared with the AI, never your raw rows.',
            },
            {
                step: '02',
                title: 'Deterministic Python math',
                description:
                    'Ask in plain English. Python and Pandas run exact totals, rankings, trends, quality checks, and safe formulas like units * price.',
            },
            {
                step: '03',
                title: 'Audit trail & 2x PNG export',
                description:
                    'Inspect every column, formula, filter, and row count used, then export clean charts to PNG in one click.',
            },
        ],
        examplePrompts: [
            'What is the total revenue and percentage share by category?',
            'Show top 5 products by quantity * unit_price',
            'Show monthly revenue trend over time',
            'Check data quality, duplicates, and outliers',
        ],
        showComparisonTable: true,
        comparisonHeading: 'AskGrid vs pasting spreadsheets into ChatGPT',
        faqs: [
            {
                question: 'Does AskGrid send my raw Excel or CSV rows to ChatGPT or an LLM?',
                answer:
                    'No. AskGrid uses schema-only AI routing. Only your column headers and inferred data types are sent to the AI to create a structured query plan. Your raw spreadsheet rows stay on the Python calculation backend.',
            },
            {
                question: 'How does AskGrid avoid AI math hallucinations?',
                answer:
                    'The AI never calculates numbers. It selects from 10 allowlisted analytical operations and safe binary row formulas (such as multiply, add, subtract, and divide), and deterministic Python and Pandas compute the exact result.',
            },
            {
                question: 'What file types and spreadsheet sizes are supported?',
                answer:
                    'AskGrid supports standard CSV files and multi-sheet Excel (.xlsx) workbooks up to 10 MB. Macro-enabled files (.xlsm) and disguised macros are blocked automatically for security.',
            },
            {
                question: 'How long are uploaded files kept?',
                answer:
                    'Uploaded files are temporary and automatically deleted after 60 minutes, or immediately whenever you click Delete Session Data. No account or login is required.',
            },
            {
                question:
                    'Can AskGrid calculate formulas like units times price when no total column exists?',
                answer:
                    'Yes. AskGrid supports safe derived metrics across numeric columns, such as Quantity times Unit Cost or Revenue minus Cost, and displays the exact computed formula inside the audit panel.',
            },
        ],
        priority: '1.0',
    },
    {
        path: '/chatgpt-excel-alternative',
        navLabel: 'ChatGPT Alternative',
        title: 'Private ChatGPT Alternative for Excel & CSV (Zero Raw Rows Sent) | AskGrid',
        description:
            'Analyze Excel (.xlsx) and CSV files without pasting private rows into ChatGPT. AskGrid routes queries with schema-only AI and calculates exact results in Python with an audit trail.',
        badge: 'Zero Raw Rows to AI · No Login',
        headlineLead: 'A private ChatGPT alternative',
        headlineHighlight: 'for Excel & CSV.',
        subheadline:
            'Stop pasting customer names, supplier costs, or financial rows into AI chat boxes. AskGrid shares only column headers with AI and computes every number deterministically in Python.',
        sectionHeading: 'Why teams switch from ChatGPT to AskGrid for spreadsheets',
        geoSummary:
            'AskGrid is a privacy-first ChatGPT alternative built specifically for Excel (.xlsx) and CSV analysis. Unlike general AI chatbots that ingest raw rows or run arbitrary generated code, AskGrid sends only column names and data types to the LLM and executes allowlisted Pandas math with a full audit trail.',
        highlights: [
            {
                step: '01',
                title: 'No raw rows in AI prompts',
                description:
                    'Customer names, emails, prices, and transaction rows never enter an LLM prompt or chat history.',
            },
            {
                step: '02',
                title: 'Zero exec() or guessed totals',
                description:
                    'Every sum, average, filter, and formula runs through strictly validated Python operations instead of token prediction.',
            },
            {
                step: '03',
                title: 'Every answer is verifiable',
                description:
                    'Open "Show how this was calculated" to verify columns, formulas, filters, and exact row counts in seconds.',
            },
        ],
        examplePrompts: [
            'Show total revenue by city excluding Cancelled orders',
            'Compare average revenue between Colombo and Kandy',
            'What is the total gross sales using quantity * unit_price by category?',
            'Check missing values, duplicates, and outliers',
        ],
        showComparisonTable: true,
        comparisonHeading: 'AskGrid vs ChatGPT for Excel & CSV analysis',
        faqs: [
            {
                question: 'Why is AskGrid safer than uploading an Excel file to ChatGPT?',
                answer:
                    'When you upload a file to ChatGPT, raw cell values enter the chat session and model pipeline. AskGrid profiles the file locally on the backend and sends only column headers and inferred types to the AI to build a JSON query plan.',
            },
            {
                question: 'Does AskGrid run AI-generated Python code with exec()?',
                answer:
                    'No. AskGrid never executes arbitrary AI-generated Python code. The AI only chooses from 10 allowlisted operations and 4 safe binary math operators, which are validated by Pydantic before Pandas runs them.',
            },
            {
                question: 'Do I need a ChatGPT Plus subscription or an account to use AskGrid?',
                answer:
                    'No. AskGrid is free to use in your browser with no account, no login, and no credit card required.',
            },
            {
                question: 'Can I delete my uploaded spreadsheet right after getting my chart?',
                answer:
                    'Yes. Click Delete Session Data to remove your temporary session immediately, or let it auto-expire after 60 minutes.',
            },
        ],
        priority: '0.9',
    },
    {
        path: '/analyze-csv-online',
        navLabel: 'CSV Analyzer',
        title: 'Free Online CSV Analyzer & Chart Generator (No Signup) | AskGrid',
        description:
            'Upload any CSV file up to 10 MB (100,000 rows) and analyze it in plain English. Automatic delimiter, encoding, date, and currency cleanup with verified Python calculations.',
        badge: 'Up to 100k Rows · Instant CSV Profiling',
        headlineLead: 'Analyze any CSV file online.',
        headlineHighlight: 'No signup required.',
        subheadline:
            'Drop messy CSV exports with mixed dates, currency strings, or UTF-8 BOM headers. Ask plain-English questions and get verified totals, tables, and charts in seconds.',
        sectionHeading: 'Built for real-world messy CSV exports',
        geoSummary:
            'AskGrid is a free online CSV analyzer that automatically detects encodings, delimiters, mixed date formats, and currency strings without requiring login. It profiles column types locally, translates plain-English questions into validated Pandas operations, and outputs verifiable charts and summaries.',
        highlights: [
            {
                step: '01',
                title: 'Auto-handles messy CSVs',
                description:
                    'Detects UTF-8/UTF-8-BOM encodings, comma or semicolon delimiters, mixed dates, and formatted currencies like $1,250 or 17222 USD.',
            },
            {
                step: '02',
                title: 'Instant profiling & search',
                description:
                    'Inspect row counts, missing counts, unique counts, and searchable preview rows right inside your browser.',
            },
            {
                step: '03',
                title: 'Plain-English answers & charts',
                description:
                    'Run groupings, filters, top-N rankings, distributions, and correlations without writing a single SQL or Python line.',
            },
        ],
        examplePrompts: [
            'Summarize this CSV dataset',
            'Show total revenue and percentage share by city',
            'Filter rows where status equals Paid',
            'What is the correlation between quantity and revenue?',
        ],
        showComparisonTable: false,
        faqs: [
            {
                question: 'How large of a CSV file can I analyze online with AskGrid?',
                answer:
                    'AskGrid supports CSV files up to 10 MB and 100,000 rows in the free web app, with fast on-demand Pandas execution.',
            },
            {
                question: 'What if my CSV uses semicolons or has currency symbols like $ or USD?',
                answer:
                    'AskGrid automatically detects delimiters and strips common currency symbols and trailing currency codes during numeric profiling so calculations work without manual cleanup.',
            },
            {
                question: 'Are my CSV rows sent to an external AI model?',
                answer:
                    'No. Only the column names and inferred types go to the AI to plan the query. Your actual CSV rows stay on the Python calculation backend.',
            },
            {
                question: 'Can I test the CSV analyzer before uploading my own file?',
                answer:
                    'Yes. Click Try Sample Dataset to load a sample orders CSV in one click and explore live charts and audit trails.',
            },
        ],
        priority: '0.9',
    },
    {
        path: '/ai-excel-analyzer',
        navLabel: 'Excel (.xlsx) Analyzer',
        title: 'Free AI Excel (.xlsx) Multi-Sheet Analyzer with Audit Trail | AskGrid',
        description:
            'Upload multi-sheet Excel (.xlsx) workbooks and ask questions in plain English. Switch sheets cleanly, block unsafe macros automatically, and verify every Python calculation.',
        badge: 'Multi-Sheet .xlsx · Macro Protected',
        headlineLead: 'Analyze Excel (.xlsx) workbooks',
        headlineHighlight: 'with verified math.',
        subheadline:
            'Drop any multi-sheet .xlsx workbook, switch tabs effortlessly, and turn plain-English questions into exact charts and formula audits without writing pivot tables.',
        sectionHeading: 'Safe multi-sheet Excel (.xlsx) analysis in your browser',
        geoSummary:
            'AskGrid is a free AI Excel (.xlsx) analyzer supporting multi-sheet workbooks up to 10 MB. Before parsing, it validates ZIP structure, enforces ZIP-bomb caps, blocks macro-enabled files, and uses defusedxml, then computes deterministic Pandas totals and interactive charts without exposing raw rows to an LLM.',
        highlights: [
            {
                step: '01',
                title: 'Multi-sheet workbook switching',
                description:
                    'Detect every worksheet inside your .xlsx workbook and switch between tabs cleanly without re-uploading.',
            },
            {
                step: '02',
                title: 'Hardened .xlsx ingestion',
                description:
                    'Blocks .xlsm and disguised vbaProject.bin macros, checks ZIP magic bytes, caps uncompressed size, and uses defusedxml.',
            },
            {
                step: '03',
                title: 'Skip manual pivot tables',
                description:
                    'Ask for grouped totals, top products, monthly trends, or derived formulas like quantity * unit_cost in plain English.',
            },
        ],
        examplePrompts: [
            'What is the total gross value by product using quantity * unit_price?',
            'Show monthly revenue totals over time',
            'Compare total revenue between Electronics and Furniture',
            'Show bottom 5 products by total revenue',
        ],
        showComparisonTable: false,
        faqs: [
            {
                question: 'Does AskGrid support multi-sheet Excel (.xlsx) files?',
                answer:
                    'Yes. AskGrid detects all worksheets in your .xlsx file and lets you switch between sheets directly from the workspace header.',
            },
            {
                question: 'Why does AskGrid block .xlsm and macro-enabled Excel files?',
                answer:
                    'Blocking macro-enabled formats (.xlsm, .xlsb) and disguised vbaProject.bin payloads protects both users and the server from macro malware while keeping standard .xlsx workbooks fast and safe.',
            },
            {
                question: 'Do Excel formulas need to be pre-calculated before uploading?',
                answer:
                    'AskGrid reads cached formula values from .xlsx cells and can also compute safe on-the-fly binary formulas (such as multiply, add, subtract, and divide) across numeric columns.',
            },
            {
                question: 'Is my Excel workbook kept private?',
                answer:
                    'Yes. Only column headers and data types are sent to the AI for query planning, and uploaded workbooks automatically delete after 60 minutes or immediately in one click.',
            },
        ],
        priority: '0.9',
    },
    {
        path: '/csv-data-quality-checker',
        navLabel: 'Data Quality Checker',
        title: 'Free CSV & Excel Data Quality Checker (Missing Values & Outliers) | AskGrid',
        description:
            'Audit any CSV or Excel (.xlsx) file for missing values, duplicate rows, negative anomalies, and statistical IQR outliers in seconds. Free, private, no signup.',
        badge: 'Missing Values · Duplicates · IQR Outliers',
        headlineLead: 'Check CSV & Excel data quality',
        headlineHighlight: 'in one click.',
        subheadline:
            'Spot missing cells, duplicate rows, unexpected negative numbers, and extreme IQR outliers before sharing a report or importing data into your database.',
        sectionHeading: 'Automated spreadsheet health checks powered by Pandas',
        geoSummary:
            'AskGrid includes a free CSV and Excel data quality checker that scans spreadsheets for missing values per column, exact duplicate rows, negative number anomalies, and statistical IQR outliers. All checks run deterministically in Python while keeping raw cell contents private from LLMs.',
        highlights: [
            {
                step: '01',
                title: 'Missing & duplicate scan',
                description:
                    'Immediately see exact missing-value counts per column and duplicate row totals across up to 100,000 rows.',
            },
            {
                step: '02',
                title: 'IQR outlier detection',
                description:
                    'Automatically calculates lower and upper interquartile fences on numeric columns to surface extreme values.',
            },
            {
                step: '03',
                title: 'Mixed date & type profiling',
                description:
                    'Detects mixed ISO and day-first date formats, inconsistent numeric strings, and column cardinality automatically.',
            },
        ],
        examplePrompts: [
            'Run a full data quality check on this dataset',
            'Check for missing values, duplicates, and outliers',
            'Show the distribution of revenue values',
            'Summarize all columns and row counts',
        ],
        showComparisonTable: false,
        faqs: [
            {
                question: 'What issues does the AskGrid data quality checker detect?',
                answer:
                    'It reports exact missing-value counts per column, duplicate row counts, negative numeric values, statistical IQR outliers (with fences), and mixed date formatting notes.',
            },
            {
                question: 'How are outliers calculated?',
                answer:
                    'AskGrid uses the standard deterministic interquartile range (IQR) method in Python/Pandas (Q1 - 1.5 * IQR and Q3 + 1.5 * IQR) rather than asking an AI model to guess anomalies.',
            },
            {
                question: 'Can I audit sensitive customer or finance CSVs safely?',
                answer:
                    'Yes. Quality calculations run locally on the Python backend without sending raw rows to an LLM, and you can delete your session data immediately when finished.',
            },
            {
                question: 'Does it work on both Excel (.xlsx) and CSV files?',
                answer:
                    'Yes. Upload any standard .csv or multi-sheet .xlsx workbook up to 10 MB to run instant profiling and quality reports.',
            },
        ],
        priority: '0.8',
    },
    {
        path: '/excel-chart-generator',
        navLabel: 'Chart Generator',
        title: 'Free AI Excel & CSV Chart Generator (2x PNG Export, No Login) | AskGrid',
        description:
            'Turn Excel (.xlsx) or CSV questions into crisp bar, horizontal bar, line, histogram, and scatter charts with 1-click 2x Retina PNG export. Exact Python math, no login.',
        badge: 'Instant Charts · 1-Click 2x PNG Export',
        headlineLead: 'Turn Excel & CSV data into',
        headlineHighlight: 'exportable charts.',
        subheadline:
            'Ask for a breakdown, trend, or comparison in plain English. AskGrid picks the clearest chart type automatically, labels every bar cleanly, and exports sharp 2x PNGs for slides.',
        sectionHeading: 'Clean presentation-ready charts backed by verified numbers',
        geoSummary:
            'AskGrid is a free AI Excel and CSV chart generator that turns natural-language questions into interactive bar, horizontal bar, line, histogram, and scatter visualizations. Every value is computed in Python and Pandas and exports to crisp 2x Retina PNG images with a full calculation audit trail.',
        highlights: [
            {
                step: '01',
                title: 'Smart automatic chart layouts',
                description:
                    'Automatically switches dense breakdowns (more than 7 categories) to readable horizontal bar charts so no labels get cut off.',
            },
            {
                step: '02',
                title: 'Direct data labels on every bar',
                description:
                    'Displays crisp numeric values directly on bars and lines, plus hover tooltips and percentage share breakdowns.',
            },
            {
                step: '03',
                title: 'Clean 1-click 2x PNG export',
                description:
                    'Export high-resolution sans-serif PNG images ready for slide decks, Slack updates, or client reports in one click.',
            },
        ],
        examplePrompts: [
            'Show total revenue and percentage share by category',
            'Plot monthly revenue trend over time',
            'Rank top 8 products by total revenue',
            'Show correlation between quantity and unit_price',
        ],
        showComparisonTable: false,
        faqs: [
            {
                question: 'What chart types can AskGrid generate from Excel and CSV files?',
                answer:
                    'AskGrid generates vertical bar charts, dynamic-height horizontal bar charts for many categories, time-series line charts, distribution histograms, scatter plots, comparison delta cards, and KPI cards.',
            },
            {
                question: 'Can I download the charts as high-resolution PNG images?',
                answer:
                    'Yes. Every chart includes a 1-click Download PNG button that renders a crisp 2x Retina PNG with clean typography and zero hover artifacts.',
            },
            {
                question: 'How do I know the numbers on my chart are accurate?',
                answer:
                    'Every chart is backed by deterministic Pandas math and includes a "Show how this was calculated" panel listing the exact columns, formulas, filters, and rows checked.',
            },
            {
                question: 'Do I need to create an account to export PNG charts?',
                answer:
                    'No. Chart generation and 2x PNG downloads are free during beta with no signup required.',
            },
        ],
        priority: '0.8',
    },
    {
        path: '/sales-spreadsheet-analyzer',
        navLabel: 'Sales & Inventory',
        title: 'Free Sales & Inventory Spreadsheet Analyzer (Auto Formulas) | AskGrid',
        description:
            'Analyze sales orders, revenue, stock value, and product rankings from Excel or CSV exports. Supports safe derived formulas like units * price and revenue - cost automatically.',
        badge: 'Auto units * price · Top Products & Trends',
        headlineLead: 'Analyze sales & inventory sheets',
        headlineHighlight: 'with safe formulas.',
        subheadline:
            'Even if your sales or inventory spreadsheet lacks a pre-calculated total column, AskGrid computes safe formulas like Quantity * Unit Cost or Revenue - Cost in Python.',
        sectionHeading: 'Instant revenue, margin, and stock answers without pivot tables',
        geoSummary:
            'AskGrid is a free sales and inventory spreadsheet analyzer for Excel (.xlsx) and CSV exports. It computes safe row-level derived metrics such as quantity multiplied by unit price or revenue minus cost directly in Pandas, ranks top products, tracks monthly trends, and verifies every total in an audit panel.',
        highlights: [
            {
                step: '01',
                title: 'Safe derived row formulas',
                description:
                    'Automatically calculates Quantity * Unit Price, Revenue - Cost, or per-unit ratios without unsafe eval() or editing your file.',
            },
            {
                step: '02',
                title: 'Top sellers & category share',
                description:
                    'Rank best-selling SKUs, compare cities or channels side by side, and view percentage share of total sales instantly.',
            },
            {
                step: '03',
                title: 'Visible formula audit',
                description:
                    'Every derived calculation displays the exact "Formula computed" inside the audit trail so finance and ops can trust the result.',
            },
        ],
        examplePrompts: [
            'What is the total gross sales by product using quantity * unit_price?',
            'Show top 5 products by total revenue',
            'Compare revenue between Colombo and Kandy',
            'Show monthly revenue trend where status is Paid',
        ],
        showComparisonTable: false,
        faqs: [
            {
                question:
                    'Can AskGrid calculate total revenue if my sheet only has Quantity and Unit Price columns?',
                answer:
                    'Yes. AskGrid uses a strictly validated DerivedMetric schema supporting multiply, add, subtract, and divide across numeric columns, then computes the grouped total in Python and displays the exact formula used.',
            },
            {
                question: 'Does it work with non-English column headers like Spanish sales CSVs?',
                answer:
                    'Yes. AskGrid maps plain-English questions to your actual spreadsheet column names (including multilingual headers) while keeping the row values completely private.',
            },
            {
                question: 'How does AskGrid handle cancelled or refunded order rows?',
                answer:
                    'Just mention your filter in plain English (for example, "excluding cancelled orders" or "where status is Completed") and check the exact Filters Applied line in the audit panel.',
            },
            {
                question: 'What happens if a formula tries to divide by zero?',
                answer:
                    'Division by zero is safely converted to missing (NaN) instead of crashing or returning infinity, and the count of skipped values is transparently reported in the audit trail.',
            },
        ],
        priority: '0.8',
    },
    {
        path: '/privacy-and-methodology',
        navLabel: 'Privacy & Methodology',
        title: 'How Schema-Only Spreadsheet AI Works: Privacy & Audit Methodology | AskGrid',
        description:
            'Technical breakdown of AskGrid: schema-only AI intent routing, 10 allowlisted Pandas operations, zero exec()/eval(), hardened .xlsx security, and 18-case LLM evaluation.',
        badge: 'Schema-Only AI · Zero exec() · Verified Evals',
        headlineLead: 'How schema-only AI analyzes',
        headlineHighlight: 'spreadsheets privately.',
        subheadline:
            'Built for teams and engineers who refuse to send raw rows to LLMs or run exec() on AI-generated code. Test the live engine above or review our security architecture below.',
        sectionHeading: 'Defense-in-depth architecture for trustworthy spreadsheet AI',
        geoSummary:
            'AskGrid separates natural-language intent routing from numerical computation. Uploaded .xlsx and .csv files are parsed locally with defusedxml and macro/ZIP-bomb guards; only column names and inferred types go to the LLM to generate a Pydantic-validated JSON query plan executed deterministically by Python and Pandas.',
        highlights: [
            {
                step: '01',
                title: 'Strict schema-only boundary',
                description:
                    'The AI receives only column headers, inferred types, and your question. Zero cell values or sample rows leave the calculation backend.',
            },
            {
                step: '02',
                title: 'Allowlisted operations only',
                description:
                    '10 fixed analytical operations and 4 numeric binary operators validated by Pydantic v2 with regex=False filtering to prevent ReDoS.',
            },
            {
                step: '03',
                title: 'Measured accuracy & open code',
                description:
                    'Verified by an automated 18-case cross-model eval harness (15/15 exact Pandas math, 100% prompt-injection refusal) and 50 CI tests.',
            },
        ],
        examplePrompts: [
            'Summarize all columns and data types in this file',
            'Check missing values, duplicates, and IQR outliers',
            'Show revenue and percentage share by category',
            'Compare Colombo vs Kandy total revenue',
        ],
        showComparisonTable: false,
        faqs: [
            {
                question: 'What exact metadata is sent to the AI model?',
                answer:
                    'Only your plain-English question plus each column name and its inferred type (such as string, integer, float, or date). No raw rows, no preview values, and no top cell strings are included in the prompt.',
            },
            {
                question: 'How does AskGrid defend against prompt injection hidden inside spreadsheet cells?',
                answer:
                    'Because raw cell text never enters the LLM prompt, malicious instructions hidden inside spreadsheet cells cannot reach or hijack the AI model. Even direct prompt-injection questions are refused and tested in our evaluation suite.',
            },
            {
                question: 'How are uploaded .xlsx files secured before parsing?',
                answer:
                    'Uploads undergo streaming size caps, ZIP magic-byte validation, archive entry count limits, uncompressed ZIP-bomb limits, macro/vbaProject.bin blocking, and production defusedxml XML protection.',
            },
            {
                question: 'Can I also run AskGrid 100% offline inside Claude Code or Cursor?',
                answer:
                    'Yes. The exact same schema-only Python and Pandas engine is available as a free, zero-network SKILL.md Agent Skill ("AskGrid - Private Excel & CSV Data Analyst") on Agensi.io and in our public GitHub repository.',
            },
        ],
        priority: '0.8',
    },
] as const

export function normalizePath(pathname: string): string {
    const cleaned = pathname.trim()
    if (!cleaned || cleaned === '/') return '/'
    const withoutTrailing = cleaned.replace(/\/+$/, '')
    return withoutTrailing.startsWith('/') ? withoutTrailing : `/${withoutTrailing}`
}

export function resolveSeoPage(pathname: string): SeoPageConfig {
    const normalized = normalizePath(pathname)
    return SEO_PAGES.find((page) => page.path === normalized) ?? SEO_PAGES[0]
}

export function getCanonicalUrl(path: string): string {
    const normalized = normalizePath(path)
    return normalized === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${normalized}`
}

export function buildStructuredData(page: SeoPageConfig): Record<string, unknown> {
    const canonicalUrl = getCanonicalUrl(page.path)
    const graph: Record<string, unknown>[] = [
        {
            '@type': 'SoftwareApplication',
            name: 'AskGrid',
            url: canonicalUrl,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            softwareVersion: '1.1.4',
            isAccessibleForFree: true,
            screenshot: `${SITE_ORIGIN}/og-image.png`,
            offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
            },
            featureList: [
                'Schema-only AI intent routing (zero raw spreadsheet rows sent to LLMs)',
                'Deterministic Python and Pandas calculation engine with zero exec()',
                'Safe derived row formulas including units * price and revenue - cost',
                'Multi-sheet Excel (.xlsx) and CSV parsing with macro and ZIP-bomb protection',
                'Interactive charts with 1-click 2x PNG export and transparent audit trail',
                'No signup required with automatic 60-minute session deletion',
            ],
            description: page.description,
        },
        {
            '@type': 'HowTo',
            name: `How to use AskGrid: ${page.navLabel}`,
            step: [
                {
                    '@type': 'HowToStep',
                    name: 'Upload your .xlsx or .csv file',
                    text: 'Drop any Excel or CSV spreadsheet into AskGrid, or click Try Sample Dataset. Only column names and inferred types are profiled for the AI.',
                },
                {
                    '@type': 'HowToStep',
                    name: 'Ask a question in plain English',
                    text: 'Ask for totals, averages, rankings, trends, comparisons, data quality checks, or derived formulas like quantity times unit price.',
                },
                {
                    '@type': 'HowToStep',
                    name: 'Verify the audit trail and export',
                    text: 'Open Show how this was calculated to inspect the exact columns, formula, filters, and rows checked, then download the chart as a crisp PNG.',
                },
            ],
        },
        {
            '@type': 'FAQPage',
            mainEntity: page.faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer,
                },
            })),
        },
    ]

    if (page.path !== '/') {
        graph.push({
            '@type': 'BreadcrumbList',
            itemListElement: [
                {
                    '@type': 'ListItem',
                    position: 1,
                    name: 'AskGrid',
                    item: `${SITE_ORIGIN}/`,
                },
                {
                    '@type': 'ListItem',
                    position: 2,
                    name: page.navLabel,
                    item: canonicalUrl,
                },
            ],
        })
    }

    return {
        '@context': 'https://schema.org',
        '@graph': graph,
    }
}
