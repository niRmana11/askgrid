import { useEffect } from 'react'

interface ProWaitlistModalProps {
    isOpen: boolean
    onClose: () => void
}

const PRO_HIGHLIGHTS = [
    { label: 'Saved Work & Weekly Reports', detail: 'save your history and re-run questions in 1 click' },
    { label: 'Compare 2 Spreadsheets', detail: 'find missing or mismatched rows accurately' },
    { label: 'Custom Business Rules', detail: 'pick the right columns so answers stay exact' },
    { label: '50 MB Excel & Clean PDF / PNG Reports', detail: 'shareable reports without watermarks' },
]

function getSafeWaitlistUrl(): string {
    const raw = (import.meta.env.VITE_PRO_WAITLIST_URL as string | undefined)?.trim() || ''
    if (!raw) return ''
    try {
        const parsed = new URL(raw)
        return parsed.protocol === 'https:' ? parsed.toString() : ''
    } catch {
        return ''
    }
}

const WAITLIST_URL = getSafeWaitlistUrl()

export function ProWaitlistModal({ isOpen, onClose }: ProWaitlistModalProps) {
    useEffect(() => {
        if (!isOpen) return
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isOpen, onClose])

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="pro-waitlist-title"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl shadow-black/50 space-y-5"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                        <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                            AskGrid Pro · Early Bird $9/mo
                        </span>
                        <h2 id="pro-waitlist-title" className="text-xl font-bold text-white">
                            Automate your weekly reports
                        </h2>
                        <p className="text-sm text-slate-400">
                            One-time uploads stay free forever. Upgrade later for:
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close Pro waitlist dialog"
                        className="rounded-lg border border-slate-700 px-2.5 py-1 text-sm text-slate-400 transition hover:border-slate-500 hover:text-white cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                <ul className="space-y-2.5 border-y border-slate-800 py-4">
                    {PRO_HIGHLIGHTS.map((item) => (
                        <li key={item.label} className="flex items-start gap-2.5 text-sm">
                            <span className="mt-0.5 text-emerald-400 font-bold" aria-hidden="true">
                                ✓
                            </span>
                            <span className="text-slate-300">
                                <strong className="font-semibold text-white">{item.label}</strong> - {item.detail}
                            </span>
                        </li>
                    ))}
                </ul>

                <div className="space-y-2.5">
                    {WAITLIST_URL ? (
                        <a
                            href={WAITLIST_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/15 transition hover:bg-emerald-400"
                        >
                            Join Early Access Waitlist →
                        </a>
                    ) : (
                        <button
                            type="button"
                            disabled
                            className="flex w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-400 cursor-not-allowed"
                        >
                            Waitlist Opening Soon
                        </button>
                    )}
                    <p className="text-center text-xs text-slate-400">
                        30-second form · Zero spam · Shape what ships first
                    </p>
                </div>
            </div>
        </div>
    )
}
