import { useEffect, useState, type MouseEvent } from 'react'

import {
  ApiError,
  askDatasetQuestion,
  deleteDatasetSession,
  loadSampleDataset,
  submitFeedback,
  uploadCsv,
} from './api/askgridApi'
import { AskWorkspace, type QAItem } from './components/AskWorkspace'
import { DataPreviewTable } from './components/DataPreviewTable'
import { LandingSeoSection } from './components/LandingSeoSection'
import { ColumnsExplorer, ProfileSummary } from './components/ProfileSummary'
import { ProWaitlistModal } from './components/ProWaitlistModal'
import { UploadPanel } from './components/UploadPanel'
import { SEO_PAGES, getCanonicalUrl, normalizePath, resolveSeoPage } from './seo/pages'
import type { DatasetSessionResponse } from './types/api'

type WorkspaceTab = 'ask' | 'preview' | 'columns'

interface AppProps {
  initialPath?: string
}

function App({ initialPath }: AppProps) {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(
      initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
    ),
  )
  const [session, setSession] = useState<DatasetSessionResponse | null>(null)
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('ask')
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [qaHistory, setQaHistory] = useState<QAItem[]>([])
  const [isAsking, setIsAsking] = useState(false)
  const [askError, setAskError] = useState<string | null>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [showProModal, setShowProModal] = useState(false)

  const activePage = resolveSeoPage(currentPath)

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    document.title = activePage.title
    const desc = document.querySelector('meta[name="description"]')
    if (desc) desc.setAttribute('content', activePage.description)
    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical) canonical.setAttribute('href', getCanonicalUrl(activePage.path))
  }, [activePage])

  const handleNavigate = (event: MouseEvent<HTMLAnchorElement>, targetPath: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    const normalized = normalizePath(targetPath)
    if (normalized !== currentPath) {
      window.history.pushState({}, '', normalized)
      setCurrentPath(normalized)
      setSession(null)
      setUploadedFile(null)
      setQaHistory([])
      setAskError(null)
      setErrorMessage(null)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleUploadFile = async (file: File, sheetName?: string) => {
    setIsLoading(true)
    setErrorMessage(null)
    try {
      const result = await uploadCsv(file, sheetName)
      setUploadedFile(file)
      setSession(result)
      void import('./components/ResultChart')
      setActiveTab('ask')
      setQaHistory([])
      setAskError(null)
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Could not reach AskGrid server. Is it running?',
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleLoadSample = async () => {
    setIsLoading(true)
    setErrorMessage(null)
    try {
      const result = await loadSampleDataset()
      setSession(result)
      void import('./components/ResultChart')
      setUploadedFile(null)
      setActiveTab('ask')
      setQaHistory([])
      setAskError(null)
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Could not load sample dataset. Is the API up?',
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleRunSamplePrompt = async (question: string) => {
    setIsLoading(true)
    setErrorMessage(null)
    setAskError(null)
    try {
      const result = await loadSampleDataset()
      setSession(result)
      void import('./components/ResultChart')
      setUploadedFile(null)
      setActiveTab('ask')
      setQaHistory([])
      setIsLoading(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })

      setIsAsking(true)
      try {
        const response = await askDatasetQuestion(result.session_id, question)
        setQaHistory([{ id: crypto.randomUUID(), question, response }])
      } catch (err) {
        setAskError(
          err instanceof ApiError ? err.message : 'Could not complete analysis. Please try again.',
        )
      } finally {
        setIsAsking(false)
      }
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Could not load sample dataset. Is the API up?',
      )
      setIsLoading(false)
    }
  }

  const handleDeleteSession = async () => {
    if (!session) return
    setIsDeleting(true)
    setErrorMessage(null)
    try {
      await deleteDatasetSession(session.session_id)
      setSession(null)
      setUploadedFile(null)
      setActiveTab('ask')
      setQaHistory([])
      setAskError(null)
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : 'Failed to delete session data.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleAsk = async (question: string) => {
    if (!session) return
    setActiveTab('ask')
    setIsAsking(true)
    setAskError(null)
    try {
      const response = await askDatasetQuestion(session.session_id, question)
      setQaHistory((prev) => [{ id: crypto.randomUUID(), question, response }, ...prev])
    } catch (err) {
      setAskError(
        err instanceof ApiError ? err.message : 'Could not complete analysis. Please try again.',
      )
    } finally {
      setIsAsking(false)
    }
  }

  const handleFeedback = async (operation: string, isHelpful: boolean) => {
    if (!session) return
    await submitFeedback(session.session_id, operation, isHelpful)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/90 backdrop-blur px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => handleNavigate(e, '/')}
            className="flex items-center gap-3 hover:opacity-90 transition"
          >
            <img src="/icon.svg" alt="" className="h-7 w-7" />
            <span className="text-2xl font-bold tracking-tight text-white">AskGrid</span>
            <span className="text-xs font-semibold rounded-full bg-emerald-500/15 text-emerald-300 px-2.5 py-1 border border-emerald-500/30">
              Beta
            </span>
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-slate-300 font-medium">
              Don&apos;t Scroll, Just Ask.
            </span>
            <button
              type="button"
              onClick={() => setShowProModal(true)}
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20 cursor-pointer"
            >
              Pro · Early Access
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {!session ? (
            <>
              <UploadPanel
                isLoading={isLoading}
                errorMessage={errorMessage}
                onUploadFile={handleUploadFile}
                onLoadSample={handleLoadSample}
                badge={activePage.badge}
                headlineLead={activePage.headlineLead}
                headlineHighlight={activePage.headlineHighlight}
                subheadline={activePage.subheadline}
              />
              <LandingSeoSection
                page={activePage}
                isLoading={isLoading}
                onRunSamplePrompt={(prompt) => void handleRunSamplePrompt(prompt)}
              />
            </>
          ) : (
            <>
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-5 py-4 text-base text-rose-200"
                >
                  {errorMessage}
                </div>
              )}

              <ProfileSummary
                session={session}
                isDeleting={isDeleting}
                isSwitchingSheet={isLoading}
                onDeleteSession={handleDeleteSession}
                onSelectSheet={
                  uploadedFile ? (sheet) => void handleUploadFile(uploadedFile, sheet) : undefined
                }
              />

              <nav
                aria-label="Workspace sections"
                className="flex flex-wrap gap-2 border-b border-slate-800 pb-3"
              >
                <button
                  type="button"
                  onClick={() => setActiveTab('ask')}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    activeTab === 'ask'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  Ask Questions{qaHistory.length > 0 ? ` (${qaHistory.length})` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    activeTab === 'preview'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  Data Preview ({session.profile.row_count.toLocaleString()} rows)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('columns')}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    activeTab === 'columns'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  Columns &amp; Types ({session.profile.column_count})
                </button>
              </nav>

              {activeTab === 'ask' && (
                <AskWorkspace
                  session={session}
                  history={qaHistory}
                  isAsking={isAsking}
                  askError={askError}
                  onAsk={handleAsk}
                  onClearHistory={() => setQaHistory([])}
                  onFeedback={handleFeedback}
                  onOpenPro={() => setShowProModal(true)}
                />
              )}

              {activeTab === 'preview' && <DataPreviewTable profile={session.profile} />}

              {activeTab === 'columns' && (
                <ColumnsExplorer
                  columns={session.profile.columns}
                  onAskAboutColumn={(q) => void handleAsk(q)}
                />
              )}
            </>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-800/80 px-6 py-6 text-center text-sm text-slate-400">
        <div className="max-w-5xl mx-auto space-y-3">
          <nav
            aria-label="Spreadsheet tools and guides"
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs"
          >
            {SEO_PAGES.map((page) => {
              const isCurrent = page.path === activePage.path
              return (
                <a
                  key={page.path}
                  href={page.path}
                  onClick={(e) => handleNavigate(e, page.path)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={
                    isCurrent
                      ? 'inline-flex items-center rounded-md px-2 py-2 font-semibold text-emerald-300'
                      : 'inline-flex items-center rounded-md px-2 py-2 text-slate-400 hover:text-slate-200 transition'
                  }
                >
                  {page.navLabel}
                </a>
              )
            })}
          </nav>
          <p className="leading-relaxed">
            AskGrid Free Beta · Private, verified CSV &amp; Excel (.xlsx) answers ·{' '}
            <button
              type="button"
              onClick={() => setShowProModal(true)}
              className="inline-flex items-center py-1.5 font-medium text-emerald-400 hover:text-emerald-300 underline underline-offset-2 cursor-pointer"
            >
              Join AskGrid Pro Waitlist
            </button>
          </p>
        </div>
      </footer>

      <ProWaitlistModal isOpen={showProModal} onClose={() => setShowProModal(false)} />
    </div>
  )
}

export default App
