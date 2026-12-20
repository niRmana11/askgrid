import type { SeoPageConfig } from '../seo/pages'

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

interface LandingSeoSectionProps {
  page: SeoPageConfig
  isLoading: boolean
  onRunSamplePrompt: (prompt: string) => void
}

export function LandingSeoSection({
  page,
  isLoading,
  onRunSamplePrompt,
}: LandingSeoSectionProps) {
  return (
    <section
      aria-label="How AskGrid works and frequently asked questions"
      className="max-w-4xl mx-auto pt-8 border-t border-slate-800/70 space-y-10"
    >
      <div className="space-y-4">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-white">{page.sectionHeading}</h2>
          <p className="text-sm text-slate-400 leading-relaxed">{page.geoSummary}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {page.highlights.map((item) => (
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
        <div className="text-center space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-white">
            Try an example question on the live sample dataset
          </h2>
          <p className="text-xs text-slate-400">
            Click any question below to load our sample dataset and see a verified answer instantly.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {page.examplePrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isLoading}
              onClick={() => onRunSamplePrompt(prompt)}
              className="group text-left rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3 text-xs sm:text-sm text-slate-300 transition hover:border-emerald-500/50 hover:bg-slate-900/80 hover:text-white disabled:opacity-50 cursor-pointer flex items-center justify-between gap-3"
            >
              <span>&ldquo;{prompt}&rdquo;</span>
              <span className="shrink-0 text-xs font-semibold text-emerald-400 opacity-80 group-hover:opacity-100">
                Try &rarr;
              </span>
            </button>
          ))}
        </div>
      </div>

      {page.showComparisonTable && page.comparisonHeading && (
        <div className="space-y-3">
          <h2 className="text-lg sm:text-xl font-bold text-white text-center">
            {page.comparisonHeading}
          </h2>
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-300">
                  <th className="px-4 py-3 font-semibold">Feature</th>
                  <th className="px-4 py-3 font-semibold text-emerald-300">AskGrid (Free)</th>
                  <th className="px-4 py-3 font-semibold text-slate-400">
                    ChatGPT / Raw AI Chat
                  </th>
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
      )}

      <div className="space-y-3">
        <h2 className="text-lg sm:text-xl font-bold text-white text-center">
          Frequently asked questions
        </h2>
        <div className="space-y-2">
          {page.faqs.map((faq) => (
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
