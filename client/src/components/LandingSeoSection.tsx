const HOW_IT_WORKS = [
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
]

const COMPARISON_ROWS = [
    {
        feature: 'Raw rows sent to AI',
        askgrid: 'Never (headers & types only)',
        chatgpt: 'Yes (pasted into LLM prompt)',
    },
    {
        feature: 'Calculation engine',
        askgrid: 'Deterministic Python / Pandas (zero exec())',
        chatgpt: 'LLM token guesses or arbitrary code execution',
    },
    {
        feature: 'Audit trail & formula check',
        askgrid: 'Built into every answer',
        chatgpt: 'Manual double-checking required',
    },
    {
        feature: 'Signup & retention',
        askgrid: 'No login, auto-deletes in 60 min',
        chatgpt: 'Account login & chat history stored',
    },
]

const FAQ_ITEMS = [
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
        question: 'Can AskGrid calculate formulas like units times price when no total column exists?',
        answer:
            'Yes. AskGrid supports safe derived metrics across numeric columns, such as Quantity times Unit Cost or Revenue minus Cost, and displays the exact computed formula inside the audit panel.',
    },
]

export function LandingSeoSection() {
    return (
        <section
            aria-label="How AskGrid works and frequently asked questions"
            className="max-w-4xl mx-auto pt-8 border-t border-slate-800/70 space-y-10"
        >
            <div className="space-y-4">
                <div className="text-center space-y-2 max-w-2xl mx-auto">
                    <h2 className="text-xl sm:text-2xl font-bold text-white">
                        How AskGrid analyzes spreadsheets without seeing your rows
                    </h2>
                    <p className="text-sm text-slate-400 leading-relaxed">
                        AskGrid is a free, browser-based AI Excel and CSV analyst that keeps private business
                        rows off the LLM. Only column headers and data types are used to build a validated JSON
                        query plan, while deterministic Python and Pandas compute every chart and total.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    {HOW_IT_WORKS.map((item) => (
                        <div
                            key={item.step}
                            className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-1.5"
                        >
                            <span className="text-xs font-mono font-semibold text-emerald-400">{item.step}</span>
                            <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                            <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-3">
                <h2 className="text-lg sm:text-xl font-bold text-white text-center">
                    AskGrid vs pasting spreadsheets into ChatGPT
                </h2>
                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                        <thead>
                            <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-300">
                                <th className="px-4 py-3 font-semibold">Feature</th>
                                <th className="px-4 py-3 font-semibold text-emerald-300">AskGrid (Free)</th>
                                <th className="px-4 py-3 font-semibold text-slate-400">ChatGPT / Raw AI Chat</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                            {COMPARISON_ROWS.map((row) => (
                                <tr key={row.feature}>
                                    <td className="px-4 py-3 font-medium text-slate-200">{row.feature}</td>
                                    <td className="px-4 py-3 text-emerald-200/90">{row.askgrid}</td>
                                    <td className="px-4 py-3 text-slate-400">{row.chatgpt}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="space-y-3">
                <h2 className="text-lg sm:text-xl font-bold text-white text-center">
                    Frequently asked questions
                </h2>
                <div className="space-y-2">
                    {FAQ_ITEMS.map((faq) => (
                        <details
                            key={faq.question}
                            className="group rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3"
                        >
                            <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-sm font-medium text-slate-200 hover:text-white">
                                <span>{faq.question}</span>
                                <span className="text-emerald-400 text-xs font-mono shrink-0 group-open:rotate-45 transition-transform">
                                    +
                                </span>
                            </summary>
                            <p className="pt-2.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
                                {faq.answer}
                            </p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    )
}
